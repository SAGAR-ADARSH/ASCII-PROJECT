import { GoogleGenAI } from '@google/genai';
import { loadEnv, type Connect, type Plugin } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';

const MAX_BODY_BYTES = 12 * 1024 * 1024;
type ChatAttachment = { name:string; mimeType:string; text?:string; data?:string };
type ChatTurn = { role:'user'|'assistant'; text:string };
type ChatPayload = { message?:string; history?:ChatTurn[]; attachments?:ChatAttachment[] };
type Source = { title:string; url:string };

function sendEvent(res:ServerResponse,event:unknown){
 res.write(`data: ${JSON.stringify(event)}\n\n`);
}

async function readJson(req:IncomingMessage):Promise<ChatPayload>{
 const chunks:Buffer[]=[];let size=0;
 for await(const chunk of req){const part=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);size+=part.length;if(size>MAX_BODY_BYTES)throw new Error('Request is too large. Please keep uploads under 12 MB.');chunks.push(part);}
 return JSON.parse(Buffer.concat(chunks).toString('utf8')) as ChatPayload;
}

function getSources(chunk:any):Source[]{
 const grounding=chunk?.candidates?.[0]?.groundingMetadata?.groundingChunks??[];
 return grounding.flatMap((item:any)=>item?.web?.uri?[{url:String(item.web.uri),title:String(item.web.title||new URL(item.web.uri).hostname)}]:[]);
}

export function createChatApiPlugin():Plugin{
 let apiKey='';
 const addEndpoint=(server:{middlewares:Connect.Server})=>{
  server.middlewares.use(async(req,res,next)=>{
   if(req.method!=='POST'||req.url?.split('?')[0]!=='/api/chat')return next();
   res.setHeader('Content-Type','text/event-stream; charset=utf-8');res.setHeader('Cache-Control','no-cache, no-transform');res.setHeader('Connection','keep-alive');res.setHeader('X-Accel-Buffering','no');res.flushHeaders?.();
   try{
    const payload=await readJson(req);const message=String(payload.message??'').trim();if(!message)throw new Error('Type a message to start a conversation.');
    if(!apiKey){res.statusCode=503;sendEvent(res,{type:'error',message:'AI is not configured yet. Add GEMINI_API_KEY to your local .env file, then restart the dev server.'});res.end();return;}
    const ai=new GoogleGenAI({apiKey});const recent=(payload.history??[]).slice(-16);
    const contents:any[]=recent.map(turn=>({role:turn.role==='assistant'?'model':'user',parts:[{text:String(turn.text??'').slice(0,12000)}]}));
    const parts:any[]=[{text:message}];for(const file of (payload.attachments??[]).slice(0,8)){
     if(file.text!==undefined)parts.push({text:`\n\n[Attached file: ${file.name}]\n${file.text.slice(0,120000)}`});
     else if(file.data&&/^image\/(png|jpeg|webp|gif)$/.test(file.mimeType))parts.push({inlineData:{mimeType:file.mimeType,data:file.data}});
    }
    contents.push({role:'user',parts});
    sendEvent(res,{type:'searching',active:true});
    const stream=await ai.models.generateContentStream({model:'gemini-2.5-flash',contents,config:{tools:[{googleSearch:{}}],systemInstruction:'You are a helpful, accurate assistant. Use Google Search for current facts when relevant. Write clear Markdown and do not invent sources. When you use web results, ground factual claims in them.'}});
    const sources=new Map<string,Source>();
    for await(const chunk of stream){
     if(res.destroyed)break;
     const text=typeof chunk.text==='string'?chunk.text:'';if(text)sendEvent(res,{type:'delta',text});
     for(const source of getSources(chunk))sources.set(source.url,source);
     if(sources.size)sendEvent(res,{type:'sources',sources:Array.from(sources.values())});
    }
    if(!res.destroyed){sendEvent(res,{type:'searching',active:false});sendEvent(res,{type:'done'});res.end();}
   }catch(error){
    if(res.destroyed)return;
    const message=error instanceof Error?error.message:'The assistant could not complete this request.';
    if(!res.headersSent)res.statusCode=500;sendEvent(res,{type:'searching',active:false});sendEvent(res,{type:'error',message});res.end();
   }
  });
 };
 return {name:'ascii-habitat-chat-api',configResolved(config){const loaded=loadEnv(config.mode,config.root,'');apiKey=process.env.GEMINI_API_KEY||loaded.GEMINI_API_KEY||'';},configureServer(server){addEndpoint(server);},configurePreviewServer(server){addEndpoint(server);}};
}
