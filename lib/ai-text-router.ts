// Server-only: imported by the authenticated social generation route.
export type Provider='Gemini'|'Groq'|'Cloudflare'|'OpenRouter';
export type Config={provider:Provider;model:string;url:string;headers:Record<string,string>;body:object};
export type AttemptHooks={before:(provider:Provider)=>Promise<boolean>;after:(provider:Provider,success:boolean)=>Promise<void>};
export class AiUnavailable extends Error{constructor(public status:number){super('AI service unavailable')}}
const retryable=(status:number)=>status===429||status===402||status>=500;
export async function routeText<T>(configs:Config[],validate:(raw:string)=>T,request:typeof fetch=fetch,hooks?:AttemptHooks):Promise<{value:T;provider:Provider;model:string}>{
 let last=503;
 for(const c of configs){
  if(hooks&&!await hooks.before(c.provider)){last=429;continue}
  let success=false;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),10000);
  try{
   const response=await request(c.url,{method:'POST',headers:{...c.headers,'Content-Type':'application/json'},body:JSON.stringify(c.body),signal:controller.signal,cache:'no-store'});
   console.info('ai_text_provider',{provider:c.provider,status:response.status});
   if(!response.ok){last=response.status===429?429:502;if(retryable(response.status))continue;throw new AiUnavailable(502)}
   const data=await response.json();
   const candidate=data.candidates?.[0],choice=data.choices?.[0];
   // Do not retry blocked/refused content or incomplete responses with other providers.
   if(data.promptFeedback?.blockReason||choice?.message?.refusal||
      (candidate?.finishReason&&candidate.finishReason!=='STOP')||
      (choice?.finish_reason&&choice.finish_reason!=='stop')||
      (choice?.native_finish_reason&&['content_filter','safety'].includes(choice.native_finish_reason)))
    throw new AiUnavailable(422);
   const raw=c.provider==='Gemini'?candidate?.content?.parts?.filter((p:{thought?:boolean})=>!p.thought).map((p:{text?:string})=>p.text||'').join(''):c.provider==='Cloudflare'?data.result?.response:choice?.message?.content;
   if(typeof raw!=='string'||raw.length>15000||raw.length<2)throw new AiUnavailable(502);
   const value=validate(raw);
   success=true;
   return {value,provider:c.provider,model:c.model};
  }catch(error){
   if(error instanceof AiUnavailable)throw error;
   if(error instanceof TypeError|| (error instanceof Error&&error.name==='AbortError')){
    last=503;console.info('ai_text_provider',{provider:c.provider,status:'network_error'});continue;
   }
   // Malformed output is not a reason to bypass provider safety or spend again.
   throw new AiUnavailable(502);
  }finally{clearTimeout(timeout);if(hooks)await hooks.after(c.provider,success).catch(()=>{})}
 }
 throw new AiUnavailable(last);
}
export function fallbackTextConfigs(system:string,prompt:string,jsonInstruction=' Return a JSON object with keys titles, hashtags, caption, description.'):Config[]{
 const messages=[{role:'system',content:system+jsonInstruction},{role:'user',content:prompt}];
 const out:Config[]=[];
 const groq=process.env.GROQ_API_KEY;
 const cloud=process.env.CLOUDFLARE_API_TOKEN,account=process.env.CLOUDFLARE_ACCOUNT_ID;
 const router=process.env.OPENROUTER_API_KEY;
 if(groq)out.push({provider:'Groq',model:'openai/gpt-oss-20b',url:'https://api.groq.com/openai/v1/chat/completions',headers:{Authorization:'Bearer '+groq},body:{model:'openai/gpt-oss-20b',messages,max_completion_tokens:1200,temperature:0.7,reasoning_effort:'low',response_format:{type:'json_object'}}});
 if(cloud&&account&&/^[a-f0-9]{32}$/i.test(account))out.push({provider:'Cloudflare',model:'@cf/meta/llama-3.1-8b-instruct',url:'https://api.cloudflare.com/client/v4/accounts/'+account+'/ai/run/@cf/meta/llama-3.1-8b-instruct',headers:{Authorization:'Bearer '+cloud},body:{messages,max_tokens:1200,temperature:0.7}});
 if(router)out.push({provider:'OpenRouter',model:'openrouter/free',url:'https://openrouter.ai/api/v1/chat/completions',headers:{Authorization:'Bearer '+router,'HTTP-Referer':'https://toolnexaai.com','X-Title':'ToolNexa AI'},body:{model:'openrouter/free',messages,max_tokens:1200,temperature:0.7,provider:{max_price:{prompt:0,completion:0}},response_format:{type:'json_object'}}});
 return out;
}
