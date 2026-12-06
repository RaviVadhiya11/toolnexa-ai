'use client';
import {useEffect,useRef,useState} from 'react';
import type {PointerEvent as ReactPointerEvent} from 'react';
import Link from 'next/link';
import {ArrowLeft,Download,UploadCloud,Scissors,Eraser,Image as Photo,SlidersHorizontal,RotateCcw} from 'lucide-react';
import {reserveStudioUsage,StudioQuotaNotice} from '@/components/studio-quota';
import {StudioUpscalePanel} from '@/components/studio-upscale-panel';
import {useStudioPremiumDownload} from '@/components/studio-premium-download';
import {StudioUploadPreview} from '@/components/studio-upload-preview';
import {composeBackground,refineBackground,type BgFill,type BgBrush} from '@/lib/studio-bg-editor';
import {readImage,cropCanvas,imageBlob,downloadFile,proDownload,createCanvas} from '@/lib/studio-suite-client';
import {solidBackgroundCutout,healMaskedImage,restorePhoto} from '@/lib/studio-image-effects';
type Mode='background'|'retouch'|'restore';
type Tint='original'|'sepia'|'warm'|'cool';
const NAMES:Record<Mode,{name:string,subtitle:string,button:string}>={
 background:{name:'AI Background Remover HD',subtitle:'Separate foreground with an on-device AI model or remove a solid-color background.',button:'Remove Background'},
 retouch:{name:'Object Remover & Retouch',subtitle:'Paint small unwanted areas, then heal them from nearby pixels in your browser.',button:'Heal Selected Area'},
 restore:{name:'Photo Restore & Colorizer',subtitle:'Reduce noise, sharpen details and apply realistic-looking colour tones to old photos.',button:'Restore Photo'}
};
export function StudioImageSuite({mode}:{mode:Mode}){
 const sourceRef=useRef<HTMLCanvasElement|null>(null);
 const resultRef=useRef<HTMLCanvasElement|null>(null);
 const paintRef=useRef<HTMLCanvasElement|null>(null);
 const maskRef=useRef<Uint8Array>(new Uint8Array(0));
 const drawing=useRef(false);
 const bgCanvas=useRef<HTMLCanvasElement|null>(null);
 const bgDrawing=useRef(false);
 const bgImageRef=useRef<HTMLImageElement|null>(null);
 const undoBG=useRef<ImageData[]>([]),redoBG=useRef<ImageData[]>([]);
 const undoMask=useRef<Uint8Array[]>([]),redoMask=useRef<Uint8Array[]>([]);
 const [history,setHistory]=useState({undo:0,redo:0});
 const [maskHistory,setMaskHistory]=useState({undo:0,redo:0});
 const [fileName,setFileName]=useState('');
 const [originalUrl,setOriginalUrl]=useState('');
 const [resultUrl,setResultUrl]=useState('');
 const [composedUrl,setComposedUrl]=useState('');
 const [upscaledPreview,setUpscaledPreview]=useState('');
 const [dims,setDims]=useState({w:800,h:600});
 const [status,setStatus]=useState('Upload JPG, PNG or WebP to begin.');
 const [working,setWorking]=useState(false);
 const [focusPanel,setFocusPanel]=useState<'edit'|'export'>('edit');
 const exportPanelRef=useRef<HTMLDivElement|null>(null);
 const controlsPanelRef=useRef<HTMLDivElement|null>(null);
 const [exportQuality,setExportQuality]=useState(93);
 function openPanel(panel:'edit'|'export'){
  setFocusPanel(panel);
  if(typeof window!=='undefined'&&window.matchMedia('(max-width:760px)').matches){requestAnimationFrame(()=>{const target=panel==='export'?exportPanelRef.current:controlsPanelRef.current;target?.scrollIntoView({block:'start'});});}
 }
 const [bgPanel,setBgPanel]=useState<'remove'|'refine'|'background'>('remove');
 const [plan,setPlan]=useState('Checking');
 const [scale,setScale]=useState<2|4>(2);
 const [algorithm,setAlgorithm]=useState<'ai'|'solid'>('ai');
 const [bgFill,setBgFill]=useState<BgFill>('transparent');
 const [bgColor,setBgColor]=useState('#f3f4f6');
 const [bgSize,setBgSize]=useState(100);
 const [bgOffsetX,setBgOffsetX]=useState(0);
 const [bgOffsetY,setBgOffsetY]=useState(0);
 const [bgShadow,setBgShadow]=useState(false);
 const [bgShadowStrength,setBgShadowStrength]=useState(65);
 const [bgPhotoUrl,setBgPhotoUrl]=useState('');
 const [restorePreset,setRestorePreset]=useState<'balanced'|'portrait'|'scan'|'vintage'>('balanced');
 const [autoLevels,setAutoLevels]=useState(false);
 const [bgTool,setBgTool]=useState<BgBrush>('erase');
 const [bgBrushSize,setBgBrushSize]=useState(22);
 const [tolerance,setTolerance]=useState(65);
 const [feather,setFeather]=useState(2);
 const [brush,setBrush]=useState(22);
 const [denoise,setDenoise]=useState(45);
 const [sharpness,setSharpness]=useState(45);
 const [tint,setTint]=useState<Tint>('original');
 const premium=useStudioPremiumDownload('Pro HD photo export');
 useEffect(()=>{
  let mounted=true;
  const refresh=()=>void fetch('/api/usage/quota',{cache:'no-store'}).then(r=>r.json())
    .then(j=>{if(mounted)setPlan(typeof j.plan==='string'?j.plan:'Unavailable')})
    .catch(()=>{if(mounted)setPlan('Unavailable')});
  refresh();window.addEventListener('focus',refresh);window.addEventListener('toolnexa-subscription-changed',refresh);
  return()=>{mounted=false;window.removeEventListener('focus',refresh);window.removeEventListener('toolnexa-subscription-changed',refresh)};
 },[]);
 useEffect(()=>()=>{if(originalUrl.startsWith('blob:'))URL.revokeObjectURL(originalUrl)},[originalUrl]);
 useEffect(()=>()=>{if(bgPhotoUrl.startsWith('blob:'))URL.revokeObjectURL(bgPhotoUrl)},[bgPhotoUrl]);
 const bgOptions={fill:bgFill,color:bgColor,size:bgSize,offsetX:bgOffsetX,offsetY:bgOffsetY,shadow:bgShadow,
  shadowStrength:bgShadowStrength,image:bgImageRef.current};
 function resetHistory(){
  undoBG.current=[];redoBG.current=[];undoMask.current=[];redoMask.current=[];
  setHistory({undo:0,redo:0});setMaskHistory({undo:0,redo:0});
 }
 function recordBG(){
  const canvas=resultRef.current;const ctx=canvas?.getContext('2d',{willReadFrequently:true});
  if(!canvas||!ctx)return;
  undoBG.current.push(ctx.getImageData(0,0,canvas.width,canvas.height));
  if(undoBG.current.length>12)undoBG.current.shift();
  redoBG.current=[];setHistory({undo:undoBG.current.length,redo:0});
 }
 function travelBG(direction:'undo'|'redo'){
  const canvas=resultRef.current,ctx=canvas?.getContext('2d',{willReadFrequently:true});
  if(!ctx||!canvas)return;
  const take=direction==='undo'?undoBG.current:redoBG.current;
  const give=direction==='undo'?redoBG.current:undoBG.current;
  const snapshot=take.pop();if(!snapshot)return;
  give.push(ctx.getImageData(0,0,canvas.width,canvas.height));
  ctx.putImageData(snapshot,0,0);
  setResultUrl(canvas.toDataURL('image/png'));
  setHistory({undo:undoBG.current.length,redo:redoBG.current.length});
  setStatus(direction==='undo'?'Last cutout brush stroke undone.':'Cutout brush stroke restored.');
 }
 async function chooseBackgroundPhoto(file?:File){
  if(!file)return;
  try{
   const image=await readImage(file);
   bgImageRef.current=image;setBgPhotoUrl(URL.createObjectURL(file));setBgFill('image');
   setStatus('Your own background image is applied. Adjust the subject size and position.');
  }catch(error){setStatus(error instanceof Error?error.message:'Could not load background image')}
 }
 function refreshMaskCanvas(){
  const source=sourceRef.current,paint=paintRef.current;
  if(!source||!paint)return;
  paint.width=source.width;paint.height=source.height;
  const src=source.getContext('2d',{willReadFrequently:true})?.getImageData(0,0,source.width,source.height);
  if(!src)return;
  const m=maskRef.current;
  for(let i=0;i<m.length;i++)if(m[i]){
   const k=i*4;src.data[k]=Math.round(src.data[k]*.57+139*.43);
   src.data[k+1]=Math.round(src.data[k+1]*.57+92*.43);
   src.data[k+2]=Math.round(src.data[k+2]*.57+246*.43);
  }
  paint.getContext('2d')?.putImageData(src,0,0);
 }
 function recordMask(){
  undoMask.current.push(new Uint8Array(maskRef.current));
  if(undoMask.current.length>20)undoMask.current.shift();
  redoMask.current=[];setMaskHistory({undo:undoMask.current.length,redo:0});
 }
 function travelMask(direction:'undo'|'redo'){
  if(!sourceRef.current)return;
  const take=direction==='undo'?undoMask.current:redoMask.current;
  const give=direction==='undo'?redoMask.current:undoMask.current;
  const snapshot=take.pop();if(!snapshot)return;
  give.push(new Uint8Array(maskRef.current));maskRef.current=new Uint8Array(snapshot);
  refreshMaskCanvas();setResultUrl('');resultRef.current=null;
  setMaskHistory({undo:undoMask.current.length,redo:redoMask.current.length});
  setStatus(direction==='undo'?'Selection stroke undone.':'Selection stroke restored.');
 }
 function setRestoration(value:'balanced'|'portrait'|'scan'|'vintage'){
  setRestorePreset(value);
  const presets={balanced:[45,45,'original',true],portrait:[65,28,'warm',false],
   scan:[70,65,'original',true],vintage:[35,25,'sepia',false]} as const;
  const [d,s,t,auto]=presets[value];setDenoise(d);setSharpness(s);setTint(t);setAutoLevels(auto);
  setStatus('Applied '+value+' restoration settings. Choose Restore Photo to preview the result.');
 }
 function exportCanvas(){
  if(!resultRef.current)throw Error('Process the image before exporting.');
  return mode==='background'?composeBackground(resultRef.current,bgOptions):resultRef.current;
 }
 useEffect(()=>{
  if(mode!=='background'||!resultRef.current||!resultUrl){setComposedUrl('');return;}
  const composed=composeBackground(resultRef.current,bgOptions);
  const preview=bgCanvas.current;
  if(preview){preview.width=composed.width;preview.height=composed.height;preview.getContext('2d')?.drawImage(composed,0,0);}
  setComposedUrl(composed.toDataURL('image/png'));
  composed.width=0;composed.height=0;
 },[mode,resultUrl,bgFill,bgColor,bgSize,bgOffsetX,bgOffsetY,bgShadow,bgShadowStrength,bgPhotoUrl]);
 function mountBgCanvas(node:HTMLCanvasElement|null){
  bgCanvas.current=node;
  if(node&&resultRef.current){const composed=composeBackground(resultRef.current,bgOptions);node.width=composed.width;node.height=composed.height;node.getContext('2d')?.drawImage(composed,0,0);composed.width=0;composed.height=0;}
 }
 function mountPaintCanvas(node:HTMLCanvasElement|null){paintRef.current=node;if(node)refreshMaskCanvas();}
 function paintBG(event:ReactPointerEvent<HTMLCanvasElement>){
  if(!resultRef.current||!sourceRef.current)return;
  if(bgSize!==100||bgOffsetX!==0||bgOffsetY!==0){
   setStatus('Return subject size to 100% and position to 0 before refining the mask.');return;
  }
  const canvas=event.currentTarget,rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*canvas.width/rect.width;
  const y=(event.clientY-rect.top)*canvas.height/rect.height;
  refineBackground(resultRef.current,sourceRef.current,x,y,bgBrushSize,bgTool);
  const output=composeBackground(resultRef.current,bgOptions);
  canvas.getContext('2d')?.clearRect(0,0,canvas.width,canvas.height);
  canvas.getContext('2d')?.drawImage(output,0,0);output.width=0;output.height=0;
 }
 function finishBgBrush(){
  if(!bgDrawing.current)return;
  bgDrawing.current=false;
  if(resultRef.current){
   setResultUrl(resultRef.current.toDataURL('image/png'));
   setStatus('Cutout refined. Review the edges in the upload preview before downloading.');
  }
 }
 function resetPreview(){
  resultRef.current=null;setResultUrl('');setUpscaledPreview('');setFocusPanel('edit');setBgPanel('remove');maskRef.current.fill(0);resetHistory();
  if(mode==='background'){setBgFill('transparent');setBgSize(100);setBgOffsetX(0);setBgOffsetY(0);setBgShadow(false)}
  if(mode==='retouch')refreshMaskCanvas();
  setStatus('Original image restored. Process it again to create a new result.');
 }
 useEffect(()=>{
  if(mode!=='retouch'||!sourceRef.current||!paintRef.current)return;
  refreshMaskCanvas();
 },[fileName,mode,dims,resultUrl]);
 async function upload(file?:File){
  if(!file||working)return;
  setWorking(true);setStatus('Opening image…');
  try{
   const img=await readImage(file);
   const canvas=cropCanvas(img,800);
   sourceRef.current=canvas;resultRef.current=null;resetHistory();
   maskRef.current=new Uint8Array(canvas.width*canvas.height);
   setDims({w:canvas.width,h:canvas.height});
   setOriginalUrl(URL.createObjectURL(file));setResultUrl('');
   if(mode==='background'){setBgFill('transparent');setBgSize(100);setBgOffsetX(0);setBgOffsetY(0);setBgShadow(false);setBgPhotoUrl('');bgImageRef.current=null}
   setFileName(file.name);setUpscaledPreview('');setFocusPanel('edit');
   if(mode==='background'){setBgPanel('remove');await process(canvas);}
   else setStatus('Image ready. Adjust settings and process it.');
  }catch(e){setStatus(e instanceof Error?e.message:'Cannot open the image')}
  finally{setWorking(false)}
 }
 function point(event:ReactPointerEvent<HTMLCanvasElement>){
  const canvas=paintRef.current;if(!canvas)return;
  const rect=canvas.getBoundingClientRect();
  const x=Math.round((event.clientX-rect.left)*canvas.width/rect.width);
  const y=Math.round((event.clientY-rect.top)*canvas.height/rect.height);
  if(x<0||y<0||x>=canvas.width||y>=canvas.height)return;
  const r=brush,ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle='rgba(139,92,246,.45)';ctx.fill();
  const mask=maskRef.current;
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
   if(dx*dx+dy*dy>r*r)continue;
   const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=canvas.width||yy>=canvas.height)continue;
   mask[yy*canvas.width+xx]=1;
  }
  if(resultUrl){setResultUrl('');resultRef.current=null}
 }
 function clearBrush(){
  const original=sourceRef.current,canvas=paintRef.current;
  if(!original||!canvas)return;
  recordMask();maskRef.current.fill(0);
  const ctx=canvas.getContext('2d');ctx?.clearRect(0,0,canvas.width,canvas.height);ctx?.drawImage(original,0,0);
  setStatus('Selection cleared. Paint a new small area.');
 }
 async function process(uploadedSource?:HTMLCanvasElement){
  if(working&&!uploadedSource)return;
  if(!sourceRef.current){setStatus('Choose an image first.');return}
  setWorking(true);setStatus('Processing local image…');
  try{
   const source=uploadedSource||sourceRef.current;
   resultRef.current=null;setResultUrl('');setUpscaledPreview('');
   await reserveStudioUsage('studio-'+mode as 'studio-background'|'studio-retouch'|'studio-restore');
   let output:HTMLCanvasElement;
   if(mode==='background'){
    if(algorithm==='solid')output=solidBackgroundCutout(source,tolerance,feather);
    else{
     try{
      const {aiCutout}=await import('@/lib/studio-bg-ai');
      output=await aiCutout(source,setStatus);
     }catch(e){
      throw Error('AI model could not load on this device or network. Select Solid Background mode for an offline alternative. '+(e instanceof Error?e.message:''));
     }
    }
   }else if(mode==='retouch'){
    output=healMaskedImage(source,maskRef.current);
   }else output=restorePhoto(source,denoise,sharpness,tint,autoLevels);
   resultRef.current=output;
   undoBG.current=[];redoBG.current=[];setHistory({undo:0,redo:0});
   setResultUrl(output.toDataURL('image/png'));
   if(mode==='background')setBgPanel('background');
   setStatus(mode==='background'?'Transparent PNG ready. Check fine hair edges before export.':
      mode==='retouch'?'Selected marks healed. Large subjects may need specialist AI inpainting.':
      'Photo adjustments applied. Colour options are tonal filters, not AI reconstruction.');
  }catch(e){if(mode==='background')setBgPanel('remove');setStatus(e instanceof Error?e.message:'Processing failed')}
  finally{setWorking(false)}
 }
 async function standard(type:'png'|'jpeg'|'webp'){
  if(!resultRef.current)return;
  setWorking(true);
  try{
   const canvas=exportCanvas();
   let input=canvas;
   if(type==='jpeg'){
    input=createCanvas(canvas,canvas.width,canvas.height);
    const ctx=input.getContext('2d')!;
    ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#fff';ctx.fillRect(0,0,input.width,input.height);
   }
   const mime='image/'+type;const blob=await imageBlob(input,mime,exportQuality/100);
   if(blob.type!==mime)throw Error('This browser does not support the selected export format.');
   if(!await downloadFile(blob,'toolnexa-'+mode+'-standard.'+(type==='jpeg'?'jpg':type)))return;
   setStatus('Standard export downloaded.');
  }catch(e){setStatus(e instanceof Error?e.message:'Export failed')}
  finally{setWorking(false)}
 }
 async function hd(){
  if(working||!resultRef.current){setStatus('Process an image first.');return;}
  await premium.run(async()=>{
  if(!resultRef.current){setStatus('Process an image first.');return}
  
  setWorking(true);setStatus('Checking Pro plan and processing HD image…');
  try{
   await proDownload(exportCanvas(),mode==='background'&&bgFill==='transparent'?'cutout':'image',scale);
   setStatus('Pro HD export downloaded. Source details are not recreated by enlargement.');
  }catch(e){setStatus(e instanceof Error?e.message:'HD export unavailable')}
  finally{setWorking(false)}
  });
 }
 return <section className="suite-workspace editor-pro-suite focus-photo-editor">
  <header className="focus-photo-topbar">
   <Link className="focus-photo-back" href="/studio" aria-label="Back to Creator Studio"><ArrowLeft size={19}/><span>All editors</span></Link>
   <div className="focus-photo-title"><h1>{mode==='background'?'Remove Background':mode==='retouch'?'Object Remover':'Photo Restore'}</h1><p>{fileName||'ToolNexa AI · Photo editor'}</p></div>
   <div className="focus-photo-actions"><label className="focus-photo-upload" htmlFor={'suite-upload-'+mode} aria-disabled={working}><UploadCloud size={17}/><span>{fileName?'Replace':'Upload image'}</span></label><button className="focus-photo-export" type="button" disabled={!resultUrl||working} aria-pressed={focusPanel==='export'} onClick={()=>openPanel(focusPanel==='export'?'edit':'export')}><Download size={17}/><span>Export</span></button></div>
  </header>
  <nav className="focus-photo-tools" aria-label="Photo editing tools"><Link href="/studio/background-remove" aria-current={mode==='background'?'page':undefined}><Scissors size={17}/> Remove BG</Link><Link href="/studio/retouch" aria-current={mode==='retouch'?'page':undefined}><Eraser size={17}/> Retouch</Link><Link href="/studio/restore" aria-current={mode==='restore'?'page':undefined}><RotateCcw size={17}/> Restore</Link><Link href="/studio/enhance"><SlidersHorizontal size={17}/> Enhance &amp; upscale</Link><Link href="/studio/passport-social"><Photo size={17}/> Resize for social</Link></nav>
  <div className="suite-editor-grid editor-pro-grid">
   <div ref={controlsPanelRef} className="studio-panel suite-controls" hidden={focusPanel==='export'}>
    <div className="focus-sidebar-heading"><strong>{mode==='background'?'Remove background':'Edit image'}</strong><small>{NAMES[mode].subtitle}</small></div>
    {mode==='background'&&<nav className="focus-bg-tabs" aria-label="Background editing controls">{(['remove','refine','background'] as const).map(tab=><button key={tab} type="button" aria-pressed={bgPanel===tab} disabled={working||(tab!=='remove'&&!resultUrl)} onClick={()=>setBgPanel(tab)}>{tab==='remove'?'AI cutout':tab==='refine'?'Refine':'Background'}</button>)}</nav>}
    <p className="focus-upload-notice">{mode==='background'?'Upload a photo to automatically remove its background using one shared daily run.':'Upload a photo, adjust the settings, then process it.'}</p>
    <fieldset disabled={working} className="editor-processing-fieldset">
    {mode==='background'?<>
     <div hidden={bgPanel!=='remove'}>
     <label htmlFor="bg-mode">Removal method</label>
     <select id="bg-mode" value={algorithm} onChange={e=>setAlgorithm(e.target.value as 'ai'|'solid')}>
      <option value="ai">AI U²-Net — automatic subject</option><option value="solid">Solid/white background — offline</option>
     </select>
     {algorithm==='solid'&&<>
      <label>Color tolerance {tolerance}<input type="range" min="20" max="140" value={tolerance} onChange={e=>setTolerance(+e.target.value)}/></label>
      <label>Edge feather {feather}px<input type="range" min="0" max="5" value={feather} onChange={e=>setFeather(+e.target.value)}/></label>
     </>}
     <p className="studio-note">AI mode downloads an open-source U²-Netp model on first use. Image processing is local; your daily allowance is checked online.</p>
     <button type="button" disabled={working||!fileName} onClick={()=>void process()}>{working?'Removing background…':resultUrl?'Remove background again':'Remove background'}</button>
     </div>
     {resultUrl&&<>
      <div hidden={bgPanel!=='refine'}><h2>Refine edges</h2>
      <p className="studio-note">Brush directly on the large live canvas. Erase removes leftover background; Restore recovers subject details. Undo/Redo tracks your last 12 strokes.</p>
      <div className="suite-pair">
       <button type="button" className="studio-secondary" disabled={!history.undo} onClick={()=>travelBG('undo')}>↶ Undo</button>
       <button type="button" className="studio-secondary" disabled={!history.redo} onClick={()=>travelBG('redo')}>↷ Redo</button>
      </div>
      <div className="suite-pair">
       <button type="button" className={bgTool==='erase'?'suite-selected':'studio-secondary'} onClick={()=>setBgTool('erase')}>Erase</button>
       <button type="button" className={bgTool==='restore'?'suite-selected':'studio-secondary'} onClick={()=>setBgTool('restore')}>Restore</button>
      </div>
      <label>Refine brush {bgBrushSize}px<input type="range" min="4" max="65" value={bgBrushSize} onChange={e=>setBgBrushSize(+e.target.value)}/></label>
      </div><div hidden={bgPanel!=='background'}><h2>Change background</h2>
      <label htmlFor="bg-fill">New background</label>
      <div className="editor-background-presets" role="group" aria-label="Quick background choices">{(['transparent','white','color','gradient'] as const).map(fill=><button key={fill} type="button" aria-pressed={bgFill===fill} className={'editor-bg-preset '+(bgFill===fill?'suite-selected':'studio-secondary')} onClick={()=>setBgFill(fill)}><span className={'editor-bg-swatch '+fill} style={fill==='color'?{background:bgColor}:undefined}/>{fill}</button>)}<button type="button" className={'editor-bg-preset '+(bgFill==='color'&&bgColor==='#000000'?'suite-selected':'studio-secondary')} onClick={()=>{setBgColor('#000000');setBgFill('color')}}><span className="editor-bg-swatch" style={{background:'#000000'}}/>Black</button></div>
      <select id="bg-fill" value={bgFill} onChange={e=>setBgFill(e.target.value as BgFill)}>
       <option value="transparent">Transparent PNG</option>
       <option value="white">Clean White</option>
       <option value="color">Solid Color</option>
       <option value="gradient">Soft Gradient</option><option value="image">My Background Photo</option>
      </select>
      {(bgFill==='color'||bgFill==='gradient')&&<label>Background color<input type="color" value={bgColor} onChange={e=>setBgColor(e.target.value)}/></label>}
      <label className="studio-bg-file-label">Upload a photo background
       <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{void chooseBackgroundPhoto(e.target.files?.[0]);e.currentTarget.value=''}}/>
       {bgPhotoUrl&&<small>Custom background ready</small>}
      </label>
      <label>Subject size {bgSize}%<input type="range" min="60" max="145" value={bgSize} onChange={e=>setBgSize(+e.target.value)}/></label>
      <label>Horizontal position {bgOffsetX}%<input type="range" min="-40" max="40" value={bgOffsetX} onChange={e=>setBgOffsetX(+e.target.value)}/></label>
      <label>Vertical position {bgOffsetY}%<input type="range" min="-40" max="40" value={bgOffsetY} onChange={e=>setBgOffsetY(+e.target.value)}/></label>
      <label className="studio-bg-checkbox"><input type="checkbox" checked={bgShadow} onChange={e=>setBgShadow(e.target.checked)}/> Soft subject shadow</label>
      {bgShadow&&<label>Shadow intensity {bgShadowStrength}%<input type="range" min="15" max="100" value={bgShadowStrength} onChange={e=>setBgShadowStrength(+e.target.value)}/></label>}
      <p className="studio-note">To brush-refine, return size to 100% and both positions to 0. Colors, background and shadow appear immediately in the live canvas.</p></div>
     </>}
    </>:mode==='retouch'?<>
      <label>Healing brush size {brush}px<input type="range" min="5" max="65" value={brush} onChange={e=>setBrush(+e.target.value)}/></label>
      <p className="studio-note">Paint purple over small marks in the After panel, then heal. This is local neighborhood inpainting, not generative person removal.</p>
      <div className="suite-pair">
       <button type="button" className="studio-secondary" disabled={!maskHistory.undo} onClick={()=>travelMask('undo')}>↶ Undo brush</button>
       <button type="button" className="studio-secondary" disabled={!maskHistory.redo} onClick={()=>travelMask('redo')}>↷ Redo brush</button>
      </div>
      <button type="button" className="studio-secondary" disabled={!fileName||working} onClick={clearBrush}>Clear brush selection</button>
    </>:<>
      <h2>Restoration presets</h2>
      <div className="studio-premium-presets">{(['balanced','portrait','scan','vintage'] as const).map(value=>
       <button key={value} type="button" className={restorePreset===value?'active':''}
        onClick={()=>setRestoration(value)}>{value==='scan'?'Old Scan':value[0].toUpperCase()+value.slice(1)}</button>)}</div>
      <label className="studio-bg-checkbox"><input type="checkbox" checked={autoLevels} onChange={e=>setAutoLevels(e.target.checked)}/> Automatic tonal correction</label>
      <label>Noise reduction {denoise}%<input type="range" min="0" max="100" value={denoise} onChange={e=>setDenoise(+e.target.value)}/></label>
      <label>Sharpening {sharpness}%<input type="range" min="0" max="100" value={sharpness} onChange={e=>setSharpness(+e.target.value)}/></label>
      <label htmlFor="photo-tone">Colour treatment</label><select id="photo-tone" value={tint} onChange={e=>setTint(e.target.value as Tint)}>
       <option value="original">Keep original colours</option><option value="sepia">Warm sepia vintage</option>
       <option value="warm">Warm colour grading</option><option value="cool">Cool colour grading</option>
      </select>
      <p className="studio-note">This tool applies photo-processing filters. It does not automatically infer historically accurate clothing or skin colours.</p>
    </>}
    </fieldset>
    {mode!=='background'&&<button type="button" disabled={working||!fileName} onClick={()=>void process()}>{working?'Processing…':NAMES[mode].button}</button>}
    <StudioQuotaNotice/>
   </div>
   <div className="studio-panel suite-canvas">
    <div className="editor-canvas-heading"><h2>{resultUrl?"Your result":"Image canvas"}</h2><span>{fileName?dims.w+" × "+dims.h+" px":"JPG, PNG, WebP"}</span></div>
    <StudioUploadPreview id={'suite-upload-'+mode} accept="image/png,image/jpeg,image/webp"
      name={fileName} sourceUrl={originalUrl} outputUrl={upscaledPreview||(mode==='retouch'?resultUrl||originalUrl:resultUrl)}
      onFile={upload} busy={working} transparent={mode==='background'&&bgFill==='transparent'}
      beforeLabel="Original" afterLabel={mode==='background'?'Background removed':mode==='retouch'?'Retouched':'Restored'}
      onReset={resetPreview} emptyTitle={mode==='background'?'Upload an image to remove its background':'Upload an image to start editing'} emptyHint={mode==='background'?'Automatic AI cutout after upload · one daily run':'Drop a file here or choose an image'}
      comparisonUrl={mode==='background'?upscaledPreview||composedUrl:undefined}
      editor={mode==='background'&&resultUrl&&!upscaledPreview?<canvas ref={mountBgCanvas} className={'studio-bg-edit-canvas'+(bgPanel==='refine'?' focus-brush-active':'')}
        style={{touchAction:'none'}} onPointerDown={e=>{if(working||bgSize!==100||bgOffsetX!==0||bgOffsetY!==0)return;if(bgPanel!=='refine'){setStatus('Select Refine to brush the cutout.');return;}recordBG();bgDrawing.current=true;e.currentTarget.setPointerCapture(e.pointerId);paintBG(e)}}
        onPointerMove={e=>{if(bgDrawing.current&&!working)paintBG(e)}}
        onPointerUp={finishBgBrush} onPointerCancel={finishBgBrush}/>:
       mode==='retouch'&&!resultUrl&&fileName?<canvas ref={mountPaintCanvas} className="suite-brush-canvas" style={{touchAction:'none'}}
        onPointerDown={e=>{if(working)return;recordMask();drawing.current=true;e.currentTarget.setPointerCapture(e.pointerId);point(e)}}
        onPointerMove={e=>{if(drawing.current&&!working)point(e)}}
        onPointerUp={()=>{drawing.current=false}} onPointerCancel={()=>{drawing.current=false}}/>:undefined}/>
    <p className="studio-note">{fileName||'JPG, PNG or WebP · up to 12 MB · on-device processing.'}</p>
    <p className="studio-message" role="status">{status}</p>
   </div>
   <div ref={exportPanelRef} className="studio-panel suite-advanced" hidden={focusPanel!=='export'}>
    <div className="focus-sidebar-heading"><strong>Export image</strong><small>Choose format and resolution.</small></div><button type="button" className="studio-secondary" onClick={()=>openPanel('edit')}>← Back to editing</button><StudioQuotaNotice/>
    <div className="studio-plan"><span>STANDARD</span><strong>Standard PNG / JPG</strong><p>Export at working resolution with verified subscription access.</p></div>
    <label className="focus-export-quality">JPG / WebP quality <strong>{exportQuality}%</strong><input type="range" min="50" max="100" value={exportQuality} disabled={working} onChange={e=>setExportQuality(+e.target.value)}/></label>
    <button type="button" disabled={!resultUrl||working} onClick={()=>void standard('png')}>Download PNG</button>
    <button className="studio-secondary" type="button" disabled={!resultUrl||working} onClick={()=>void standard('jpeg')}>Download JPG</button>
    <button className="studio-secondary" type="button" disabled={!resultUrl||working} onClick={()=>void standard('webp')}>Download WebP</button>
    <div className="studio-plan studio-pro"><span>PRO / PREMIUM / MAX</span><strong>HD 2× or 4× Export</strong>
     <p>{mode==='background'?'Transparent PNG (with alpha)':'High-quality JPEG'} on a verified paid plan.</p></div>
    <label htmlFor="suite-hd-scale">Resolution</label>
    <select id="suite-hd-scale" value={scale} onChange={e=>setScale(Number(e.target.value) as 2|4)}><option value={2}>2× HD</option><option value={4}>4× HD</option></select>
    <button type="button" className="studio-hd studio-premium-download" disabled={!resultUrl||working||premium.checking}
      onClick={()=>void hd()}>{premium.checking?'Checking subscription…':'🔒 Download Pro HD · Unlock'}</button>
    {premium.error&&<p className="studio-note" role="status">{premium.error}</p>}
    {premium.modal}
    <StudioUpscalePanel getCanvas={async()=>exportCanvas()} format={mode==='background'?'cutout':'photo'} disabled={!resultUrl} sourceKey={[resultUrl,bgFill,bgColor,bgSize,bgOffsetX,bgOffsetY,bgShadow,bgShadowStrength,bgPhotoUrl].join(':')} usageSlug={mode==='background'?'studio-background':mode==='retouch'?'studio-retouch':'studio-restore'} onPreviewChange={setUpscaledPreview}/>
    <p className="studio-note">AI cutout may have imperfect edges. Retouching works best on small marks, and resizing does not reconstruct missing photograph detail.</p>
   </div>
  </div>
 </section>
}
