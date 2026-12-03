'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {browserSupabase} from '@/lib/supabase/client';
import {adsConfigured,hasExplicitAdConsent,type ConsentData} from '@/lib/ad-readiness';
const publisher=process.env.NEXT_PUBLIC_ADSENSE_CLIENT||'';
const slot=process.env.NEXT_PUBLIC_ADSENSE_SLOT||'';
const configured=adsConfigured(publisher,slot,process.env.NEXT_PUBLIC_ADSENSE_ENABLED==='true',process.env.NEXT_PUBLIC_ADSENSE_APPROVED==='true',process.env.NEXT_PUBLIC_ADSENSE_CMP_READY==='true');
type CMPWindow=Window & {__tcfapi?:(command:string,version:number,callback:(data:ConsentData,success:boolean)=>void,parameter?:number)=>void;adsbygoogle?:unknown[]};
function AdUnit(){
 const ref=useRef<HTMLModElement>(null);
 useEffect(()=>{
  if(!ref.current||ref.current.dataset.adRequested)return;
  ref.current.dataset.adRequested='true';
  const w=window as CMPWindow;
  if(!document.getElementById('toolnexa-adsense')){
   const script=document.createElement('script');script.id='toolnexa-adsense';script.async=true;script.crossOrigin='anonymous';
   script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+publisher;
   document.head.appendChild(script);
  }
  try{(w.adsbygoogle=w.adsbygoogle||[]).push({})}catch{}
 },[]);
 return <aside aria-label="Advertisement" style={{maxWidth:970,margin:'32px auto',padding:'16px',width:'100%',boxSizing:'border-box',minHeight:120}}>
  <p style={{fontSize:11,textAlign:'center',opacity:0.7,marginBottom:8}}>Advertisement</p>
  <ins ref={ref} className="adsbygoogle" style={{display:'block'}} data-ad-client={publisher} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true"/>
 </aside>;
}
// Mounted only on actual editorial articles. No global ads on editor, checkout,
// login, dashboard, admin, legal or error pages. Disable Auto Ads in AdSense.
export function FreePlanAds(){
 const path=usePathname(),[consent,setConsent]=useState(false),[verified,setVerified]=useState<string|null>(null);
 useEffect(()=>{
  if(!configured||location.hostname!=='toolnexaai.com')return;
  const w=window as CMPWindow;let alive=true,listener:number|undefined,registered=false;
  const register=()=>{if(registered||typeof w.__tcfapi!=='function')return;registered=true;
   try{w.__tcfapi('addEventListener',2,(data,success)=>{if(typeof data?.listenerId==='number')listener=data.listenerId;if(!alive){if(listener!==undefined)w.__tcfapi?.('removeEventListener',2,()=>{},listener);return}setConsent(hasExplicitAdConsent(data,success))})}catch{setConsent(false)}
  };
  register();const timer=window.setInterval(register,1000);
  return()=>{alive=false;window.clearInterval(timer);if(listener!==undefined)w.__tcfapi?.('removeEventListener',2,()=>{},listener)};
 },[]);
 useEffect(()=>{
  setVerified(null);
  if(!configured||!consent||location.hostname!=='toolnexaai.com')return;
  const client=browserSupabase();if(!client)return;
  let alive=true,seq=0,controller:AbortController|undefined;
  async function check(){
   const id=++seq;controller?.abort();controller=new AbortController();setVerified(null);
   try{const res=await fetch('/api/ads/eligibility',{cache:'no-store',credentials:'same-origin',signal:controller.signal});if(!res.ok)return;const data=await res.json();if(alive&&seq===id&&data.eligible===true)setVerified(path)}catch{}
  }
  const {data:{subscription}}=client.auth.onAuthStateChange(()=>{void check()});
  const refresh=()=>{if(document.visibilityState==='visible')void check()};
  window.addEventListener('focus',refresh);window.addEventListener('toolnexa-subscription-changed',refresh);document.addEventListener('visibilitychange',refresh);
  void check();
  return()=>{alive=false;seq++;controller?.abort();subscription.unsubscribe();window.removeEventListener('focus',refresh);window.removeEventListener('toolnexa-subscription-changed',refresh);document.removeEventListener('visibilitychange',refresh)};
 },[path,consent]);
 return configured&&consent&&verified===path?<AdUnit key={path}/>:null;
}
