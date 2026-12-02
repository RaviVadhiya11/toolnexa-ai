'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';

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
 const [audio,setAudio]=useState<Blob|null>(null),[name,setName]=useState(''),[url,setUrl]=useState(''),[language,setLanguage]=useState('English'),[consent,setConsent]=useState(false),[recording,setRecording]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[result,setResult]=useState<Result>(empty),[tab,setTab]=useState<Field>('transcript');
 const recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;if(timer.current)clearTimeout(timer.current);if(recorder.current?.state==='recording')recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop())}},[]);
 useEffect(()=>{if(!audio){setUrl('');return}const next=URL.createObjectURL(audio);setUrl(next);return()=>URL.revokeObjectURL(next)},[audio]);
 const select=(blob:Blob,label:string)=>{setAudio(blob);setName(label);setResult(empty());setConsent(false);setMessage('Audio ready. Review the privacy notice before processing.')};
 function stop(){if(timer.current)clearTimeout(timer.current);if(recorder.current?.state==='recording')recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop());setRecording(false)}
 async function start(){
  setMessage('');
  try{
   if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw Error('Recording is not supported in this browser. Upload an audio file instead.');
   const input=await navigator.mediaDevices.getUserMedia({audio:true});
   if(!mounted.current){input.getTracks().forEach(t=>t.stop());return}
   stream.current=input;
   const active=new MediaRecorder(input);recorder.current=active;const chunks:Blob[]=[];
   active.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   active.onstop=()=>{input.getTracks().forEach(t=>t.stop());if(mounted.current){setRecording(false);if(chunks.length)select(new Blob(chunks,{type:active.mimeType}),'Microphone recording')}};
   active.start();setRecording(true);timer.current=setTimeout(stop,89000);
  }catch(e){stream.current?.getTracks().forEach(t=>t.stop());setMessage(e instanceof Error?e.message:'Microphone unavailable')}
 }
 async function generate(){
  if(!audio||!consent||busy)return;
  setBusy(true);setMessage('Preparing audio and generating notes…');
  try{
   const encoded=await prepareAudio(audio);
   const response=await fetch('/api/ai/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({audio:encoded,language,consent:true})});
   const data=await response.json();
   if(!response.ok)throw Error(data.error||'AI unavailable');
   setResult(data.result as Result);setTab('transcript');setMessage('Ready. Review the AI output against your audio before using it.');
  }catch(e){setMessage(e instanceof Error?e.message:'Unable to process this file')}
  finally{setBusy(false)}
 }
 const all=()=>sections.filter(([key])=>result[key].trim()).map(([key,label])=>label+'\n'+result[key]).join('\n\n');
 const download=()=>{const link=document.createElement('a');const href=URL.createObjectURL(new Blob([all()],{type:'text/plain;charset=utf-8'}));link.href=href;link.download='toolnexa-voice-notes.txt';link.click();setTimeout(()=>URL.revokeObjectURL(href),1000)};
 async function copy(){try{await navigator.clipboard.writeText(result[tab]);setMessage('Copied.')}catch{setMessage('Copy is unavailable; select the text manually.')}}
 function reset(){setAudio(null);setName('');setResult(empty());setConsent(false);setMessage('Workspace cleared.');setTab('transcript')}
 return <div className="voice-workspace">
 <div className="studio-panel voice-input"><span className="studio-eyebrow">01 · AUDIO SOURCE</span><h2>Record or upload</h2>
 <div className="voice-wave" aria-hidden="true">{Array.from({length:35},(_,i)=><i key={i} style={{height:(12+Math.abs(Math.sin(i*1.6)*Math.cos(i*.23))*46)+'px'}}/>)}</div>
 <div className="voice-actions"><button className="button" disabled={busy} onClick={recording?stop:start}>{recording?'■ Stop recording':'● Record voice'}</button><label className="button outline">Upload audio<input type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.flac" disabled={recording||busy} onChange={e=>{const file=e.currentTarget.files?.[0];if(file)select(file,file.name);e.currentTarget.value=''}}/></label></div>
 {name&&<p className="voice-filename">{name}</p>}{url&&<audio controls src={url}/>}
 <p>Up to 90 seconds per clip, 20 MB source file. Format support depends on your browser. Recording stops automatically.</p>
 <label>Translation language<select value={language} disabled={busy} onChange={e=>setLanguage(e.target.value)}>{languages.map(l=><option key={l}>{l}</option>)}</select></label>
 <label className="voice-consent"><input type="checkbox" checked={consent} disabled={busy} onChange={e=>setConsent(e.target.checked)}/><span>I have permission to process this recording and agree to send its audio to Google Gemini through ToolNexa AI. Free-tier provider data may be used to improve its services. Do not upload confidential recordings. <Link href="/privacy">Privacy policy</Link>.</span></label>
 <button className="button" disabled={!audio||!consent||recording||busy} onClick={generate}>{busy?'Processing…':'✦ Generate AI notes'}</button>
 <p>Cloud AI pilot: sign-in required; 3 requests per account per UTC day shared with the AI Title &amp; Hashtag tool, 30 globally. Not a subscription-minute allowance. <Link href="/login">Sign in</Link></p>
 <button className="button outline" disabled={busy||recording} onClick={reset}>Clear workspace</button>
 </div>
 <div className="studio-panel voice-output"><span className="studio-eyebrow">02 · SMART OUTPUT</span><h2>Your voice, organized</h2>
 <div className="voice-tabs" aria-label="Output type">{sections.map(([key,label])=><button key={key} aria-pressed={tab===key} onClick={()=>setTab(key)}>{label}</button>)}</div>
 <label htmlFor="voice-output">{sections.find(([key])=>key===tab)?.[1]} (editable)</label><textarea id="voice-output" rows={13} value={result[tab]} disabled={busy} placeholder="Generate from audio or type your own notes here." onChange={e=>setResult(previous=>({...previous,[tab]:e.target.value}))}/>
 <div className="voice-actions"><button className="button outline" disabled={!result[tab]} onClick={copy}>Copy</button><button className="button" disabled={!all()} onClick={download}>Download TXT</button><button className="button outline" disabled={!all()} onClick={()=>window.print()}>Print / Save PDF</button></div>
 <p role="status" aria-live="polite">{message}</p><p>AI can mishear speech or misunderstand context. Check names, numbers and important details.</p>
 </div><div className="voice-print"><h1>ToolNexa Voice Notes</h1>{sections.filter(([key])=>result[key].trim()).map(([key,label])=><section key={key}><h2>{label}</h2><p>{result[key]}</p></section>)}</div>
 </div>
}
