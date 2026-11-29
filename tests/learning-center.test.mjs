import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const js=ts.transpileModule(read('lib/learning-guides.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {guides}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
test('Learning Center publishes twenty distinct guides with valid tool links',()=>{
 assert.equal(guides.length,20);
 assert.equal(new Set(guides.map(g=>g.id)).size,20);
 const tools=read('lib/tools.ts');
 for(const g of guides){
  assert.match(g.id,/^[a-z0-9-]+$/);
  assert.ok(g.steps.length>=3&&g.steps.every(s=>s.length>40));
  if(g.href.startsWith('/tools/'))assert.ok(new RegExp('slug:\\s*["\']'+g.href.slice(7)+'["\']').test(tools),g.href);
  else assert.ok(read('app'+g.href+'/page.tsx').length>0);
 }
});
test('Guides are canonical, discoverable and eligible for IndexNow',()=>{
 assert.ok(read('app/sitemap.ts').includes("guides.map(g=>'/blog/'+g.id)"));
 assert.ok(read('app/blog/[slug]/page.tsx').includes('generateStaticParams'));
 assert.ok(read('scripts/indexnow.mjs').includes("lib/learning-guides.ts"));
});
