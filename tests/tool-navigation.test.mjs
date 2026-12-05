import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const slugs=[...read('lib/tools.ts').matchAll(/\bslug:\s*["']([a-z0-9-]+)["']/g)].map(x=>x[1]);
const studioRoutes=[...read('app/studio/page.tsx').matchAll(/href:'(\/studio\/[a-z-]+)'/g)].map(x=>x[1]);
test('All 60 utility destinations and 14 advertised studio routes exist',()=>{
 assert.equal(slugs.length,60);
 assert.equal(new Set(slugs).size,60);
 assert.equal(studioRoutes.length,14);
 assert.equal(new Set(studioRoutes).size,14);
 assert.ok(existsSync(new URL('../app/tools/[slug]/page.tsx',import.meta.url)));
 const detail=read('app/tools/[slug]/page.tsx');
 assert.match(detail,/tools\.map\(t=>\(\{slug:t\.slug\}\)\)/);
 for(const path of studioRoutes)assert.ok(existsSync(new URL('../app'+path+'/page.tsx',import.meta.url)),path);
 const home=read('app/page.tsx');
 const advertised=[...home.matchAll(/href:'(\/studio\/[a-z-]+)'/g)].map(x=>x[1]);
 for(const path of advertised)assert.ok(studioRoutes.includes(path),path);
});
test('Tool directory cards are native links, even without client hydration',()=>{
 assert.match(read('components/utility-hub.tsx'),/<a href=\{tool\.href\}/);
 assert.match(read('components/tool-list.tsx'),/<a className="tool-card tool-catalogue-card"[^>]*href=\{'\/tools\/'\+t\.slug\}/);
 assert.match(read('app/studio/page.tsx'),/<a href=\{item\.href\}/);
 assert.match(read('app/page.tsx'),/studioItems\.map\(\(item,i\)=><a/);
});
test('Drawer closes for same-path query links, hash filters use native navigation and command results are unique',()=>{
 const shell=read('components/shell.tsx');
 assert.match(shell,/closest\('a\[href\]'\)\)setMenuOpen\(false\)/);
 assert.match(shell,/startsWith\('#'\)\?<a href=\{item\.href\}/);
 assert.match(read('components/utility-hub.tsx'),/addEventListener\('hashchange',sync\)/);
 assert.match(read('components/flagship-command-palette.tsx'),/if\(!unique\.has\(item\.href\)\)unique\.set\(item\.href,item\)/);
});
