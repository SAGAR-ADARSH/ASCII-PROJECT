import { isValidElement, useState, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import css from 'highlight.js/lib/languages/css';
import 'highlight.js/styles/github-dark.css';

function extractText(node:ReactNode):string{if(typeof node==='string'||typeof node==='number')return String(node);if(Array.isArray(node))return node.map(extractText).join('');if(isValidElement<{children?:ReactNode}>(node))return extractText(node.props.children);return '';}
function CodeBlock({children}:{children:ReactNode}){const [copied,setCopied]=useState(false);const code=extractText(children);async function copy(){try{await navigator.clipboard.writeText(code);setCopied(true);setTimeout(()=>setCopied(false),1200);}catch{setCopied(false);}}return <div className="markdown-code"><button className="copy-code" onClick={copy}><span aria-hidden="true">▢</span>{copied?'Copied':'Copy code'}</button><pre>{children}</pre></div>;}
const components:Components={
 pre:({children})=><CodeBlock>{children}</CodeBlock>,
 table:({children,...props})=><div className="markdown-table-wrap"><table {...props}>{children}</table></div>,
 a:({href,children,...props})=><a href={href} target="_blank" rel="noreferrer" {...props}>{children}</a>
};
const highlight=rehypeHighlight({languages:{javascript,typescript,python,bash,json,css},aliases:{javascript:['js','jsx'],typescript:['ts','tsx'],python:'py',bash:['sh','shell']}});
export default function Markdown({children}:{children:string}){return <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[highlight]} components={components}>{children}</ReactMarkdown>;}
