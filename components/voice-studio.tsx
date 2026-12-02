'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {Mic,Square,UploadCloud,FolderOpen,Timer,HardDrive,Languages,ChevronDown,ShieldCheck,Info,Sparkles,FileText,ListChecks,NotebookPen,Mail,Copy,Download,Printer,RotateCcw,AudioLines,LoaderCircle,BookOpen,CheckCircle2,Crown,LockKeyhole} from 'lucide-react';

const sections=[['transcript','Transcript'],['summary','Summary'],['notes','Smart notes'],['tasks','Action items'],['translation','Translation'],['email','Email draft'],['flashcards','Flashcards']] as const;
type Field=typeof sections[number][0];
type Result=Record<Field,string>;
const empty=()=>Object.fromEntries(sections.map(([key])=>[key,''])) as Result;
const languages=['Original','English','Hindi','Gujarati','Spanish','French','German','Arabic','Portuguese','Japanese','Korean','Chinese'];
async function prepareAudio(blob:Blob){
 if(blob.size>20*1024*1024)throw Error('Choose a file smaller than 20 MB.');
 const context=new AudioContext();
 try{
  const decoded=await context.decodeAudioData(await blob.arrayBuffer());
  if(decoded.duration>90||decoded.duration<0.2)throw Error('Choose a clip between 0.2 and 90 seconds.');
  const offline=new OfflineAudioContext(1,Math.ceil(decoded.duration*16000),16000);
  const source=offline.createBufferSource();source.buffer=decoded;source.connect(offline.destination);source.start();
  const samples=(await offline.startRendering()).getChannelData(0);
  const bytes=new ArrayBuffer(44+samples.length*2),view=new DataView(bytes);
  const label=(offset:number,value:string)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i))};
  label(0,'RIFF');view.setUint32(4,bytes.byteLength-8,true);label(8,'WAVE');label(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,16000,true);view.setUint32(28,32000,true);view.setUint16(32,2,true);view.setUint16(34,16,true);label(36,'data');view.setUint32(40,samples.length*2,true);
  samples.forEach((n,i)=>{const v=Math.max(-1,Math.min(1,n));view.setInt16(44+i*2,v<0?v*32768:v*32767,true)});
  const data=new Uint8Array(bytes);let binary='';
  for(let i=0;i<data.length;i+=8192)binary+=String.fromCharCode(...data.subarray(i,i+8192));
  return btoa(binary);
 }finally{await context.close()}
}
export function VoiceStudio(){
 const [audio,setAudio]=useState<Blob|null>(null),[name,setName]=useState(''),[url,setUrl]=useState(''),[language,setLanguage]=useState('Original'),[consent,setConsent]=useState(false),[recording,setRecording]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[result,setResult]=useState<Result>(empty),[tab,setTab]=useState<Field>('transcript');
 const [starting,setStarting]=useState(false),[elapsed,setElapsed]=useState(0);
 const [access,setAccess]=useState<{premium:boolean;remainingRequests:number;remainingSeconds:number;requestLimit:number;secondLimit:number;enabled:boolean}|null>(null);
 const [accessError,setAccessError]=useState(''),[upgrade,setUpgrade]=useState(false);
 const premium=access?.premium===true;
 async function refreshAccess(){
  try{const response=await fetch('/api/ai/voice',{cache:'no-store'});const data=await response.json();
   if(!mounted.current)return;
   if(!response.ok){setAccess(null);setAccessError(data.error||'Voice access unavailable');return}
   setAccess(data);setAccessError('');if(!data.premium)setLanguage('Original');
  }catch{if(mounted.current)setAccessError('Voice access unavailable')}
 }
 useEffect(()=>{void refreshAccess()},[]);
 const fileInput=useRef<HTMLInputElement>(null);
 const recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;if(timer.current)clearTimeout(timer.current);if(recorder.current?.state==='recording')recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop())}},[]);
 useEffect(()=>{if(!audio){setUrl('');return}const next=URL.createObjectURL(audio);setUrl(next);return()=>URL.revokeObjectURL(next)},[audio]);
 useEffect(()=>{if(!recording)return;const started=Date.now();const tick=setInterval(()=>setElapsed(Math.min(89,Math.floor((Date.now()-started)/1000))),250);return()=>clearInterval(tick)},[recording]);
 const select=(blob:Blob,label:string)=>{if(blob.size>20*1024*1024){setMessage('Choose a file smaller than 20 MB.');return}setAudio(blob);setName(label);setResult(empty());setConsent(false);setMessage('Audio ready. Review the privacy notice before processing.')};
 function stop(){if(timer.current)clearTimeout(timer.current);if(recorder.current?.state==='recording')recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop());setRecording(false)}
 async function start(){
  if(starting||recording||busy)return;
  setStarting(true);setElapsed(0);setMessage('');
  try{
   if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw Error('Recording is not supported in this browser. Upload an audio file instead.');
   const input=await navigator.mediaDevices.getUserMedia({audio:true});
   if(!mounted.current){input.getTracks().forEach(t=>t.stop());return}
   stream.current=input;
   const active=new MediaRecorder(input);recorder.current=active;const chunks:Blob[]=[];
   active.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   active.onstop=()=>{input.getTracks().forEach(t=>t.stop());if(mounted.current){setRecording(false);if(chunks.length)select(new Blob(chunks,{type:active.mimeType}),'Microphone recording')}};
   active.start();setRecording(true);timer.current=setTimeout(stop,89000);
  }catch(e){stream.current?.getTracks().forEach(t=>t.stop());setMessage(e instanceof Error?e.message:'Microphone unavailable')}finally{if(mounted.current)setStarting(false)}
 }
 async function generate(){
  if(!audio||!consent||busy)return;
  setBusy(true);setMessage('Preparing audio and generating notes…');
  try{
   const encoded=await prepareAudio(audio);
   const response=await fetch('/api/ai/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({audio:encoded,language,consent:true})});
   const data=await response.json();
   if(!response.ok){if(data.code==='UPGRADE_REQUIRED')setUpgrade(true);await refreshAccess();throw Error(data.error||'AI unavailable')}
   setAccess({premium:data.premium,remainingRequests:data.remainingRequests,remainingSeconds:data.remainingSeconds,requestLimit:data.requestLimit,secondLimit:data.secondLimit,enabled:true});
   setResult(data.result as Result);setTab('transcript');setMessage('Ready. Review the AI output against your audio before using it.');
  }catch(e){setMessage(e instanceof Error?e.message:'Unable to process this file')}
  finally{setBusy(false)}
 }
 const all=()=>sections.filter(([key])=>result[key].trim()).map(([key,label])=>label+'\n'+result[key]).join('\n\n');
 const download=()=>{const link=document.createElement('a');const href=URL.createObjectURL(new Blob([all()],{type:'text/plain;charset=utf-8'}));link.href=href;link.download='toolnexa-voice-notes.txt';link.click();setTimeout(()=>URL.revokeObjectURL(href),1000)};
 async function copy(){try{await navigator.clipboard.writeText(result[tab]);setMessage('Copied.')}catch{setMessage('Copy is unavailable; select the text manually.')}}
 function reset(){setAudio(null);setName('');setResult(empty());setConsent(false);setMessage('Workspace cleared.');setTab('transcript')}
 const locked=recording||starting||busy;
 const icons={transcript:FileText,summary:Sparkles,notes:NotebookPen,tasks:ListChecks,translation:Languages,email:Mail,flashcards:BookOpen};
 const completed=sections.filter(([key])=>result[key].trim()).length;
 const time='0'+Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0');
 return <div className="voice-workspace">
 <section className="studio-panel voice-input" aria-labelledby="voice-source-title">
  <div className="voice-step"><span>01</span> AUDIO SOURCE</div>
  <div className="voice-plan-panel"><div><strong>{premium?'Premium Voice AI':'Free Voice AI'}</strong><small>{access?access.remainingRequests+' / '+access.requestLimit+' clips left · '+(access.remainingSeconds/60).toFixed(1)+' min left this UTC month':accessError||'Checking account allowance…'}</small>{access&&!access.enabled&&<small>Cloud AI activation pending.</small>}</div>{!premium&&<button type="button" className="studio-secondary" onClick={()=>setUpgrade(true)}><Crown size={16}/> Upgrade</button>}</div>
  <div className="voice-heading"><h2 id="voice-source-title">Record or upload audio</h2><p>Capture a voice memo or choose an audio file. Turn your ideas into organized AI notes.</p></div>
  <button type="button" className="voice-record" disabled={busy||starting} onClick={recording?stop:start}>
   <span className={'voice-wave'+(recording?' is-recording':'')} aria-hidden="true">{Array.from({length:35},(_,i)=><i key={i} style={{height:(9+Math.abs(Math.sin(i*1.6)*Math.cos(i*.23))*38)+'px',animationDelay:(i%9)*-.09+'s'}}/>)}</span>
   <span className="voice-record-label">{starting?<LoaderCircle className="voice-spin" size={23}/>:recording?<Square size={23}/>:<Mic size={25}/>} {starting?'Connecting…':recording?'Stop recording':'Record voice'}</span>
   {recording&&<span className="voice-record-timer">{time} / 01:29</span>}
  </button>
  <div className="voice-or"><span/>OR<span/></div>
  <div className="voice-upload">
   <div className="voice-upload-icon"><UploadCloud size={25}/></div>
   <div className="voice-upload-copy"><strong>Upload audio</strong><small>MP3, WAV, M4A &amp; more</small></div>
   <input ref={fileInput} className="voice-file-input" type="file" aria-label="Upload audio file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.flac" disabled={locked} onChange={e=>{const file=e.currentTarget.files?.[0];if(file)select(file,file.name);e.currentTarget.value=''}}/>
   <button type="button" className="studio-secondary voice-choose" disabled={locked} onClick={()=>fileInput.current?.click()}><FolderOpen size={17}/> Choose file</button>
  </div>
  {name&&<div className="voice-file-ready"><CheckCircle2 size={18}/><span><strong>{name}</strong><small>{audio?(audio.size/1024/1024).toFixed(2)+' MB · Audio selected':''}</small></span></div>}
  {url&&<audio controls src={url}/>}
  <div className="voice-limits"><span><Timer size={17}/> 90 sec / clip</span><span><HardDrive size={17}/> 20 MB max</span></div>
  <div className="voice-language"><label htmlFor="voice-language"><Languages size={21}/> <span>Translation language</span></label><div className="voice-select-wrap"><select id="voice-language" value={language} disabled={locked||!premium} onChange={e=>setLanguage(e.target.value)}>{languages.map(l=><option key={l}>{l}</option>)}</select><ChevronDown size={17} aria-hidden="true"/></div></div>
  <label className="voice-consent"><input type="checkbox" checked={consent} disabled={locked} onChange={e=>setConsent(e.target.checked)}/><span><strong>Permission &amp; consent</strong><small>I have permission to process this recording and agree to send its audio to Google Gemini through ToolNexa AI.</small></span></label>
  <div className="voice-info"><Info size={17}/><p>Format support depends on your browser. Recording stops automatically. Free-tier provider data may be used to improve its services. Do not upload confidential recordings. <Link href="/privacy">Privacy policy</Link>.</p></div>
  <button type="button" className="voice-generate" disabled={!audio||!consent||locked} onClick={generate}>{busy?<LoaderCircle size={20} className="voice-spin"/>:<Sparkles size={21}/>} {busy?'Processing audio…':'Generate AI notes'}</button>
  <div className="voice-quota"><ShieldCheck size={18}/><p>Free: 3 clips/month. Premium: 120 minutes or 100 clips/month, whichever comes first. 90 seconds per clip. UTC calendar month; attempted AI processing consumes allowance even if the provider fails. Daily service capacity applies. <Link href="/login">Sign in</Link></p></div>
  <button type="button" className="studio-secondary voice-reset" disabled={locked} onClick={reset}><RotateCcw size={16}/> Clear workspace</button>
  <p className="voice-status" role="status" aria-live="polite">{message}</p>
 </section>
 <section className="studio-panel voice-output" aria-labelledby="voice-result-title">
  <div className="voice-step"><span>02</span> SMART OUTPUT</div>
  <div className="voice-heading"><h2 id="voice-result-title">Your voice, organized</h2><p>Review, edit and export your results in one workspace.</p></div>
  <div className="voice-output-overview"><AudioLines size={24}/><span><strong>{completed?completed+' of 7 sections ready':'Ready for your ideas'}</strong><small>{completed?'Review each section before sharing.':'Generate with AI or write your own notes.'}</small></span></div>
  <div className="voice-tabs" aria-label="Output type">{sections.map(([key,label])=>{const Icon=icons[key];return <button type="button" key={key} className="studio-secondary" aria-pressed={tab===key} onClick={()=>{if(key!=='transcript'&&key!=='summary'&&!premium){setUpgrade(true);return}setTab(key)}}><Icon size={17}/>{label}{!premium&&key!=='transcript'&&key!=='summary'&&<LockKeyhole size={12}/>}{result[key].trim()&&<span className="voice-tab-dot" aria-label="Has content"/>}</button>})}</div>
  <div className="voice-editor-title"><label htmlFor="voice-output">{sections.find(([key])=>key===tab)?.[1]}</label><span>{result[tab].length.toLocaleString()} characters · Editable</span></div>
  <textarea id="voice-output" rows={12} value={result[tab]} disabled={busy} placeholder="Generate from audio or type your own notes here." onChange={e=>setResult(previous=>({...previous,[tab]:e.target.value}))}/>
  <div className="voice-actions"><button type="button" className="studio-secondary" disabled={!result[tab]} onClick={copy}><Copy size={17}/> Copy</button><button type="button" className="voice-export" disabled={!all()} onClick={download}><Download size={17}/> Download TXT</button><button type="button" className="studio-secondary" disabled={!all()} onClick={()=>window.print()}><Printer size={17}/> Print / Save PDF</button></div>
  <div className="voice-info"><Info size={17}/><p>AI can mishear speech or misunderstand context. Check names, numbers and important details.</p></div>
 </section>{upgrade&&<div className="voice-upgrade-backdrop" onClick={e=>{if(e.target===e.currentTarget)setUpgrade(false)}}><section className="voice-upgrade-dialog" role="dialog" aria-modal="true" aria-labelledby="voice-upgrade-title" onKeyDown={e=>{if(e.key==='Escape')setUpgrade(false)}}><button type="button" className="voice-upgrade-close" autoFocus aria-label="Close upgrade" onClick={()=>setUpgrade(false)}>×</button><Crown size={34}/><h2 id="voice-upgrade-title">Unlock Voice AI Premium</h2><p>120 audio minutes or 100 clips each UTC month, advanced AI summaries, translation, notes, action items, emails and flashcards.</p><strong>$5.99 / month</strong><p>Or $59.99 billed yearly. Same existing ToolNexa subscription. Cloud availability and daily service capacity apply.</p><Link className="button" href="/pricing?plan=Premium">View Premium checkout</Link><button type="button" className="voice-upgrade-later" onClick={()=>setUpgrade(false)}>Continue with Free</button></section></div>}<div className="voice-print"><h1>ToolNexa Voice Notes</h1>{sections.filter(([key])=>result[key].trim()).map(([key,label])=><section key={key}><h2>{label}</h2><p>{result[key]}</p></section>)}</div>
 </div>
}
