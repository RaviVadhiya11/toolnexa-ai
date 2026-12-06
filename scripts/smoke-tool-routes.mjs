// Exercise the built application rather than only checking source routes.
// No credentials, uploads, usage reservations or payments are needed.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const slugs=[...read('lib/tools.ts').matchAll(/\bslug:\s*["']([a-z0-9-]+)["']/g)].map(m=>m[1]);
const studios=[...read('app/studio/page.tsx').matchAll(/href:'(\/studio\/[a-z-]+)'/g)].map(m=>m[1]);
assert.equal(new Set(slugs).size,60);
assert.equal(new Set(studios).size,14);
const origin='http://127.0.0.1:3217';
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','3217'],{stdio:['ignore','pipe','pipe']});
let logs='';
for(const stream of [server.stdout,server.stderr])stream.on('data',chunk=>{logs=(logs+chunk.toString()).slice(-12000);});
let spawnError;
server.on('error',error=>{spawnError=error;});
async function check(path){
 const response=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(30000)});
 assert.equal(response.status,200,path+' returned '+response.status);
 assert.match(response.headers.get('content-type')||'',/text\/html/i,path+' did not return HTML');
 const html=await response.text();
 assert.match(html,/<\/html>/i,path+' incomplete document');
 assert.ok(!html.includes('NEXT_HTTP_ERROR_FALLBACK;404'),path+' returned a not-found boundary');
 assert.ok(!html.includes('NEXT_REDIRECT;'),path+' returned a streamed redirect');
}
try{
 let ready=false;
 for(let i=0;i<60;i++){
  if(spawnError)throw spawnError;
  if(server.exitCode!==null)throw Error('Next server exited early');
  try{const res=await fetch(origin+'/',{signal:AbortSignal.timeout(2000)});await res.body?.cancel();if(res.ok){ready=true;break;}}catch{}
  await delay(1000);
 }
 assert.ok(ready,'Next server did not become ready');
 const routes=['/','/tools','/studio',...slugs.map(s=>'/tools/'+s),...studios];
 const failures=[];
 for(let i=0;i<routes.length;i+=4){
  const batch=routes.slice(i,i+4);
  const results=await Promise.allSettled(batch.map(check));
  results.forEach((result,j)=>{if(result.status==='rejected')failures.push(batch[j]+': '+result.reason.message);});
 }
 if(failures.length)throw Error('Route smoke failures:\n'+failures.join('\n'));
 const missing=await fetch(origin+'/tools/not-a-real-tool-smoke-check',{redirect:'manual',signal:AbortSignal.timeout(30000)});
 assert.equal(missing.status,404,'Unknown utility must return HTTP 404');
 await missing.body?.cancel();
 console.log('Route smoke: '+routes.length+'/'+routes.length+' public pages returned HTML 200; unknown tool returned 404.');
}catch(error){
 console.error(logs);
 throw error;
}finally{
 server.kill('SIGTERM');
}
