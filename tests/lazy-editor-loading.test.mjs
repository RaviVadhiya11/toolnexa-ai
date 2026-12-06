import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('tool editors are split at client boundaries without disabling server rendering',()=>{
 const route=read('app/tools/[slug]/page.tsx');
 const lazy=read('components/lazy-tool-editors.tsx');
 assert.match(route,/from '@\/components\/lazy-tool-editors'/);
 assert.match(lazy,/^'use client'/);
 assert.doesNotMatch(lazy,/ssr\s*:\s*false/);
 for(const [name,file] of [['CareerStudio','career-studio'],['BillMaker','bill-maker'],['ToolRunner','tool-runner'],['AdvancedToolRunner','advanced-tool-runner'],['YouTubeThumbnailDownloader','youtube-thumbnail-downloader']]){
  assert.ok(lazy.includes('export const '+name+"=dynamic(()=>import('./"+file+"').then(m=>m."+name+"),{loading:EditorLoading})"));
  assert.ok(!route.includes("from '@/components/"+file+"'"));
 }
 assert.match(lazy,/role="status"/);
});
test('not-found page describes the real catalog without misleading free-access claims',()=>{
 const page=read('app/not-found.tsx');
 assert.match(page,/60 utility tools and 14 Studio workspaces/);
 assert.doesNotMatch(page,/20 free tools/);
});
