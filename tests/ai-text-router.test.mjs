import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const code=readFileSync(new URL('../lib/ai-text-router.ts',import.meta.url),'utf8');
const {routeText,AiUnavailable}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText).toString('base64'));
const config=provider=>({provider,model:'test',url:'https://example.test/'+provider,headers:{},body:{}});
test('temporary provider failure switches once to available fallback',async()=>{let calls=[];const result=await routeText([config('Gemini'),config('Groq')],JSON.parse,async url=>{calls.push(url);return calls.length===1?new Response('',{status:429}):Response.json({choices:[{finish_reason:'stop',message:{content:'{"ok":true}'}}]})});assert.equal(result.provider,'Groq');assert.deepEqual(result.value,{ok:true});assert.equal(calls.length,2)});
test('blocked result does not switch providers',async()=>{let calls=0;await assert.rejects(routeText([config('Gemini'),config('Groq')],JSON.parse,async()=>{calls++;return Response.json({candidates:[{finishReason:'SAFETY'}]})}),e=>e instanceof AiUnavailable&&e.status===422);assert.equal(calls,1)});
test('non-retryable HTTP errors stop and no provider credentials enter client',async()=>{let calls=0;await assert.rejects(routeText([config('Gemini'),config('Groq')],JSON.parse,async()=>{calls++;return new Response('',{status:400})}));assert.equal(calls,1);assert.doesNotMatch(readFileSync(new URL('../components/advanced-tool-runner.tsx',import.meta.url),'utf8'),/GROQ_API_KEY|CLOUDFLARE_API_TOKEN|OPENROUTER_API_KEY/)});

test('provider budget blocks network call and failed fallback attempts count',async()=>{let calls=[],outcomes=[];const result=await routeText([config('Gemini'),config('Groq'),config('Cloudflare')],JSON.parse,async url=>{calls.push(url);return calls.length===1?new Response('',{status:429}):Response.json({result:{response:'{"ok":true}'}})}, {before:async p=>p!=='Gemini',after:async(p,ok)=>{outcomes.push([p,ok])}});assert.equal(result.provider,'Cloudflare');assert.deepEqual(outcomes,[['Groq',false],['Cloudflare',true]]);assert.equal(calls.length,2)});
