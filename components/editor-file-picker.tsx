'use client';
import {useState,type DragEvent} from 'react';
import {UploadCloud,ChevronUp,ChevronDown,X,FileText} from 'lucide-react';
type Props={id:string;accept?:string;multiple?:boolean;files:File[];busy?:boolean;onFiles:(files:File[])=>void;maxFiles?:number};
export function EditorFilePicker({id,accept,multiple=false,files,busy=false,onFiles,maxFiles=1}:Props){
 const [drag,setDrag]=useState(false),[error,setError]=useState('');
 function choose(next:File[]){
  if(busy||!next.length)return;
  const allowed=accept?.split(',').map(s=>s.trim().toLowerCase())||[];
  if(allowed.length&&next.some(f=>!allowed.some(t=>t.startsWith('.')?f.name.toLowerCase().endsWith(t):t.endsWith('/*')?f.type.startsWith(t.slice(0,-1)):f.type===t))){
   setError('Choose a supported file type.');return;
  }
  if(next.length>(multiple?maxFiles:1)){setError('Select no more than '+(multiple?maxFiles:1)+' file(s).');return;}
  setError('');onFiles(next);
 }
 function drop(e:DragEvent<HTMLDivElement>){e.preventDefault();setDrag(false);choose(Array.from(e.dataTransfer.files))}
 function move(i:number,offset:number){const next=[...files],j=i+offset;if(j<0||j>=next.length)return;[next[i],next[j]]=[next[j],next[i]];onFiles(next)}
 return <div className="editor-file-picker">
  <div className={'editor-drop '+(drag?'is-dragging':'')} onDragOver={e=>{e.preventDefault();if(!busy)setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={drop}>
   <UploadCloud size={32} aria-hidden="true"/><strong>{files.length?'Replace selected files':'Drag and drop '+(multiple?'files':'a file')}</strong>
   <label htmlFor={id}>Choose {multiple?'files':'file'}</label>
   <input id={id} type="file" accept={accept} multiple={multiple} disabled={busy} onChange={e=>{choose(Array.from(e.currentTarget.files||[]));e.currentTarget.value=''}}/>
   <small>{multiple?'Up to '+maxFiles+' files · order matters':'Local file · processed in your browser'}</small>
  </div>
  {error&&<p className="editor-picker-error" role="alert">{error}</p>}
  {files.length>0&&<ol className="editor-file-list">{files.map((file,i)=><li key={i}><FileText size={17} aria-hidden="true"/><span title={file.name}>{i+1}. {file.name}</span><small>{(file.size/1024/1024).toFixed(2)} MB</small>{multiple&&<><button type="button" disabled={busy||i===0} onClick={()=>move(i,-1)} aria-label={'Move '+file.name+' earlier'}><ChevronUp size={16}/></button><button type="button" disabled={busy||i===files.length-1} onClick={()=>move(i,1)} aria-label={'Move '+file.name+' later'}><ChevronDown size={16}/></button></>}<button type="button" disabled={busy} onClick={()=>onFiles(files.filter((_,n)=>n!==i))} aria-label={'Remove '+file.name}><X size={16}/></button></li>)}</ol>}
 </div>
}
