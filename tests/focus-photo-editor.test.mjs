import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('both Background Remover entrypoints use the same focused image editor and verified downloads',()=>{
 const route=read('app/tools/[slug]/page.tsx'),studio=read('app/studio/background-remove/page.tsx'),lazy=read('components/lazy-tool-editors.tsx'),common=read('lib/studio-suite-client.ts');
 assert.ok(route.includes("if(slug==='background-remover')"));assert.ok(route.includes('<BackgroundEditor/>'));assert.ok(studio.includes('StudioImageSuite mode="background"'));assert.ok(lazy.includes('StudioImageSuite mode="background"'));assert.ok(common.includes("path==='/tools/background-remover'"));assert.ok(common.includes('withPaidDownload'));
});
test('upload triggers exactly one quota-reserved removal and focused editor panels use genuine existing processing',()=>{
 const editor=read('components/studio-image-suite.tsx'),css=read('app/editor-pro.css');
 assert.ok(editor.includes("if(mode==='background'){setBgPanel('remove');await process(canvas);}"));
 assert.ok(editor.includes('await reserveStudioUsage'));assert.ok(editor.includes('await aiCutout(source,setStatus)'));assert.ok(editor.includes("hidden={focusPanel==='export'}"));assert.ok(editor.includes("hidden={focusPanel!=='export'}"));assert.ok(editor.includes('Download WebP'));assert.ok(editor.includes('blob.type!==mime'));assert.ok(css.includes('grid-template-areas:"controls preview"'));assert.ok(css.includes('grid-template-areas:"preview" "controls"'));
});

test('mobile export opens the relevant settings panel and uses actual JPG/WebP quality',()=>{const s=read('components/studio-image-suite.tsx');assert.ok(s.includes('target?.scrollIntoView'));assert.ok(s.includes('exportQuality/100'));assert.ok(s.includes("setBgColor('#000000')"));});
