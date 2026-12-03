import {adminDb} from '@/lib/admin';
import {verifyStudioMember} from '@/lib/studio-membership';
import type {AttemptHooks,Provider} from '@/lib/ai-text-router';
export const providerCaps:Record<Provider,number>={Gemini:40,Groq:60,Cloudflare:30,OpenRouter:30};
export const providerNames=Object.keys(providerCaps) as Provider[];
export const textDay=()=>new Date().toISOString().slice(0,10);
export class TextAiQuotaError extends Error{constructor(message:string,public status:number){super(message)}}
export async function textAiPlan(userId:string){
 const member=await verifyStudioMember();
 if('error' in member){if(member.status===403)return {paid:false,limit:3};throw new TextAiQuotaError('Membership verification temporarily unavailable',503)}
 if(member.userId!==userId)throw new TextAiQuotaError('Invalid account',403);
 return {paid:true,limit:30};
}
export async function reserveTextAi(userId:string,paid:boolean){
 const db=adminDb();if(!db)throw new TextAiQuotaError('AI usage protection unavailable',503);
 const {data,error}=await db.rpc('reserve_social_ai_usage_v2',{p_user_id:userId,p_paid:paid});
 if(error)throw new TextAiQuotaError(error.code==='P0001'?'Daily AI account or site capacity reached. Try after the UTC reset.':'AI usage protection unavailable',error.code==='P0001'?429:503);
 const limit=paid?30:3;if(typeof data!=='number'||!Number.isInteger(data)||data<1||data>limit)throw new TextAiQuotaError('Invalid quota state',503);
 return data;
}
export function providerHooks(probe=false):AttemptHooks{
 const days=new Map<Provider,string>();
 return {async before(provider){const db=adminDb();if(!db)throw new TextAiQuotaError('AI provider budget unavailable',503);
 const day=textDay();const {data,error}=await db.rpc('reserve_text_ai_provider',{p_provider:provider,p_probe:probe});
 if(error)throw new TextAiQuotaError('AI provider budget unavailable',503);
 if(data===true)days.set(provider,day);return data===true},
 async after(provider,success){const day=days.get(provider),db=adminDb();if(!day||!db)return;
 await db.rpc('finish_text_ai_provider',{p_provider:provider,p_day:day,p_success:success,p_probe:probe})}};
}
