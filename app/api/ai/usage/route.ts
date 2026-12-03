import {NextResponse} from 'next/server';
import {serverSupabase} from '@/lib/supabase/server';
import {adminDb} from '@/lib/admin';
import {textAiPlan,textDay,TextAiQuotaError} from '@/lib/text-ai-usage';
export const runtime='nodejs';
const reply=(data:object,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){
 try{const auth=await serverSupabase();if(!auth)return reply({error:'Account unavailable'},503);
 const {data:{user},error}=await auth.auth.getUser();if(error||!user)return reply({error:'Sign in required'},401);
 const plan=await textAiPlan(user.id),db=adminDb();if(!db)return reply({error:'Usage unavailable'},503);
 const {data,error:usageError}=await db.from('social_ai_usage_daily').select('used').eq('user_id',user.id).eq('usage_day',textDay()).maybeSingle();
 if(usageError)return reply({error:'Usage unavailable'},503);
 const used=data?.used??0;if(!Number.isSafeInteger(used)||used<0)return reply({error:'Invalid usage'},503);
 return reply({limit:plan.limit,used,remaining:Math.max(0,plan.limit-used),enabled:process.env.GEMINI_AI_ENABLED==='true'&&!!process.env.GEMINI_API_KEY});
 }catch(e){return reply({error:'AI usage unavailable'},e instanceof TextAiQuotaError?e.status:503)}
}
