// Advertising starts conservatively on real editorial pages only.
// Flags alone never stand in for consent or verified Free membership.
export const ADSENSE_PUBLISHER='ca-pub-9813341758678162';
export function adsConfigured(client:string,slot:string,enabled:boolean,approved:boolean,cmpReady:boolean){return client===ADSENSE_PUBLISHER&&/^\d+$/.test(slot)&&enabled&&approved&&cmpReady}
export type ConsentData={cmpStatus?:string;eventStatus?:string;gdprApplies?:boolean;tcString?:string;listenerId?:number;vendor?:{consents?:Record<number,boolean>};purpose?:{consents?:Record<number,boolean>}};
export function hasExplicitAdConsent(data:ConsentData|undefined,success:boolean){
 // Deliberately require positive Google vendor and purpose choices. Do not
 // infer consent from geography, analytics preference, or a missing CMP.
 return success&&data?.cmpStatus==='loaded'&&['tcloaded','useractioncomplete'].includes(data.eventStatus||'')&&typeof data.tcString==='string'&&data.tcString.length>0&&data.vendor?.consents?.[755]===true&&[1,2,3,4,7,9,10].every(p=>data.purpose?.consents?.[p]===true);
}
export function freeAdAccount(userId:string|null,errorName:string|null,hasAuthCookie:boolean,subscriptionStatuses:string[]|null){
 if(!userId)return errorName==='AuthSessionMissingError'&&!hasAuthCookie;
 if(errorName||subscriptionStatuses===null)return false;
 // Conservative: suppress ads if payment/subscription state is uncertain.
 return subscriptionStatuses.every(s=>['CANCELLED','EXPIRED'].includes(s));
}
