import { isValidElement, useState, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';

function extractText(node:ReactNode):string{if(typeof node==='string'||typeof node==='number')return String(node);if(Array.isArray(node))return node.map(extractText).join('');if(isValidElement<{children?:ReactNode}>(node))return extractText(node.props.children);return '';}
function CodeBlock({children}:{children:ReactNode}){const [copied,setCopied]=useState(false);const code=extractText(children);async function copy(){try{await navigator.clipboard.writeText(code);setCopied(true);setTimeout(()=>setCopied(false),1200);}catch{setCopied(false);}}return <div className="markdown-code"><button className="copy-code" onClick={copy}><span aria-hidden="true">▢</span>{copied?'Copied':'Copy code'}</button><pre>{children}</pre></div>;}
const components:Components={
 pre:({children})=><CodeBlock>{children}</CodeBlock>,
 a:({href,children})=><a href={href} target="_blank" rel="noreferrer">{children}</a>
};
export default function Markdown({children}:{children:string}){const safeMarkdown=typeof children==='string'?children:String(children??'');return <ReactMarkdown components={components}>{safeMarkdown}</ReactMarkdown>;}
