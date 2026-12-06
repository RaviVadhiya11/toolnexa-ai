'use client';
import {EditorFilePicker} from '@/components/editor-file-picker';
import {EditorResultPreview} from '@/components/editor-result-preview';
import {ToolUploadPreview} from '@/components/tool-upload-preview';
import {useEffect,useState} from 'react';
import {withPaidDownload,showDownloadGate} from '@/lib/download-access';
import Link from 'next/link';
import type {Tool} from '@/lib/tools';
import {dailyLimits,isUsagePlan,quotaKey,readUsage,consumeUsage,reconcileFreeDeviceUsage,mirrorFreeDeviceUsage,type QuotaMode,type UsagePlan} from '@/lib/usage-limits';
import {ageReport,colorConvert,csvToJson,dateDifferenceReport,emiReport,jwtReport,parseYoutubeId,regexReport,socialSuggestions,textDiff,textSort,timestampReport} from '@/lib/advanced-operations';
import {processAdvancedPdf,type GeneratedFile} from '@/lib/advanced-file-ops';
import {processAdvancedImage} from '@/lib/advanced-image-ops';
import {generateBusinessPdf} from '@/lib/advanced-document-ops';
import {parseSocialOutput} from '@/lib/social-output';
import {jsonToCsv,buildUtmUrl,makeSeoMetaTags,fileChecksum,hashVerification} from '@/lib/creator-operations';
import {CopyableResultRows} from '@/components/copyable-result-rows';

const PDF_TOOLS=new Set(['pdf-compressor','rotate-pdf','pdf-watermark','pdf-page-numbers','reorder-pdf','delete-pdf-pages','protect-pdf','pdf-metadata']);
const IMAGE_TOOLS=new Set(['image-compressor','image-cropper','background-remover','image-watermark','image-to-base64','color-picker','passport-photo-maker','aspect-ratio-resizer','image-flipper']);
const DOC_TOOLS=new Set(['invoice-generator','quotation-maker','resume-builder']);
const TEXTAREA_TOOLS=new Set(['html-formatter','css-minifier','javascript-minifier','regex-tester','jwt-decoder','sql-formatter','csv-to-json','text-sorter','text-compare','ai-title-hashtag-generator','invoice-generator','quotation-maker','resume-builder','json-to-csv','utm-campaign-builder','seo-meta-generator']);
const BINARY_TOOLS=new Set([...PDF_TOOLS,...IMAGE_TOOLS,...DOC_TOOLS,'youtube-thumbnail-downloader']);
type Q={plan:UsagePlan;used:number;limit:number|null;mode:QuotaMode;key:string;userId:string|null};
function download(blob:Blob,name:string){
 const url=URL.createObjectURL(blob),anchor=document.createElement('a');
 anchor.href=url;anchor.download=name;document.body.append(anchor);anchor.click();anchor.remove();
 setTimeout(()=>URL.revokeObjectURL(url),15000);
}
function recent(slug:string){
 try{const old=JSON.parse(localStorage.getItem('toolnexa-recent')||'[]') as string[];
 localStorage.setItem('toolnexa-recent',JSON.stringify([slug,...old.filter(x=>x!==slug)].slice(0,10)))}catch{}
}
function logUsage(slug:string){void fetch('/api/usage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug}),keepalive:true}).catch(()=>{});}
const dateToday=()=>new Date().toISOString().slice(0,10);
const SELECTS:Record<string,[string,string][]>={
 'rotate-pdf':[['90','90° clockwise'],['180','180°'],['270','270° clockwise']],
 'pdf-metadata':[['view','View existing information'],['update','Update title and author']],
 'image-compressor':[['jpeg','JPG'],['webp','WebP']],
 'image-flipper':[['horizontal','Flip horizontal'],['vertical','Flip vertical'],['rotate180','Rotate 180°']],
 'aspect-ratio-resizer':[['9:16','9:16 — Shorts / Reels'],['16:9','16:9 — YouTube landscape'],['1:1','1:1 — Square'],['4:5','4:5 — Instagram portrait']],
 'ai-title-hashtag-generator':[['YouTube','YouTube'],['Instagram','Instagram'],['TikTok','TikTok'],['LinkedIn','LinkedIn']],
 'text-sorter':[['unique','Sort + remove duplicates'],['keep','Sort and keep duplicate lines']],
 'sha-file-checker':[['SHA-256','SHA-256'],['SHA-512','SHA-512']]
};
const HELP:Record<string,string>={
 'pdf-compressor':'Optimizes PDF structure losslessly, without reducing image resolution. It may not make already optimized PDFs smaller.',
 'rotate-pdf':'Optional page numbers separated by commas; leave blank to rotate every page.',
 'reorder-pdf':'Example for a three-page PDF: 3,1,2. Enter every page exactly once.',
 'delete-pdf-pages':'Example: 2,4. At least one page must remain.',
 'protect-pdf':'AES-256 password protection is performed in your browser. Save your password separately.',
 'image-cropper':'Enter pixel coordinates X,Y,Width,Height (e.g. 0,0,500,500).',
 'background-remover':'For white, green-screen or other single-color backgrounds. Enter #RRGGBB or leave blank to sample top-left pixel. Not AI scene segmentation.',
 'color-picker':'X and Y are percentages into your image (0–100). 50 / 50 picks its center.',
 'passport-photo-maker':'Creates a 35 × 45 mm print sheet (A4). The image is center-cropped; check the country-specific photo rules.',
 'image-to-base64':'Small files only: Base64 grows approximately 33% and is designed for inline data.',
 'aspect-ratio-resizer':'Choose a portrait Reel, landscape video, square or Instagram portrait aspect ratio. Output width is 100–4000 px.',
 'invoice-generator':'Each line must be: Description | Quantity | Unit Price. The PDF uses INR currency; provide tax percentage separately.',
 'quotation-maker':'Each line must be: Description | Quantity | Unit Price. The PDF uses INR currency; provide tax percentage separately.',
 'resume-builder':'One line per section, e.g. Email: ..., Skills: ..., Experience: ... . Keep it concise for one A4 page.',
 'youtube-thumbnail-downloader':'Uses only public YouTube video thumbnail images; maximum available resolution varies by video. Download only when permitted.',
 'ai-title-hashtag-generator':'Cloud AI requires sign-in and a configured API key. Up to 3 Free or 30 verified paid AI generations per account per UTC day, shared with Career Studio; site and provider capacity limits apply. Offline Smart Mode works without AI or Google requests.',
 'jwt-decoder':'Decodes JWT segments without verifying cryptographic signatures. Never paste real bearer tokens from production accounts.',
 'regex-tester':'Use short patterns and small test text. Complex regexes may freeze a browser; avoid untrusted catastrophic patterns.',
 'json-to-csv':'Paste a JSON array of objects (max 5,000). Nested object keys become dot-separated columns. Exported CSV protects text cells from spreadsheet formula injection.',
 'sha-file-checker':'Hash and optionally verify a 25 MB or smaller local file with SHA-256 or SHA-512. The file stays on your device; cryptographic digests use Web Crypto.',
 'utm-campaign-builder':'Enter your complete HTTP(S) destination URL and source, medium and campaign. Existing non-UTM parameters and URL fragments are preserved.',
 'seo-meta-generator':'Produce properly HTML-escaped title, description, canonical, Open Graph and Twitter tags. Preview descriptions for length before publishing.'
};
const PRIMARY_HINT:Record<string,[string,string]>={
 'rotate-pdf':['Pages to rotate (optional)','1,3,5'],
 'pdf-watermark':['Watermark text','DRAFT'],
 'pdf-page-numbers':['Starting page number','1'],
 'reorder-pdf':['New page order','3,1,2'],
 'delete-pdf-pages':['Pages to delete','2,4'],
 'protect-pdf':['Open password (8+ characters)','Enter password'],
 'pdf-metadata':['PDF title (when updating)','My document'],
 'image-compressor':['Quality (20–95%)','75'],
 'image-cropper':['Crop region: x,y,width,height','0,0,500,500'],
 'background-remover':['Background HEX (optional)','#FFFFFF'],
 'image-watermark':['Watermark text','My Brand'],
 'color-picker':['X position (%)','50'],
 'aspect-ratio-resizer':['Output width (px)','1080'],
 'regex-tester':['Regex pattern (without slashes)','\\w+'],
 'hex-rgb-converter':['HEX or RGB color','#0D6EFD'],
 'timestamp-converter':['Unix seconds / milliseconds or ISO time','2026-11-23T08:00:00Z'],
 'emi-calculator':['Loan amount','500000'],
 'age-calculator':['Birth date','1998-06-15'],
 'date-difference':['Start date','2026-01-01'],
 'invoice-generator':['Your business name','My Business'],
 'quotation-maker':['Your business name','My Business'],
 'resume-builder':['Full name','Alex Kumar'],
 'youtube-thumbnail-downloader':['YouTube URL or video ID','https://youtu.be/jNQXAC9IVRw'],
 'sha-file-checker':['Expected checksum (optional)','Paste 64/128 hexadecimal characters'],
 'utm-campaign-builder':['Campaign source (utm_source)','newsletter'],
 'seo-meta-generator':['Canonical website URL','https://example.com/page'],
};
const SECOND_HINT:Record<string,[string,string]>={
 'protect-pdf':['Confirm password','Repeat password'],
 'pdf-metadata':['PDF author (when updating)','Author name'],
 'background-remover':['Background tolerance (0–200)','45'],
 'color-picker':['Y position (%)','50'],
 'aspect-ratio-resizer':['Resize mode: cover or contain','cover'],
 'regex-tester':['Regex flags','gi'],
 'emi-calculator':['Annual interest rate (%)','9'],
 'age-calculator':['Calculate age as of','2026-11-23'],
 'date-difference':['End date','2026-11-23'],
 'invoice-generator':['Customer / recipient','Client name'],
 'quotation-maker':['Customer / recipient','Client name'],
 'resume-builder':['Profession / role','Software Developer'],
 'utm-campaign-builder':['Campaign medium (utm_medium)','email'],
 'seo-meta-generator':['Page title','My Page | Example']
};
function defaultText(slug:string){
 if(slug==='invoice-generator'||slug==='quotation-maker')return 'Website development | 1 | 12000\nHosting setup | 1 | 1800';
 if(slug==='resume-builder')return 'Email: alex@example.com\nPhone: +91 90000 00000\nSummary: Detail-oriented professional with experience delivering useful digital products.\nSkills: Communication, web development, project planning\nExperience: Built and maintained production websites.\nEducation: Bachelor degree';
 if(slug==='ai-title-hashtag-generator')return 'How to create engaging educational videos';
 if(slug==='json-to-csv')return '[\n  {"name":"Ada","role":"Developer","active":true},\n  {"name":"Bea","role":"Designer","active":false}\n]';
 if(slug==='utm-campaign-builder')return 'https://example.com/product?ref=homepage';
 if(slug==='seo-meta-generator')return 'A clear overview of this page, its benefits and the information visitors will find here.';
 return '';
}
export function AdvancedToolRunner({tool}:{tool:Tool}){
 const slug=tool.slug,pdf=PDF_TOOLS.has(slug),image=IMAGE_TOOLS.has(slug),doc=DOC_TOOLS.has(slug);
 const hashFile=slug==='sha-file-checker';
 const fileNeeded=pdf||image||hashFile;
 const [primary,setPrimary]=useState(slug==='age-calculator'?'2000-01-01':slug==='date-difference'?'2026-01-01':'');
 const [secondary,setSecondary]=useState(slug==='age-calculator'?dateToday():slug==='date-difference'?dateToday():'');
 const [text,setText]=useState(defaultText(slug));
 const [third,setThird]=useState(slug==='utm-campaign-builder'||slug==='seo-meta-generator'?'':'12');
 const [utmTerm,setUtmTerm]=useState('');
 const [utmContent,setUtmContent]=useState('');
 const [option,setOption]=useState(SELECTS[slug]?.[0][0]||'');
 const [aiMode,setAiMode]=useState<'gemini'|'offline'>('offline');
 const [file,setFile]=useState<File|null>(null);
 const [quota,setQuota]=useState<Q|null>(null);
 const [quotaError,setQuotaError]=useState('');
 const [working,setWorking]=useState(false);
 const [result,setResult]=useState('');
 const [copiedItem,setCopiedItem]=useState('');
 const [copyError,setCopyError]=useState('');
 const [failed,setFailed]=useState(false);
 const [last,setLast]=useState<GeneratedFile|null>(null);
 const [thumbnail,setThumbnail]=useState('');
 async function verifyQuota():Promise<Q>{
  const response=await fetch('/api/usage/quota',{cache:'no-store',credentials:'same-origin'});
  const data=await response.json() as {plan?:unknown;mode?:unknown;used?:unknown;limit?:unknown;userId?:unknown;error?:string};
  if(!response.ok)throw Error(data.error||'Unable to check your usage allowance');
  if(!isUsagePlan(data.plan)||!['account','browser','device'].includes(String(data.mode)))throw Error('Invalid account quota response.');
  const limit=dailyLimits[data.plan],mode=data.mode as Q['mode'];
  const userId=typeof data.userId==='string'?data.userId:null;
  const key=quotaKey(mode==='device'?null:userId);
  if(data.plan==='Max'&&(mode!=='account'||data.limit!==3000))throw Error('Max 3,000/day allowance must be verified server-side.');
  const used=mode==='device'?await reconcileFreeDeviceUsage(Number(data.used),userId):
   mode==='account'&&typeof data.used==='number'?data.used:readUsage(key);
  const next={plan:data.plan,mode,limit,key,userId,used};
  setQuota(next);setQuotaError('');return next;
 }
 useEffect(()=>{
  let mounted=true;
  const refresh=()=>{void verifyQuota().catch(()=>{if(mounted){setQuota(null);setQuotaError('Quota verification unavailable. Please refresh.')}})};
  refresh();window.addEventListener('focus',refresh);window.addEventListener('toolnexa-subscription-changed',refresh);
  return()=>{mounted=false;window.removeEventListener('focus',refresh);window.removeEventListener('toolnexa-subscription-changed',refresh)};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[slug]);
 async function reserve(q:Q):Promise<Q>{
  if(q.limit!==null&&q.used>=q.limit){
   showDownloadGate({kind:'limit',feature:tool.title,requiredTier:'Starter',currentPlan:q.plan,
    message:'Your daily runs are used up. Upgrade for a higher limit or return after the UTC reset.'});
   throw Error('Daily usage limit reached. See subscription plans.');
  }
  if(q.mode==='browser')return q;
  const response=await fetch('/api/usage/quota',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug,...(q.mode==='device'?{clientUsed:readUsage(quotaKey(null))}:{})}),credentials:'same-origin'});
  const data=await response.json() as {used?:unknown;error?:string};
  if(!response.ok){if(response.status===429){
   if(q.limit!==null)setQuota({...q,used:q.limit});
   showDownloadGate({kind:'limit',feature:tool.title,requiredTier:'Starter',message:typeof data.error==='string'?data.error:'Daily allowance reached. Upgrade for more runs.'});
  }throw Error(data.error||'Could not reserve tool usage.')}
  if(typeof data.used!=='number')throw Error('Invalid usage reservation.');
  const next={...q,used:data.used};if(q.mode==='device')mirrorFreeDeviceUsage(data.used);setQuota(next);return next;
 }
 async function run(){
  // Text-only inspection remains available within Free daily runs;
  // only actions that actually produce a downloadable binary are gated here.
  if(BINARY_TOOLS.has(slug)&&!['image-to-base64','color-picker'].includes(slug)&&
     !(slug==='pdf-metadata'&&option==='view')){
   await withPaidDownload({slug,feature:tool.title+' file download'},execute);
  }else await execute();
 }
 async function execute(){
  if(working)return;setWorking(true);setFailed(false);setResult('');setLast(null);setThumbnail('');setCopiedItem('');setCopyError('');
  try{
   if(fileNeeded&&!file)throw Error('Choose a file first.');
   const q=await verifyQuota();
   if(q.limit!==null&&q.used>=q.limit){
    showDownloadGate({kind:'limit',feature:tool.title,requiredTier:'Starter',message:'Your shared daily allowance is exhausted. Upgrade or return after the UTC daily reset.'});
    throw Error('Daily usage limit reached. Upgrade for more runs.');
   }
   if(slug==='ai-title-hashtag-generator'&&aiMode==='gemini'&&!q.userId)
    throw Error('Cloud AI requires a signed-in account. Sign in, or choose Offline Smart Mode.');
   const after=await reserve(q);
   let output='',generated:GeneratedFile|null=null;
   if(pdf)generated=await processAdvancedPdf(slug,file!,primary,secondary,option);
   else if(image&&slug==='image-to-base64'){
    if(!/^image\/(png|jpeg|webp|gif|bmp)$/.test(file!.type))throw Error('Choose a supported image file.');
    if(file!.size>2*1024*1024)throw Error('Maximum 2 MB image for Base64 conversion.');
    const b64=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error('Image read failed.'));reader.readAsDataURL(file!)});
    output=b64;
   }else if(image)generated=await processAdvancedImage(slug,file!,primary,secondary,option);
   else if(doc)generated=await generateBusinessPdf(slug,primary,secondary,text,third);
   else switch(slug){
    case 'html-formatter':{
     if(!text.trim())throw Error('Enter HTML source.');
     const [{format},html]=await Promise.all([import('prettier/standalone'),import('prettier/plugins/html')]);
     output=await format(text,{parser:'html',plugins:[html],tabWidth:2,printWidth:100});break;
    }
    case 'css-minifier':{
     if(!text.trim())throw Error('Enter CSS source.');
     const {minify}=await import('csso');
     output=minify(text,{restructure:false}).css;break;
    }
    case 'javascript-minifier':{
     if(!text.trim())throw Error('Enter JavaScript code.');
     if(text.length>250000)throw Error('Maximum 250,000 JavaScript characters.');
     const {minify}=await import('terser');
     const res=await minify(text,{compress:true,mangle:false,format:{comments:false}});
     if(!res.code)throw Error('JavaScript parser could not process the input.');
     output=res.code;break;
    }
    case 'regex-tester':output=regexReport(text,primary,secondary);break;
    case 'jwt-decoder':output=jwtReport(text);break;
    case 'sql-formatter':{
     if(!text.trim())throw Error('Enter SQL query.');
     const {format}=await import('sql-formatter');
     output=format(text,{language:'sql',tabWidth:2});break;
    }
    case 'hex-rgb-converter':output=colorConvert(primary);break;
    case 'timestamp-converter':output=timestampReport(primary);break;
    case 'emi-calculator':output=emiReport(Number(primary),Number(secondary),Number(third));break;
    case 'age-calculator':output=ageReport(primary,secondary);break;
    case 'date-difference':output=dateDifferenceReport(primary,secondary);break;
    case 'text-compare':output=textDiff(text,secondary);break;
    case 'csv-to-json':output=csvToJson(text);break;
    case 'json-to-csv':output=jsonToCsv(text);break;
    case 'utm-campaign-builder':output=buildUtmUrl(text,primary,secondary,third,utmTerm,utmContent);break;
    case 'seo-meta-generator':output=makeSeoMetaTags(primary,secondary,text,third);break;
    case 'sha-file-checker':{
     if(!file)throw Error('Choose a file to hash.');
     const algorithm=option==='SHA-512'?'SHA-512':'SHA-256';
     const digest=await fileChecksum(file,algorithm);
     const verify=hashVerification(digest,primary);
     output=algorithm+': '+digest+'\nFile size: '+file.size.toLocaleString('en-IN')+' bytes\nVerification: '+verify;
     break;
    }
    case 'text-sorter':output=textSort(text,option!=='keep');break;
    case 'ai-title-hashtag-generator':{
     if(aiMode==='offline'){output=socialSuggestions(text,option,'professional');break;}
     if(text.trim().length<3||text.trim().length>300)throw Error('Enter a topic of 3–300 characters.');
     const response=await fetch('/api/ai/social',{method:'POST',headers:{'Content-Type':'application/json'},
      credentials:'same-origin',cache:'no-store',body:JSON.stringify({topic:text.trim(),platform:option})});
     const data=await response.json() as {text?:unknown;error?:unknown};
     if(!response.ok)throw Error(typeof data.error==='string'?data.error:'Cloud AI generation unavailable.');
     if(typeof data.text!=='string'||!/^GENERATED BY (GEMINI|GROQ|CLOUDFLARE|OPENROUTER) AI/.test(data.text))
      throw Error('Unexpected AI response.');
     output=data.text;break;
    }
    case 'youtube-thumbnail-downloader':{
     const id=parseYoutubeId(primary);
     let url='',blob:Blob|null=null;
     for(const size of ['maxresdefault','sddefault','hqdefault','mqdefault']){
      const candidate='https://i.ytimg.com/vi/'+id+'/'+size+'.jpg';
      try{
       const response=await fetch(candidate,{mode:'cors',cache:'no-store'});
       if(!response.ok)continue;
       const image=await response.blob();
       if(image.size<2000||!image.type.startsWith('image/'))continue;
       // Some unavailable maxres images return low-resolution placeholder files.
       const bitmap=await createImageBitmap(image);
       const valid=size==='maxresdefault'?bitmap.width>=900:size==='sddefault'?bitmap.width>=500:true;
       bitmap.close();
       if(!valid)continue;
       blob=image;url=candidate;break;
      }catch{continue}
     }
     if(!blob||!url)throw Error('No public thumbnail could be retrieved. Check the video link, browser restrictions or try another video.');
     setThumbnail(url);
     generated={blob,name:'youtube-'+id+'-thumbnail.jpg',message:'Downloaded available thumbnail from YouTube’s public image CDN. Respect the creator’s rights.'};
     break;
    }
    default:throw Error('Tool processing not available for this selection.');
   }
   if(generated){
    output=generated.message;
    if(generated.blob.size>0&&generated.name){
     setLast(generated);
     // Download only after the file was successfully generated.
     download(generated.blob,generated.name);
    }
   }
   if(output.length>3_000_000)throw Error('Output exceeds the safe browser display limit.');
   setResult(output||'Completed.');
   if(after.mode==='browser'){
    const used=consumeUsage(after.key,after.limit??0);
    if(used===null){
     const reached=after.limit!==null&&readUsage(after.key)>=after.limit;
     showDownloadGate({kind:reached?'limit':'error',feature:tool.title,
      requiredTier:'Starter',currentPlan:after.plan,
      message:reached?'Daily usage limit reached. Upgrade or try again after the UTC reset.':'Browser storage is unavailable. Please enable storage and retry.'});
     throw Error('Unable to save local daily usage. Please enable browser storage.');
    }
    setQuota({...after,used});
   }
   logUsage(slug);recent(slug);
  }catch(error){setFailed(true);setResult(error instanceof Error?error.message:'Processing failed. Check your input and retry.')}
  finally{setWorking(false)}
 }
 const empty=quota===null||!!quotaError;
 const full=!!quota&&quota.limit!==null&&quota.used>=quota.limit;
 const labelFor=PRIMARY_HINT[slug],second=SECOND_HINT[slug];
 const primaryIsDate=slug==='age-calculator'||slug==='date-difference';
 const password=slug==='protect-pdf';
 const showPrimary=!!labelFor;
 const showSecondary=!!second;
 const outputIsLong=result.length>40000;
 const socialOutput=slug==='ai-title-hashtag-generator'&&!failed?parseSocialOutput(result):null;
 async function copyPart(value:string,id:string){
  try{
   await navigator.clipboard.writeText(value);
   setCopiedItem(id);setCopyError('');
  }catch{
   setCopiedItem('');
   setCopyError('Could not access the clipboard. Please select and copy the text manually.');
  }
 }
 return <section className="tool-workspace" aria-label={tool.title+' workspace'}>
  <div className="tool-workspace-grid">
   <div className="tool-editor">
    <div className="tool-editor-header"><p className="tool-workspace-kicker">ADVANCED WORKSPACE</p><h2>{tool.title}</h2><p>{tool.description}.</p></div>
    {HELP[slug]&&<p className="small-note mb-5">{HELP[slug]}</p>}
    {fileNeeded&&<div className="tool-field"><label htmlFor="advanced-file">Choose {pdf?'a PDF':hashFile?'a file':'an image'}</label>
     <EditorFilePicker id="advanced-file" accept={hashFile?undefined:pdf?".pdf,application/pdf":"image/png,image/jpeg,image/webp,image/gif,image/bmp"} files={file?[file]:[]} busy={working} onFiles={next=>{setFile(next[0]||null);setResult('');setLast(null);setFailed(false);setThumbnail('')}}/>
     {file&&<ToolUploadPreview files={[file]}/>}
     <p className="small-note">{file?file.name+' · '+Math.round(file.size/1024)+' KB':'Files stay in your browser for processing (25 MB maximum).'}</p>
    </div>}
    {showPrimary&&<div className="tool-field"><label htmlFor="advanced-primary">{labelFor[0]}</label>
     <input id="advanced-primary" type={primaryIsDate?'date':password?'password':'text'} className="field" value={primary}
      placeholder={labelFor[1]} onChange={e=>setPrimary(e.target.value)}/></div>}
    {showSecondary&&!(slug==='aspect-ratio-resizer')&&<div className="tool-field"><label htmlFor="advanced-secondary">{second[0]}</label>
     <input id="advanced-secondary" type={primaryIsDate?'date':password?'password':'text'} className="field" value={secondary}
      placeholder={second[1]} onChange={e=>setSecondary(e.target.value)}/></div>}
    {slug==='aspect-ratio-resizer'&&<div className="tool-field"><label htmlFor="advanced-resize-mode">Fit method</label>
      <select id="advanced-resize-mode" className="field" value={secondary||'cover'} onChange={e=>setSecondary(e.target.value)}>
       <option value="cover">Cover · crop edges</option><option value="contain">Contain · white padding</option>
      </select></div>}
    {SELECTS[slug]&&<div className="tool-field"><label htmlFor="advanced-option">{slug==='aspect-ratio-resizer'?'Aspect ratio':slug==='ai-title-hashtag-generator'?'Platform':slug==='sha-file-checker'?'Hash algorithm':'Mode'}</label>
      <select id="advanced-option" className="field" value={option} onChange={e=>setOption(e.target.value)}>{SELECTS[slug].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>
    </div>}
    {slug==='ai-title-hashtag-generator'&&<div className="tool-field">
      <label htmlFor="advanced-ai-mode">Generation mode</label>
      <select id="advanced-ai-mode" className="field" value={aiMode} onChange={e=>setAiMode(e.target.value as 'gemini'|'offline')}>
       <option value="gemini">Cloud AI · signed-in free preview</option>
       <option value="offline">Offline Smart Mode · no external API</option>
      </select>
      <p className="small-note">{aiMode==='gemini'?'The entered topic is sent securely from the website server to Gemini or, on temporary service failure, Groq, Cloudflare or OpenRouter and its model providers. Avoid confidential text. Daily limits apply.':'No text is sent to AI providers in Offline Smart Mode.'}</p>
    </div>}
    {TEXTAREA_TOOLS.has(slug)&&<div className="tool-field"><label htmlFor="advanced-text">{slug==='regex-tester'?'Sample text to test':slug==='text-compare'?'Original text (left)':doc?'Content / line items':slug==='ai-title-hashtag-generator'?'Topic to generate for':slug==='utm-campaign-builder'?'Destination URL':slug==='seo-meta-generator'?'Meta description':slug==='json-to-csv'?'JSON records':'Source text'}</label>
      <textarea id="advanced-text" rows={doc?8:7} className="field tool-textarea" value={text} onChange={e=>setText(e.target.value)} placeholder="Enter or paste your content…"/>
      <p className="small-note">{text.length.toLocaleString()} characters · {slug==='ai-title-hashtag-generator'&&aiMode==='gemini'?'topic sent to a cloud AI provider on generation':'processed locally'}</p>
    </div>}
    {slug==='utm-campaign-builder'&&<div className="tool-field">
      <label htmlFor="advanced-utm-campaign">Campaign name (utm_campaign)</label>
      <input id="advanced-utm-campaign" className="field" value={third} placeholder="november_launch" onChange={e=>setThird(e.target.value)}/>
      <label htmlFor="advanced-utm-term" className="mt-3 block">Campaign keyword (optional)</label>
      <input id="advanced-utm-term" className="field" value={utmTerm} placeholder="marketing" onChange={e=>setUtmTerm(e.target.value)}/>
      <label htmlFor="advanced-utm-content" className="mt-3 block">Content variant (optional)</label>
      <input id="advanced-utm-content" className="field" value={utmContent} placeholder="button_a" onChange={e=>setUtmContent(e.target.value)}/>
    </div>}
    {slug==='seo-meta-generator'&&<div className="tool-field">
      <label htmlFor="advanced-seo-image">Open Graph image URL (optional)</label>
      <input id="advanced-seo-image" className="field" value={third} placeholder="https://example.com/preview.jpg" onChange={e=>setThird(e.target.value)}/>
      <p className="small-note">Title: {secondary.trim().length} characters (about 60 recommended). Description: {text.trim().length} characters (about 160 recommended).</p>
    </div>}
    {slug==='text-compare'&&<div className="tool-field"><label htmlFor="advanced-right">Updated text (right)</label>
     <textarea id="advanced-right" className="field tool-textarea" rows={7} value={secondary} onChange={e=>setSecondary(e.target.value)}/></div>}
    {slug==='emi-calculator'&&<div className="tool-field"><label htmlFor="advanced-months">Loan term (months)</label>
     <input id="advanced-months" className="field" type="number" min="1" max="600" value={third} onChange={e=>setThird(e.target.value)}/></div>}
    {(slug==='invoice-generator'||slug==='quotation-maker')&&<div className="tool-field"><label htmlFor="advanced-tax">Tax rate (%)</label>
     <input id="advanced-tax" className="field" type="number" min="0" max="100" step="0.01" value={third} onChange={e=>setThird(e.target.value)}/></div>}
    <div className="tool-quota-panel" aria-live="polite">
     <div className="tool-quota-top"><strong>{quota?quota.plan+' plan':'Verifying plan…'}</strong><span>{quota?(quota.limit===null?quota.used+' today · no daily cap':quota.used+' / '+quota.limit+' today'):'Please wait'}</span></div>
     {quota&&quota.limit!==null&&<div className="tool-quota-track" role="progressbar" aria-label="Daily tool usage" aria-valuemin={0} aria-valuemax={quota.limit} aria-valuenow={quota.used}><span style={{width:Math.min(100,quota.used/quota.limit*100)+'%'}}/></div>}
     <p className="small-note">Daily limits reset at 00:00 UTC. {quota?.mode==='account'?'Synced across devices.':'Guest usage stays in this browser.'}</p>
     {quotaError&&<p className="tool-quota-error" role="alert">{quotaError}</p>}
     {full&&<div className="tool-quota-upgrade"><strong>Daily limit reached</strong><p>Upgrade your subscription or come back after the daily reset.</p><Link className="button" href="/pricing">View plans</Link></div>}
    </div>
    <div className="tool-editor-actions"><button type="button" className="button tool-run-button" disabled={working||empty} onClick={()=>void run()}>{working?'Processing…':full?'Daily limit reached':'Run '+tool.title} →</button></div>
   </div>
   <aside className="tool-output" aria-label="Tool output">
    <div className="tool-output-top"><div><p className="tool-workspace-kicker">RESULT</p><h3>Your output</h3></div>
     <span className={'tool-result-status '+(failed?'is-error':result?'is-ready':'')}>{working?'Processing':failed?'Error':result?'Ready':'Waiting'}</span></div>
    {result?(socialOutput?<div className="social-result-panel" aria-label="Social media suggestions">
      <p className="social-result-source">{socialOutput.source!=='offline'?'Generated by Cloud AI · provider shown in output':'Offline Smart Suggestions · not generated by AI'}</p>
      <section className="social-result-section" aria-label="Titles">
       <div className="social-section-head"><h4>Titles</h4><button type="button" className="social-copy-btn" onClick={()=>void copyPart(socialOutput.titles.join('\n'),'titles-all')}>{copiedItem==='titles-all'?'Copied!':'Copy all titles'}</button></div>
       <ol className="social-title-list">{socialOutput.titles.map((title,index)=><li className="social-title-row" key={index}>
        <span className="social-title-text"><strong>{index+1}.</strong> {title}</span>
        <button type="button" className="social-copy-btn" aria-label={'Copy title '+(index+1)} onClick={()=>void copyPart(title,'title-'+index)}>{copiedItem==='title-'+index?'Copied!':'Copy'}</button>
       </li>)}</ol>
      </section>
      <section className="social-result-section" aria-label="Hashtags">
       <div className="social-section-head"><h4>Hashtags</h4><button type="button" className="social-copy-btn" onClick={()=>void copyPart(socialOutput.hashtags.join(' '),'hashtags-all')}>{copiedItem==='hashtags-all'?'Copied!':'Copy all hashtags'}</button></div>
       <div className="social-tag-list">{socialOutput.hashtags.map((tag,index)=><button type="button" key={index} className="social-tag-chip" aria-label={'Copy hashtag '+tag} onClick={()=>void copyPart(tag,'tag-'+index)}>{tag} <span aria-hidden="true">{copiedItem==='tag-'+index?'✓':'⧉'}</span></button>)}</div>
       <p className="small-note">Tap a hashtag to copy only that hashtag.</p>
      </section>
      {socialOutput.caption&&<section className="social-result-section" aria-label="Caption">
       <div className="social-section-head"><h4>Caption</h4><button type="button" className="social-copy-btn" onClick={()=>void copyPart(socialOutput.caption,'caption')}>{copiedItem==='caption'?'Copied!':'Copy caption'}</button></div>
       <p className="social-long-copy">{socialOutput.caption}</p>
      </section>}
      {socialOutput.description&&<section className="social-result-section" aria-label="Description">
       <div className="social-section-head"><h4>Description</h4><button type="button" className="social-copy-btn" onClick={()=>void copyPart(socialOutput.description,'description')}>{copiedItem==='description'?'Copied!':'Copy description'}</button></div>
       <p className="social-long-copy">{socialOutput.description}</p>
      </section>}
      {socialOutput.tip&&<p className="small-note social-result-tip">{socialOutput.tip}</p>}
     </div>:<pre className={'tool-output-content '+(failed?'tool-output-error':'')} style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',maxHeight:460,overflow:'auto'}} role={failed?'alert':'status'}>{outputIsLong?result.slice(0,40000)+'\n…Output preview truncated. Use download if applicable.':result}</pre>):
      <div className="tool-empty-result"><span aria-hidden="true">✦</span><p>Configure your input and run the tool to see results.</p></div>}
    {(copyError!==''||Boolean(copiedItem&&socialOutput))&&<p className="social-copy-feedback" role="status" aria-live="polite">{copyError||'Copied to clipboard.'}</p>}
    {thumbnail&&<img src={thumbnail} alt="Available YouTube video thumbnail preview" width={460} height={260} style={{maxWidth:'100%',height:'auto',borderRadius:12,marginTop:16}}/>}
    {last&&<EditorResultPreview blob={last.blob} name={last.name}/>}
    {last&&<div className="tool-output-actions"><button type="button" className="button outline" onClick={()=>void withPaidDownload({slug,feature:tool.title+' file download'},()=>download(last.blob,last.name))}>Download again</button>
      <span className="small-note">{last.name} · {(last.blob.size/1024/1024).toFixed(2)} MB</span></div>}
    {result&&!failed&&!last&&!socialOutput&&<CopyableResultRows text={result} slug={slug}/>}
    {result&&!failed&&!last&&<div className="tool-output-actions"><button type="button" className="button outline" onClick={()=>void copyPart(result,'full')}>{copiedItem==='full'?'Copied!':socialOutput?'Copy full result':'Copy result'}</button>
      <button type="button" className="button outline" onClick={()=>void withPaidDownload({slug,feature:tool.title+' text download'},()=>download(new Blob([result],{type:slug==='json-to-csv'?'text/csv;charset=utf-8':slug==='seo-meta-generator'?'text/html;charset=utf-8':'text/plain;charset=utf-8'}),slug==='json-to-csv'?'toolnexa-data.csv':slug==='seo-meta-generator'?'toolnexa-seo-tags.html':'toolnexa-result.txt'))}>Download text</button></div>}
    <p className="tool-local-note">{slug==='ai-title-hashtag-generator'&&aiMode==='gemini'?'Cloud AI text generation sends topic text to Gemini or a fallback AI provider.':BINARY_TOOLS.has(slug)?'Your document or image is processed in the browser.':'Privacy first · Browser-only processing'}</p>
   </aside>
  </div>
 </section>;
}
