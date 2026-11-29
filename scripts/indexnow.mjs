import {execFileSync} from 'node:child_process';
const origin='https://toolnexaai.com';
const key='b3f46e812d9c45a1a71f6c2e908db534';
const keyLocation=origin+'/'+key+'.txt';
const get=async(url)=>{const r=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'error'});if(!r.ok)throw Error(url+' returned '+r.status);return r.text()};
const ownership=await get(keyLocation);
if(ownership.trim()!==key)throw Error('Live IndexNow key does not match; deploy first.');
const xml=await get(origin+'/sitemap.xml');
const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]).filter(x=>x===origin||x.startsWith(origin+'/'));
if(!urls.length)throw Error('Production sitemap is empty or unavailable.');
const changed=process.env.INDEXNOW_PATHS?.trim();
let candidates;
if(changed){
 candidates=changed.split(/[\s,]+/).filter(Boolean).map(p=>new URL(p,origin).href);
}else{
 const base=process.env.INDEXNOW_BASE||'HEAD^';
 const files=execFileSync('git',['diff','--name-only',base,'HEAD'],{encoding:'utf8'}).trim().split('\n');
 const paths=new Set();
 for(const file of files){
  if(file==='app/page.tsx')paths.add('/');
  const page=file.match(/^app\/(.+)\/page\.tsx$/);
  if(page&&!page[1].includes('['))paths.add('/'+page[1]);
  if(file==='lib/tools.ts'||file==='lib/tool-seo-data.ts'||file==='app/tools/[slug]/page.tsx'){
   paths.add('/tools');for(const url of urls)if(url.startsWith(origin+'/tools/'))paths.add(new URL(url).pathname);
  }
  if(file.startsWith('app/blog/')||file==='lib/learning-guides.ts'){paths.add('/blog');for(const url of urls)if(url.startsWith(origin+'/blog/'))paths.add(new URL(url).pathname);}
 }
 candidates=[...paths].map(p=>p==='/'?origin:origin+p);
}
const allowed=new Set(urls.map(u=>u.replace(/\/$/,'')));
const urlList=[...new Set(candidates.map(u=>u.replace(/\/$/,'')))].filter(u=>allowed.has(u));
if(!urlList.length){console.log('No changed canonical public URLs to notify.');process.exit(0)}
const response=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(origin).host,key,keyLocation,urlList}),signal:AbortSignal.timeout(20000)});
console.log('IndexNow status:',response.status,'URLs:',urlList.join(', '));
if(![200,202].includes(response.status))throw Error('IndexNow rejected the request: '+response.status);
