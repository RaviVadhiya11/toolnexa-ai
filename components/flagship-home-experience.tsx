'use client';
import {useEffect,useRef,useState,type ChangeEvent,type DragEvent} from 'react';
import {useRouter} from 'next/navigation';
import {UploadCloud,Image as ImageIcon,MoveHorizontal,ArrowUpRight} from 'lucide-react';
import {studioSampleFile} from '@/lib/studio-sample-scenes';
import {prepareStudioUpload} from '@/lib/studio-hero-transfer';

const accepted=['image/jpeg','image/png','image/webp'];
export function FlagshipHomeExperience({mode='both',destination='enhance'}:{mode?:'upload'|'compare'|'both';destination?:'enhance'|'background'}){
 const router=useRouter();
 const fileRef=useRef<HTMLInputElement|null>(null);
 const [preview,setPreview]=useState('');
 const [split,setSplit]=useState(52);
 const [drag,setDrag]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{
  if(mode==='upload')return;
  let active=true,localUrl='';
  void studioSampleFile('mountain').then(file=>{
   if(!active)return;
   localUrl=URL.createObjectURL(file);
   setPreview(localUrl);
  }).catch(()=>{if(active)setError('Illustrative comparison unavailable in this browser.')});
  return()=>{active=false;if(localUrl)URL.revokeObjectURL(localUrl)};
 },[mode]);
 function open(file?:File){
  if(!file)return;
  if(!accepted.includes(file.type)){setError('Choose JPG, PNG or WebP.');return}
  if(file.size>10*1024*1024){setError('Maximum 10 MB per image.');return}
  prepareStudioUpload(file);
  setError('');
  if(destination==='background')router.push('/studio/background-remove');
  else router.push('/studio/enhance');
 }
 function drop(e:DragEvent<HTMLDivElement>){
  e.preventDefault();setDrag(false);open(e.dataTransfer.files[0]);
 }
 function choose(e:ChangeEvent<HTMLInputElement>){open(e.currentTarget.files?.[0]);e.currentTarget.value=''}
 return <div className={"flagship-hero-experience flagship-hero-"+mode}>
  {destination==='background'&&<div className="cutout-uploader" onDragOver={e=>e.preventDefault()} onDrop={drop} onPaste={e=>{const item=Array.from(e.clipboardData.items).find(i=>i.type.startsWith('image/'));if(item){e.preventDefault();open(item.getAsFile()??undefined)}}}>
   <UploadCloud size={38} aria-hidden="true"/>
   <input ref={fileRef} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={choose}/>
   <button type="button" onClick={()=>fileRef.current?.click()}>Choose an image</button>
   <p>Drop or paste a photo here</p><small>JPG, PNG or WebP · Up to 10 MB</small>
   <button type="button" className="cutout-sample" onClick={async()=>{try{open(await studioSampleFile('product'))}catch{setError('Could not load the sample. Choose an image to continue.')}}}>Try a sample image</button>
  </div>}
  {destination!=='background'&&mode!=='compare'&&<div className={'flagship-hero-upload '+(drag?'is-dragging':'')}
   onDrop={drop} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={e=>{e.preventDefault();setDrag(false)}}>
   <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} aria-label="Upload an image to Studio"/>
   <span className="flagship-upload-icon"><UploadCloud size={26}/></span>
   <span className="flagship-upload-copy"><strong>Drop a JPG, PNG or WebP to launch Studio</strong>
    <small>Your file stays in this browser · Upload once, edit in Studio</small></span>
   <button type="button" onClick={()=>fileRef.current?.click()}>Select image <ArrowUpRight size={15}/></button>
  </div>}
  {mode!=='compare'&&error&&<p className="flagship-upload-error" role="status">{error}</p>}
  {mode!=='upload'&&<div className="flagship-compare-frame">
   <div className="flagship-compare-head"><span className="flagship-pill"><ImageIcon size={14}/> LIVE FILTER COMPARISON</span>
    <span className="flagship-compare-hint"><MoveHorizontal size={14}/> Drag to compare</span></div>
   <div className="flagship-compare-stage">
    {preview?<><img src={preview} className="flagship-compare-image" alt="Illustrative processed sample landscape"/>
     <div className="flagship-compare-before" style={{clipPath:'inset(0 '+(100-split)+'% 0 0)'}}>
      <img src={preview} className="flagship-compare-image flagship-compare-soft" alt=""/>
     </div>
     <div className="flagship-compare-handle" style={{left:split+'%'}}><span>⇠ ⇢</span></div>
     <span className="flagship-compare-label before">BEFORE</span>
     <span className="flagship-compare-label after">FILTERED</span>
     <input type="range" min="0" max="100" value={split} onChange={e=>setSplit(Number(e.target.value))}
       aria-label="Drag to compare filtered and softened illustrative sample"/>
    </>:<div className="flagship-compare-placeholder">Preparing interactive comparison…</div>}
   </div>
   <div className="flagship-compare-foot"><span>Illustrative local filter demo · not a processed 8K output</span>
    <a href="/studio/enhance">Open full editor →</a></div>
  </div>}
 </div>;
}
