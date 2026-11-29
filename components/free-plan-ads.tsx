'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {browserSupabase} from '@/lib/supabase/client';

const publisher=process.env.NEXT_PUBLIC_ADSENSE_CLIENT||'';
const slot=process.env.NEXT_PUBLIC_ADSENSE_SLOT||'';
const configured=/^ca-pub-\d{16}$/.test(publisher)&&/^\d+$/.test(slot)&&process.env.NEXT_PUBLIC_ADSENSE_ENABLED==='true';
function AdUnit(){
 const ref=useRef<HTMLModElement>(null);
 useEffect(()=>{
  if(!ref.current||ref.current.dataset.adRequested)return;
  ref.current.dataset.adRequested='true';
  const w=window as Window & {adsbygoogle?:unknown[]};
  try{(w.adsbygoogle=w.adsbygoogle||[]).push({})}catch{}
  if(!document.getElementById('toolnexa-adsense')){
   const script=document.createElement('script');
   script.id='toolnexa-adsense';script.async=true;script.crossOrigin='anonymous';
   script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+publisher;
   document.head.appendChild(script);
  }
 },[]);
 return <aside aria-label="Advertisement" style={{maxWidth:970,margin:'24px auto',padding:'0 16px',width:'100%',boxSizing:'border-box'}}>
  <p style={{fontSize:11,textAlign:'center',opacity:0.7,marginBottom:8}}>Advertisement</p>
  <ins ref={ref} className="adsbygoogle" style={{display:'block'}} data-ad-client={publisher} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true"/>
 </aside>;
}
export function FreePlanAds(){
 const path=usePathname();
 const eligible=path==='/'||path==='/tools'||path.startsWith('/tools/')||path==='/studio';
 const [verified,setVerified]=useState<string|null>(null);
 useEffect(()=>{
  if(!configured||!eligible)return;
  let alive=true,seq=0;
  const client=browserSupabase();
  if(!client)return;
  let controller:AbortController|undefined;
  const check=async()=>{
   const id=++seq;controller?.abort();controller=new AbortController();
   setVerified(null);
   try{
    const res=await fetch('/api/usage/quota',{cache:'no-store',credentials:'same-origin',signal:controller.signal});
    if(!res.ok)return;
    const data=await res.json();
    if(alive&&seq===id&&data.plan==='Free')setVerified(path);
   }catch{}
  };
  const {data:{subscription}}=client.auth.onAuthStateChange(()=>{void check()});
  const refresh=()=>{if(document.visibilityState==='visible')void check()};
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',refresh);
  void check();
  return()=>{alive=false;seq++;controller?.abort();subscription.unsubscribe();window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)};
 },[path,eligible]);
 return configured&&eligible&&verified===path?<AdUnit key={path}/>:null;
}
