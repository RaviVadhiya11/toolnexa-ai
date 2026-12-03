import {NextRequest,NextResponse} from 'next/server';
import {serverSupabase} from '@/lib/supabase/server';
import {adminDb} from '@/lib/admin';
import {adsConfigured,freeAdAccount} from '@/lib/ad-readiness';
export const runtime='nodejs';
export async function GET(request:NextRequest){
 const reply=(eligible:boolean)=>NextResponse.json({eligible},{headers:{'Cache-Control':'private, no-store'}});
 if(request.nextUrl.hostname!=='toolnexaai.com'||!adsConfigured(process.env.NEXT_PUBLIC_ADSENSE_CLIENT||'',process.env.NEXT_PUBLIC_ADSENSE_SLOT||'',process.env.NEXT_PUBLIC_ADSENSE_ENABLED==='true',process.env.NEXT_PUBLIC_ADSENSE_APPROVED==='true',process.env.NEXT_PUBLIC_ADSENSE_CMP_READY==='true'))return reply(false);
 try{
  const auth=await serverSupabase();if(!auth)return reply(false);
  const {data:{user},error}=await auth.auth.getUser();
  const hasAuthCookie=request.cookies.getAll().some(c=>/^sb-.*auth-token(?:\.\d+)?$/.test(c.name));
  if(!user)return reply(freeAdAccount(null,error?.name??null,hasAuthCookie,null));
  if(error)return reply(false);
  const db=adminDb();if(!db)return reply(false);
  // Fetch only non-terminal records, rather than trusting a client-side plan.
  const {data,error:lookup}=await db.from('paypal_subscriptions').select('status').eq('user_id',user.id).not('status','in','(CANCELLED,EXPIRED)').limit(1);
  if(lookup)return reply(false);
  return reply(freeAdAccount(user.id,null,hasAuthCookie,(data??[]).map(r=>String(r.status))));
 }catch{return reply(false)}
}
