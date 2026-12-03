import Link from 'next/link';
import {revalidatePath} from 'next/cache';
import {adminDb,requireAdmin} from '@/lib/admin';
import {providerCaps,providerNames,providerHooks,textDay} from '@/lib/text-ai-usage';
import {routeText,fallbackTextConfigs,type Config,type Provider} from '@/lib/ai-text-router';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export const maxDuration=60;
function probeConfigs():Config[]{
 const system='Return only JSON with a boolean field ok set to true.',prompt='Return {"ok":true}.';
 const out=fallbackTextConfigs(system,prompt,' Return JSON only.');
 const model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite',key=process.env.GEMINI_API_KEY;
 if(key&&['gemini-3.5-flash-lite','gemini-3.1-flash-lite'].includes(model))out.unshift({provider:'Gemini',model,url:'https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',headers:{'x-goog-api-key':key},body:{contents:[{role:'user',parts:[{text:system+' '+prompt}]}],generationConfig:{temperature:0,maxOutputTokens:120,responseMimeType:'application/json'}}});
 return out;
}
async function runProbe(form:FormData){
 'use server';
 await requireAdmin();
 const provider=form.get('provider');if(typeof provider!=='string'||!providerNames.includes(provider as Provider))return;
 const config=probeConfigs().find(c=>c.provider===provider);if(!config)return;
 try{await routeText([config],raw=>{const v=JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''));if(v?.ok!==true)throw Error('Unexpected test output');return true},fetch,providerHooks(true))}catch{}
 revalidatePath('/admin/ai');
}
export default async function AiAdmin(){
 try{await requireAdmin()}catch{return <section className="panel"><h1>Access denied</h1><Link href="/login">Sign in</Link></section>}
 const db=adminDb();if(!db)return <p>Database unavailable.</p>;
 const day=textDay(),configured=new Set(probeConfigs().map(c=>c.provider));
 const [free,paid,stats]=await Promise.all([db.from('social_ai_global_daily').select('used').eq('usage_day',day).maybeSingle(),db.from('text_ai_paid_global_daily').select('used').eq('usage_day',day).maybeSingle(),db.from('text_ai_provider_daily').select('provider,attempts,succeeded,failed,probes,probe_status').eq('usage_day',day)]);
 if(free.error||paid.error||stats.error)return <section className="panel"><h1>AI monitoring unavailable</h1><p>Check database migration and service role configuration.</p></section>;
 const rows=stats.data||[];
 return <main><Link href="/admin">← Admin Dashboard</Link><section className="panel mt-4"><h1 className="text-2xl font-bold">Multi AI Engine · Operations</h1><p className="muted">UTC day {day} · Shared text AI only; Voice Studio has separate quotas.</p><div className="stats"><div className="stat"><strong>{free.data?.used??0}/30</strong><span>Free reservations</span></div><div className="stat"><strong>{paid.data?.used??0}/60</strong><span>Paid reservations</span></div></div><p className="muted">Attempts include retries and diagnostics. Request caps are not dollar or provider token balances. No prompts or keys are shown. A failed probe may indicate quota, model, service or format issues.</p></section><div className="admin-grid mt-4">{providerNames.map(provider=>{const r=rows.find(x=>x.provider===provider);return <section className="panel" key={provider}><h2 className="font-bold text-xl">{provider}</h2><p>{configured.has(provider)?'Configured':'Not configured'} · Test: {r?.probe_status??'not tested'}</p><p>Attempts: {r?.attempts??0}/{providerCaps[provider]} · Successful: {r?.succeeded??0} · Failed: {r?.failed??0}</p><p>Pending or unreported: {Math.max(0,(r?.attempts??0)-(r?.succeeded??0)-(r?.failed??0))}</p><form action={runProbe}><input type="hidden" name="provider" value={provider}/><button className="button outline mt-3" disabled={!configured.has(provider)||(r?.probes??0)>0||(r?.attempts??0)>=providerCaps[provider]}>Run live test (1/day)</button></form></section>})}</div></main>
}
