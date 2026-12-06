'use client';
import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,FileText} from 'lucide-react';
import type {PDFDocumentProxy,RenderTask,PDFDocumentLoadingTask} from 'pdfjs-dist';
/* Reuse the same-origin pinned PDF.js assets already installed by prebuild.
   Render only one page at a time; cancel work on file/page replacement. */
export function EditorPdfPreview({blob}:{blob:Blob}){
 const canvas=useRef<HTMLCanvasElement|null>(null);
 const [doc,setDoc]=useState<PDFDocumentProxy|null>(null),[page,setPage]=useState(1),[ready,setReady]=useState(false),[error,setError]=useState('');
 useEffect(()=>{
  let active=true;let task:PDFDocumentLoadingTask|undefined;
  setDoc(null);setPage(1);setReady(false);setError('');
  async function load(){
   try{
    if(blob.size>25*1024*1024)throw Error('Preview supports PDFs up to 25 MB. File processing limits may differ.');
    const moduleUrl='/career-pdf/pdf.mjs';
    const pdfjs:typeof import('pdfjs-dist')=await import(/* webpackIgnore: true */ moduleUrl);
    if(!active)return;
    pdfjs.GlobalWorkerOptions.workerSrc='/career-pdf/pdf.worker.mjs';
    const data=new Uint8Array(await blob.arrayBuffer());if(!active)return;
    task=pdfjs.getDocument({data,isEvalSupported:false,stopAtErrors:true});
    const loaded=await task.promise;if(active)setDoc(loaded);
   }catch{if(active)setError('PDF preview unavailable. Password-protected, damaged or large documents may not render.')}
  }
  void load();
  return()=>{active=false;if(task)void task.destroy().catch(()=>{})};
 },[blob]);
 useEffect(()=>{
  if(!doc)return;
  let active=true;let render:RenderTask|undefined;
  setReady(false);setError('');
  async function draw(){
   try{
    const p=await doc!.getPage(page);if(!active)return;
    const original=p.getViewport({scale:1});const scale=Math.min(1.5,780/Math.max(original.width,original.height));
    const viewport=p.getViewport({scale});const local=document.createElement('canvas');
    local.width=Math.ceil(viewport.width);local.height=Math.ceil(viewport.height);
    const ctx=local.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
    render=p.render({canvas:local,canvasContext:ctx,viewport});await render.promise;
    if(active&&canvas.current){canvas.current.width=local.width;canvas.current.height=local.height;canvas.current.getContext('2d')?.drawImage(local,0,0);setReady(true)}
    p.cleanup();
   }catch{if(active)setError('This PDF page could not be previewed.')}
  }
  void draw();
  return()=>{active=false;render?.cancel()};
 },[doc,page]);
 return <div className="editor-pdf-preview">
  <div className="editor-pdf-toolbar"><FileText size={17}/><span>{doc?'Page '+page+' of '+doc.numPages:'PDF preview'}</span>
   <button type="button" disabled={!doc||page<=1} onClick={()=>setPage(p=>p-1)} aria-label="Previous PDF page"><ChevronLeft size={18}/></button><button type="button" disabled={!doc||page>=doc.numPages} onClick={()=>setPage(p=>p+1)} aria-label="Next PDF page"><ChevronRight size={18}/></button></div>
  {error?<p role="status">{error}</p>:!ready?<p role="status">Rendering local PDF preview…</p>:null}
  <canvas ref={canvas} hidden={!ready||!!error} aria-label={'Preview of PDF page '+page}/>
 </div>
}
