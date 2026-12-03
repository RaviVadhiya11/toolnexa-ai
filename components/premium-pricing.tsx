'use client';
import {useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {PayPalSubscribe} from '@/components/paypal-subscribe';
import {billingPeriods,paidTiers,publicPremiumPrices,type BillingPeriod,type PaidTier} from '@/lib/subscription-pricing';

const premiumFeatures=['60 utility tools and 14 Studio previews','150 texts per batch request','20,000 characters per text','1,500 tool runs per day','HD image JPEG upscaling (2×/4×)','2× image upscale','HD vector and transparent PNG exports','4K and 8K eligible upscale exports','Passport 600-PPI print PDF and 2× social exports','Batch Pro+ ZIP export of up to 8 images','ZIP Maker: 500 files / 600 MB','Voice AI: 120 minutes or 100 clips/month when enabled','Advanced Voice AI outputs when enabled','Voice AI: up to 5-minute recordings (90-second requests)','Voice DOCX & estimated SRT exports, device-local saved notes','Text AI: up to 30 requests/day, shared; site/provider caps apply','Ad-free when ads are enabled'];
const freeFeatures=['60 utility tools','Studio previews','3 shared tool runs per UTC day','Standard eligible downloads','No paid high-resolution exports','Voice AI: 3 short clips/month when enabled','Text AI: up to 3 requests/day with sign-in; site/provider caps apply','Ads may appear after activation'];
type PlanIds=Record<BillingPeriod,string>;
export function PremiumPricing({clientId,plans,enabled,yearlyEnabled}:{
 clientId:string;plans:PlanIds;enabled:boolean;yearlyEnabled:boolean
}){
 const [billingPeriod,setBillingPeriod]=useState<BillingPeriod>('monthly');
 const [selected,setSelected]=useState<PaidTier|null>(null);
 const [paymentMethod,setPaymentMethod]=useState<'paypal'|'phonepe'>('paypal');
 useEffect(()=>{
  const chosen=new URLSearchParams(window.location.search).get('plan');
  if(chosen&&paidTiers.includes(chosen as PaidTier)){
   const requestedBilling=new URLSearchParams(window.location.search).get('billing');
   if(requestedBilling==='monthly'||requestedBilling==='yearly')setBillingPeriod(requestedBilling);
   setSelected('Premium');
   setPaymentMethod('paypal');
  }
 },[]);
 useEffect(()=>{
  if(!selected)return;
  const previous=document.activeElement as HTMLElement|null;
  const priorOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  const onKey=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){event.preventDefault();setSelected(null);return}
   if(event.key!=='Tab')return;
   const modal=document.getElementById('subscription-checkout');
   const focusable=modal?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])');
   if(!focusable?.length)return;
   const first=focusable[0],last=focusable[focusable.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  };
  const raf=requestAnimationFrame(()=>document.getElementById('secure-checkout-close')?.focus());
  document.addEventListener('keydown',onKey);
  return()=>{cancelAnimationFrame(raf);document.body.style.overflow=priorOverflow;document.removeEventListener('keydown',onKey);previous?.focus()};
 },[selected]);
 const planId=selected?plans[billingPeriod]:'';
 const ready=enabled&&(billingPeriod==='monthly'||yearlyEnabled)&&!!plans[billingPeriod];
 const available=!!selected&&ready;
 const periodLabel=billingPeriod==='monthly'?'month':'year';
 const selectedPrice=selected?publicPremiumPrices[billingPeriod]:null;
 return <section aria-label="Monthly and yearly subscription pricing">
  <header className="pricing-intro">
   <span className="tier-tag">TOOLNEXA AI PREMIUM</span>
   <h1>Simple plans. More possibilities.</h1>
   <p>Choose monthly or yearly recurring access. Yearly billing is paid upfront for 12 months and saves approximately 16% compared with paying monthly. All 60 utility tools and 14 Studio workspaces share the same daily allowance in either billing period.</p>
  </header>
  <div className="flex flex-wrap justify-center items-center gap-3 mt-6 mb-6" role="group" aria-label="Choose billing period">
   {billingPeriods.map(period=><button type="button" key={period}
    className={billingPeriod===period?'button':'button outline'}
    aria-pressed={billingPeriod===period}
    onClick={()=>setBillingPeriod(period)}>
    {period==='monthly'?'Monthly':'Yearly · Save ~16%'}
   </button>)}
  </div>
  <p className="muted text-sm text-center mb-5" role="status">
   {billingPeriod==='yearly'?'Prices below are billed once per year and renew annually. Yearly checkout requires a verified PayPal annual plan.':'Prices below recur every month. You may switch to the yearly price view above.'}
  </p>
  <div className="tier-grid two-plan-grid">
   <article className="tier-card"><div><span className="tier-tag">Free</span><h2 className="mt-2">Free</h2><p className="muted text-sm mt-2">For everyday use</p></div><p className="tier-price">$0<span> / forever</span></p><ul className="tier-features">{freeFeatures.map(feature=><li key={feature}>{feature}</li>)}</ul><a className="tier-cta" href="/tools">Explore Free Tools</a></article>
   <article className="tier-card featured"><span className="popular-label">ALL PREMIUM FEATURES</span><div><span className="tier-tag">Premium</span><h2 className="mt-2">Premium</h2><p className="muted text-sm mt-2">For creators and professionals</p></div><p className="tier-price">${publicPremiumPrices[billingPeriod]}<span> / {periodLabel}</span></p>{billingPeriod==='yearly'&&<p className="muted text-sm">Billed $59.99 upfront yearly</p>}<ul className="tier-features">{premiumFeatures.map(feature=><li key={feature}>{feature}</li>)}</ul><button type="button" className="tier-cta" onClick={()=>{setSelected('Premium');setPaymentMethod('paypal')}}>{ready?'Upgrade Premium':'View Premium Checkout'}</button>{!ready&&<p className="small-note">New Premium checkout is pending verified PayPal plan configuration.</p>}</article>
  </div>
  <p className="small-note mt-5">Recurring billing, immediate cancellation and refunds: <a href="/billing">Billing &amp; Cancellation</a> · <a href="/billing#refunds">Refund Policy</a> · <a href="/terms">Terms of Use</a> · <a href="/privacy">Privacy Policy</a>.</p>
  {selected&&typeof document!=='undefined'&&createPortal(<div className="premium-shell secure-checkout-portal-root">
  <div className="secure-checkout-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setSelected(null)}}>
   <section id="subscription-checkout" role="dialog" aria-modal="true" aria-labelledby="secure-checkout-title" aria-describedby="secure-checkout-description" className="secure-checkout-dialog">
    <header className="secure-checkout-header">
     <span className="secure-checkout-lock" aria-hidden="true">✦</span>
     <div className="secure-checkout-heading">
      <h2 id="secure-checkout-title">ToolNexa AI · Secure Checkout</h2>
      <p id="secure-checkout-description">Plan activation after verified payment · Secure provider checkout</p>
     </div>
     <button id="secure-checkout-close" type="button" className="secure-checkout-close" onClick={()=>setSelected(null)} aria-label="Close secure checkout">×</button>
    </header>
    <div className="secure-checkout-scroll">
     <section className="secure-checkout-methods" aria-label="Payment method">
      <h3>Select Payment Method</h3>
      <div className="secure-checkout-tabs" role="group" aria-label="Select payment gateway">
       <button type="button" aria-pressed={paymentMethod==='paypal'} onClick={()=>setPaymentMethod('paypal')} className={paymentMethod==='paypal'?'is-active':''}>
        <span className="secure-checkout-gateway-icon" aria-hidden="true">P</span>
        <strong>PayPal</strong><small>International · USD</small>
       </button>
       <button type="button" aria-pressed={paymentMethod==='phonepe'} onClick={()=>setPaymentMethod('phonepe')} className={paymentMethod==='phonepe'?'is-active':''}>
        <span className="secure-checkout-gateway-icon secure-checkout-phonepe-icon" aria-hidden="true">पे</span>
        <strong>PhonePe PG</strong><small>India · INR</small>
       </button>
      </div>
      {paymentMethod==='paypal'?<div className="secure-checkout-method-info" role="status">
       <strong>PayPal · Active international subscription checkout</strong>
       <span>USD · {billingPeriod==='monthly'?'Monthly':'Yearly'} recurring billing. Approval happens securely on PayPal.</span>
      </div>:<div className="secure-checkout-method-info" role="status">
       <strong>PhonePe PG · India checkout</strong>
       <span>UPI and card options will be provided by PhonePe after its recurring subscription integration is enabled. Production credentials, merchant approval and verified callbacks are still required. No payment is taken now.</span>
      </div>}
     </section>
     <section className="secure-checkout-summary" aria-label="Selected subscription">
      <div className="secure-checkout-summary-head">
       <div><span className="secure-checkout-eyebrow">Selected Plan</span><h3>{selected}</h3><p>{billingPeriod==='monthly'?'Monthly':'Yearly'} billing</p></div>
       <div className="secure-checkout-price">{paymentMethod==='paypal'?<><strong>${selectedPrice}</strong><small>USD / {periodLabel}</small></>:<><strong>INR</strong><small>Pricing pending</small></>}</div>
      </div>
      <p className="secure-checkout-disclosure">{paymentMethod==='paypal'?
       `PayPal will show the full ${billingPeriod==='monthly'?'monthly':'annual'} charge before you approve recurring billing. You can manage the subscription in your account.`:
       'PhonePe is not ready to charge yet. INR prices, recurring mandate approval, production keys and payment verification must be configured before checkout can open.'}</p>
      <p className="secure-checkout-promo">Promo codes are not currently configured. No discount is assumed.</p>
     </section>
    </div>
    <div className="secure-checkout-action" aria-label="Single secure payment action">
      {paymentMethod==='paypal'?(available?
        <PayPalSubscribe key={selected+'-'+billingPeriod} clientId={clientId} planId={planId} tier={selected} billingPeriod={billingPeriod} singleAction/>:
        <button type="button" className="secure-checkout-primary" disabled>PayPal checkout is not available for this plan</button>):
       <button type="button" className="secure-checkout-primary" disabled>PhonePe PG · Activation pending</button>}
      <p className="secure-checkout-note">{paymentMethod==='paypal'?'Secure PayPal approval · No payment is taken until you confirm.':'PhonePe checkout is unavailable until approved. No card or UPI information is collected here.'}</p>
    </div>
   </section>
  </div></div>,document.body)}
  <div className="pricing-trust"><span>✓ Live PayPal subscriptions</span><span>✓ PhonePe PG India option prepared — pending activation</span><span>✓ Server-verified recurring billing only</span></div>
  <p className="small-note mt-6 text-center">Free usage: 3 shared tool runs per UTC day across all 60 utility tools and 14 Studio workspaces. Free users can preview an upscale, but high-resolution downloads require an eligible active paid plan. Each preview operation counts toward daily usage. New Premium: 1,500 daily runs. Existing legacy subscribers retain their original allowances and billing. Allowances reset at 00:00 UTC. Premium Batch Text Analyzer: 150 texts per request. Guests have a per-browser counter. Signed-in usage can sync across devices after server-side account quotas are enabled. Voice AI has a separate UTC monthly allowance, 90 seconds per request (Premium recordings split into requests, up to 5 minutes) and daily site capacity; attempted provider calls count. Social Gemini AI preview is separately capped at 3 per signed-in user and 30 site-wide daily, not a paid AI entitlement. Local-only processing cannot be fully abuse-proof.</p>
 </section>;
}
