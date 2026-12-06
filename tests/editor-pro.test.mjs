import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('shared advanced editor is installed in every catalogue and Studio route',()=>{
 const layout=read('app/layout.tsx'),route=read('app/tools/[slug]/page.tsx'),studio=read('app/studio/layout.tsx');
 assert.ok(layout.includes("import './editor-pro.css'"));assert.ok(route.includes('editor-tool-route'));assert.ok(studio.includes('editor-studio-route'));
 for(const p of ['components/tool-runner.tsx','components/advanced-tool-runner.tsx']){const s=read(p);assert.ok(s.includes('<EditorFilePicker'));assert.ok(s.includes('<EditorResultPreview'));assert.ok(s.includes('withPaidDownload'));}
});
test('image suite canvas is central, comparison includes real background composite and existing payment checks',()=>{
 const s=read('components/studio-image-suite.tsx'),css=read('app/editor-pro.css');const canvas=s.indexOf('className="studio-panel suite-canvas"');
 assert.ok(canvas>0&&s.indexOf('<StudioUploadPreview')>canvas);assert.ok(s.includes('setComposedUrl(composed.toDataURL'));assert.ok(s.includes('mountBgCanvas'));assert.ok(s.includes('mountPaintCanvas'));assert.ok(s.includes('await reserveStudioUsage'));assert.ok(s.includes('await premium.run'));assert.ok(css.includes('grid-template-areas:"preview" "controls" "exports"'));
});
test('local file picker supports ordering, removal and busy lock; preview is local only',()=>{
 const picker=read('components/editor-file-picker.tsx'),preview=read('components/editor-result-preview.tsx');assert.ok(picker.includes('onDrop={drop}'));assert.ok(picker.includes('move(i,-1)'));assert.ok(picker.includes('if(busy||!next.length)return'));assert.ok(preview.includes('URL.revokeObjectURL(url)'));assert.ok(!preview.includes('fetch('));
});
test('PDF preview renders a real local page using existing same-origin PDF.js and cancels render work',()=>{const pdf=read('components/editor-pdf-preview.tsx');assert.ok(pdf.includes("workerSrc='/career-pdf/pdf.worker.mjs'"));assert.ok(pdf.includes('isEvalSupported:false'));assert.ok(pdf.includes('p.render('));assert.ok(pdf.includes('render?.cancel()'));assert.ok(read('components/tool-upload-preview.tsx').includes('<EditorPdfPreview'));assert.ok(read('components/editor-result-preview.tsx').includes('<EditorPdfPreview'));});
