import {serverSupabase} from '@/lib/supabase/server';
import {adminDb} from '@/lib/admin';
import {verifyStudioMember} from '@/lib/studio-membership';

type VoiceEntitlement={userId:string;premium:boolean;requestLimit:number;secondLimit:number};
type VoiceEntitlementError={error:string;status:number};
export async function voiceEntitlement():Promise<VoiceEntitlement|VoiceEntitlementError>{
 const auth=await serverSupabase();
 if(!auth)return {error:'Account service unavailable',status:503} as const;
 const {data:{user},error}=await auth.auth.getUser();
 if(error||!user)return {error:'Sign in to use Voice AI',status:401} as const;
 const member=await verifyStudioMember();
 if('error' in member&&member.status!==403)return {error:'Membership verification temporarily unavailable',status:503} as const;
 const premium=!('error' in member)&&member.userId===user.id;
 return {userId:user.id,premium,requestLimit:premium?100:3,secondLimit:premium?7200:270} as const;
}
export async function voiceUsage(entitlement:{userId:string;premium:boolean;requestLimit:number;secondLimit:number}){
 const db=adminDb();
 if(!db)return null;
 const month=new Date().toISOString().slice(0,7)+'-01';
 const {data,error}=await db.from('voice_ai_monthly').select('requests,seconds').eq('user_id',entitlement.userId).eq('month_start',month).eq('premium',entitlement.premium).maybeSingle();
 if(error)return null;
 const requests=data?.requests??0,seconds=data?.seconds??0;
 if(!Number.isSafeInteger(requests)||!Number.isSafeInteger(seconds)||requests<0||seconds<0)return null;
 return {premium:entitlement.premium,remainingRequests:Math.max(0,entitlement.requestLimit-requests),remainingSeconds:Math.max(0,entitlement.secondLimit-seconds),requestLimit:entitlement.requestLimit,secondLimit:entitlement.secondLimit};
}
