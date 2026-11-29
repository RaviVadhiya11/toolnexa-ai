'use client';
import {useEffect,useState,useRef} from 'react';
import {usePathname} from 'next/navigation';
const id=process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID||'';
const configured=/^G-[A-Z0-9]+$/.test(id)&&process.env.NEXT_PUBLIC_GA_ENABLED==='true';
const preference='toolnexa-analytics-consent-v1';
type GAWindow=Window & {dataLayer?:unknown[];gtag?:(...args:unknown[])=>void};
export function OptionalAnalytics(){
 const pathname=usePathname(),[choice,setChoice]=useState<'allow'|'deny'|null>(null),[ready,setReady]=useState(false);
 const previous=useRef('');
 const publicPage=/^\/(?:$|about$|pricing$|blog(?:\/[a-z0-9-]+)?$|tools(?:\/[a-z0-9-]+)?$|studio$)/.test(pathname);
 useEffect(()=>{if(!configured)return;try{const value=localStorage.getItem(preference);if(value==='allow'||value==='deny')setChoice(value)}catch{}setReady(true)},[]);
 useEffect(()=>{
  if(!configured||!ready)return;
  const w=window as GAWindow;
  const disabled=choice!=='allow'||!publicPage||location.hostname!=='toolnexaai.com';
  Object.assign(w,{['ga-disable-'+id]:disabled});
  if(disabled){previous.current='';w.gtag?.('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});return}
  if(!w.gtag){
   w.dataLayer=w.dataLayer||[];
   w.gtag=function(){w.dataLayer!.push(arguments)};
   w.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
   w.gtag('js',new Date());
   w.gtag('consent','update',{analytics_storage:'granted'});
   w.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+pathname,page_referrer:''});
   const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(script);
  }else w.gtag('consent','update',{analytics_storage:'granted'});
  if(previous.current!==pathname){previous.current=pathname;w.gtag('event','page_view',{send_to:id,page_location:location.origin+pathname,page_referrer:''})}
 },[ready,choice,pathname,publicPage]);
 function choose(value:'allow'|'deny'){
  try{localStorage.setItem(preference,value)}catch{}
  if(value==='deny'){Object.assign(window,{['ga-disable-'+id]:true});(window as GAWindow).gtag?.('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})}
  setChoice(value);
 }
 if(!configured||!ready)return null;
 return <section aria-label="Optional analytics preferences" style={{padding:'12px 0'}}><p>Optional analytics helps us understand which public pages are useful. You can accept or decline without affecting access.</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" className="button outline" aria-pressed={choice==='allow'} onClick={()=>choose('allow')}>Allow analytics</button><button type="button" className="button outline" aria-pressed={choice==='deny'} onClick={()=>choose('deny')}>Decline analytics</button></div></section>;
}
