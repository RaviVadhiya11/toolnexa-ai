import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Voice AI uses server-only auth, consent, bounded PCM and atomic quota',()=>{
 const api=read('app/api/ai/voice/route.ts');
 for(const token of ['VOICE_AI_ENABLED','auth.getUser()','body.consent!==true','reserve_social_ai_usage','90*16000*2','audio/wav','x-goog-api-key'])assert.ok(api.includes(token),token);
 assert.doesNotMatch(read('components/voice-studio.tsx'),/GEMINI_API_KEY|x-goog-api-key/);
});
test('Voice landing, links, export and privacy disclosure exist',()=>{
 for(const path of ['app/page.tsx','app/tools/page.tsx','app/studio/page.tsx','app/sitemap.ts','components/studio-premium-nav.tsx'])assert.ok(read(path).includes('/studio/ai-voice'),path);
 assert.match(read('components/voice-studio.tsx'),/MediaRecorder/);
 assert.match(read('components/voice-studio.tsx'),/Download TXT/);
 assert.match(read('app/privacy/page.tsx'),/short audio clip and translation language/);
});

test('Voice studio premium responsive controls keep raw file input visually hidden',()=>{
 const ui=read('components/voice-studio.tsx'),css=read('app/studio/ai-voice/voice.css');
 assert.match(ui,/fileInput\.current\?\.click\(\)/);
 assert.match(ui,/className="voice-file-input"/);
 assert.match(ui,/checked=\{consent\}/);
 assert.match(ui,/disabled=\{!audio\|\|!consent\|\|locked\}/);
 assert.match(css,/\.voice-file-input\{position:absolute!important;width:1px!important/);
 assert.match(css,/grid-template-columns:minmax\(0,1fr\)/);
 assert.match(css,/@media\(max-width:360px\)/);
 assert.match(css,/\.voice-studio-nav\{position:relative!important/);
 assert.match(read('app/studio/layout.tsx'),/ai-voice\/voice\.css/);
});
