import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const compile=(code)=>ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const zip='data:text/javascript;base64,'+Buffer.from(compile(read('lib/studio-batch-zip.ts'))).toString('base64');
const source=compile(read('lib/voice-export.ts')).replace("'./studio-batch-zip'",JSON.stringify(zip)).replace('"./studio-batch-zip"',JSON.stringify(zip));
const {validateCues,srt,voiceDocx}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('SRT validates timing and produces standard timestamps',()=>{
 assert.deepEqual(validateCues([{start:2,end:1,text:'bad'}],90),[]);
 assert.deepEqual(validateCues([{start:0,end:91,text:'bad'}],90),[]);
 assert.match(srt(validateCues([{start:0,end:2.5,text:'Hello'}],90)),/00:00:00,000 --> 00:00:02,500/);
});
test('DOCX has real office ZIP entries and escaped XML',async()=>{
 const blob=await voiceDocx('Hello & <world>');
 const bytes=Buffer.from(await blob.arrayBuffer());
 assert.equal(bytes.readUInt32LE(0),0x04034b50);
 for(const item of ['[Content_Types].xml','_rels/.rels','word/document.xml','Hello &amp; &lt;world&gt;'])assert.ok(bytes.includes(Buffer.from(item)),item);
});
test('Advanced voice preserves server quotas, checks paid exports and links guides',()=>{
 const ui=read('components/voice-studio.tsx'),api=read('app/api/ai/voice/export/route.ts');
 assert.match(ui,/offset\+=90\*16000/);
 assert.match(ui,/premium\?300:90/);
 assert.match(api,/if\(!member.premium\)/);
 assert.match(read('app/sitemap.ts'),/voiceGuides.map/);
 assert.match(read('app/studio/ai-voice/page.tsx'),/voiceGuides.map/);
});
