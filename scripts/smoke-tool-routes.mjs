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
const expectedAliases=new Map([['/studio/career','/tools/resume-builder']]);
async function check(path){
 const response=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(30000)});
 const expected=expectedAliases.get(path);
 if(expected && [301,302,303,307,308].includes(response.status)){
  const location=response.headers.get('location');
  assert.ok(location,path+' missing redirect location');
  assert.equal(new URL(location,origin).href,origin+expected,path+' wrong redirect destination');
  await response.body?.cancel();
  return check(expected);
 }
 assert.equal(response.status,200,path+' returned '+response.status);
 assert.match(response.headers.get('content-type')||'',/text\/html/i,path+' did not return HTML');
 const html=await response.text();
 assert.match(html,/<\/html>/i,path+' incomplete document');
 assert.ok(!html.includes('NEXT_HTTP_ERROR_FALLBACK;404'),path+' returned a not-found boundary');
 if(expected){
  const exactDigest=['replace','push'].some(kind=>[307,308].some(code=>html.includes('NEXT_REDIRECT;'+kind+';'+expected+';'+code+';')));
  const metaRedirect=new RegExp('<meta[^>]+http-equiv=["\']refresh["\'][^>]+content=["\'](?:0|1);\\s*url='+expected+'["\']','i').test(html);
  assert.ok(exactDigest||metaRedirect,path+' missing expected streamed redirect to '+expected);
  return check(expected);
 }
 assert.ok(!html.includes('NEXT_REDIRECT;'),path+' returned an unexpected streamed redirect');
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
 const missingHtml=await missing.text();
 // Next.js can send the loading shell before a notFound() boundary, yielding
 // HTTP 200 with a streamed 404. Never accept an ordinary successful tool page.
 const streamed404=missing.status===200 &&
  missingHtml.includes('NEXT_HTTP_ERROR_FALLBACK;404') &&
  missingHtml.includes('This page is unavailable') &&
  /<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["'][^"']*\bnoindex\b)[^>]*>/i.test(missingHtml);
 assert.ok(missing.status===404||streamed404,'Unknown utility must return a real 404 or a verified noindex streamed 404 boundary; received '+missing.status);
 // Validate publisher verification and the public-launch crawl switch against
 // the actual built server, without enabling ads or changing production flags.
 const ads=await fetch(origin+'/ads.txt',{signal:AbortSignal.timeout(30000)});
 assert.equal(ads.status,200,'ads.txt must be publicly served');
 assert.ok((await ads.text()).includes(read('public/ads.txt').trim()),'ads.txt publisher record mismatch');
 const robots=await fetch(origin+'/robots.txt',{signal:AbortSignal.timeout(30000)});
 assert.equal(robots.status,200);
 const robotsText=await robots.text();
 const sitemap=await fetch(origin+'/sitemap.xml',{signal:AbortSignal.timeout(30000)});
 assert.equal(sitemap.status,200);
 const xml=await sitemap.text();
 if(process.env.SITE_PUBLIC_LAUNCH_ENABLED==='true'){
  assert.match(robotsText,/Sitemap:\s*https:\/\/toolnexaai\.com\/sitemap\.xml/i);
  for(const slug of slugs)assert.ok(xml.includes('<loc>https://toolnexaai.com/tools/'+slug+'</loc>'),'Missing sitemap tool '+slug);
 }else{
  assert.match(robotsText,/Disallow:\s*\/\s*(?:\r?\n|$)/i);
  assert.doesNotMatch(xml,/<loc>/i);
 }
 console.log('SEO smoke: ads.txt, robots.txt and sitemap match the configured public-launch mode.');
 console.log('Route smoke: '+routes.length+'/'+routes.length+' public routes verified, including the intentional Career Studio alias; unknown tool correctly rejected ('+missing.status+').');
}catch(error){
 console.error(logs);
 throw error;
}finally{
 server.kill('SIGTERM');
}
