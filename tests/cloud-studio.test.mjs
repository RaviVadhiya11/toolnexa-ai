import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Cloud Studio is the site-wide default with optional saved dark mode',()=>{
 const layout=read('app/layout.tsx'),shell=read('components/shell.tsx'),css=read('app/cloud-studio.css');
 assert.ok(layout.includes("import './cloud-studio.css'"));
 assert.ok(layout.includes('className="light cloud-studio"'));
 assert.ok(shell.includes("saved==='dark'"));
 assert.ok(shell.includes('toolnexa-cloud-theme'));
 for(const selector of ['.hub-intro','.flagship-top','.premium-mobile-nav','.studio-panel','.tier-card','.editorial-footer','.secure-checkout-dialog','.studio-paywall-dialog','.bn-studio','.voice-page','.youtube-thumb-studio']) assert.ok(css.includes(selector),selector);
 assert.ok(css.includes('@media(max-width:700px)'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.ok(read('components/utility-hub.tsx').includes('All your tools.'));
});
