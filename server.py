#!/usr/bin/env python3
"""Local Gemini API for the Vite app. The browser reaches this through Vite's /api proxy."""
from __future__ import annotations

import base64
import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

from dotenv import load_dotenv
from google import genai
from google.genai import types

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / ".env")
MAX_BODY_BYTES = 12 * 1024 * 1024
MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
SYSTEM_INSTRUCTION = (
    "You are a helpful, accurate assistant. Use Google Search for current facts when "
    "relevant. Write clear Markdown and ground factual claims in search results."
)


def write_json(handler: BaseHTTPRequestHandler, status: int, value: dict[str, Any]) -> None:
    body = json.dumps(value, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store")
    handler.end_headers()
    handler.wfile.write(body)


def sse(handler: BaseHTTPRequestHandler, event: dict[str, Any]) -> None:
    data = json.dumps(event, ensure_ascii=False)
    handler.wfile.write(f"data: {data}\n\n".encode("utf-8"))
    handler.wfile.flush()


def normalize_history(raw: Any) -> list[types.Content]:
    if not isinstance(raw, list):
        return []
    turns: list[types.Content] = []
    for item in raw[-16:]:
        if not isinstance(item, dict):
            continue
        text = item.get("text")
        if not isinstance(text, str) or not text.strip():
            continue
        role = "model" if item.get("role") == "assistant" else "user"
        turns.append(types.Content(role=role, parts=[types.Part.from_text(text=text[:12000])]))
    return turns


def content_parts(message: str, attachments: Any) -> list[types.Part]:
    parts = [types.Part.from_text(text=message)]
    if not isinstance(attachments, list):
        return parts
    for item in attachments[:8]:
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "attachment")[:160]
        text = item.get("text")
        if isinstance(text, str):
            parts.append(types.Part.from_text(text=f"\n\n[Attached file: {name}]\n{text[:120000]}"))
            continue
        encoded = item.get("data")
        mime = str(item.get("mimeType") or "")
        if isinstance(encoded, str) and mime in {"image/png", "image/jpeg", "image/webp", "image/gif"}:
            try:
                parts.append(types.Part.from_bytes(data=base64.b64decode(encoded, validate=True), mime_type=mime))
            except (ValueError, TypeError):
                continue
    return parts


def grounding_sources(chunk: Any) -> list[dict[str, str]]:
    sources: list[dict[str, str]] = []
    for candidate in getattr(chunk, "candidates", None) or []:
        metadata = getattr(candidate, "grounding_metadata", None)
        for item in getattr(metadata, "grounding_chunks", None) or []:
            web = getattr(item, "web", None)
            uri = getattr(web, "uri", None)
            if uri:
                sources.append({"url": str(uri), "title": str(getattr(web, "title", None) or uri)})
    return sources


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "ascii-habitat-api/1.0"

    def do_GET(self) -> None:
        if urlparse(self.path).path == "/api/health":
            write_json(self, 200, {"ok": True, "configured": bool(os.getenv("GEMINI_API_KEY"))})
        else:
            write_json(self, 404, {"error": "Not found"})

    def do_POST(self) -> None:
        if urlparse(self.path).path != "/api/chat":
            write_json(self, 404, {"error": "Not found"})
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if size <= 0 or size > MAX_BODY_BYTES:
                self.close_connection = True
                write_json(self, 413 if size > MAX_BODY_BYTES else 400, {"error": "Request body is empty or exceeds the 12 MB limit."})
                return
            payload = json.loads(self.rfile.read(size).decode("utf-8"))
            if not isinstance(payload, dict):
                raise ValueError("The request must be a JSON object.")
            message = payload.get("message")
            if not isinstance(message, str) or not message.strip():
                write_json(self, 400, {"error": "Type a message to start a conversation."})
                return
        except (UnicodeDecodeError, json.JSONDecodeError, ValueError) as exc:
            write_json(self, 400, {"error": f"Invalid chat request: {exc}"})
            return

        key = os.getenv("GEMINI_API_KEY", "").strip()
        if not key:
            write_json(self, 503, {"error": "AI is not configured. Add GEMINI_API_KEY to the project .env file and restart server.py."})
            return

        contents = normalize_history(payload.get("history"))
        contents.append(types.Content(role="user", parts=content_parts(message.strip(), payload.get("attachments"))))
        try:
            client = genai.Client(api_key=key)
            stream = client.models.generate_content_stream(
                model=MODEL,
                contents=contents,
                config=types.GenerateContentConfig(
                    tools=[types.Tool(google_search=types.GoogleSearch())],
                    system_instruction=SYSTEM_INSTRUCTION,
                ),
            )
        except Exception as exc:
            write_json(self, 502, {"error": f"Could not start the Gemini request: {str(exc)[:600]}"})
            return

        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-cache, no-transform")
        self.send_header("Connection", "keep-alive")
        self.send_header("X-Accel-Buffering", "no")
        self.end_headers()
        sse(self, {"type": "searching", "active": True})
        seen: dict[str, dict[str, str]] = {}
        try:
            for chunk in stream:
                text = getattr(chunk, "text", None)
                if isinstance(text, str) and text:
                    sse(self, {"type": "delta", "text": text})
                for source in grounding_sources(chunk):
                    seen[source["url"]] = source
                if seen:
                    sse(self, {"type": "sources", "sources": list(seen.values())})
            sse(self, {"type": "searching", "active": False})
            sse(self, {"type": "done"})
        except (BrokenPipeError, ConnectionResetError):
            return
        except Exception as exc:  # Stream errors are delivered inside the current assistant bubble.
            try:
                sse(self, {"type": "searching", "active": False})
                sse(self, {"type": "error", "message": str(exc)[:800] or "The AI request failed."})
            except (BrokenPipeError, ConnectionResetError):
                pass
        finally:
            try:
                self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError):
                pass

    def log_message(self, fmt: str, *args: Any) -> None:
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


def main() -> None:
    port = int(os.getenv("API_PORT", sys.argv[1] if len(sys.argv) > 1 else "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"ASCII Habitat API listening at http://127.0.0.1:{port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping API server.", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
