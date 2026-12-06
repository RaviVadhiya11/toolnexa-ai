import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Prism Bento is the site-wide default with optional saved dark mode',()=>{
 const layout=read('app/layout.tsx'),shell=read('components/shell.tsx'),css=read('app/prism-bento.css');
 assert.ok(layout.includes("import './prism-bento.css'"));
 assert.ok(layout.includes('className="light prism-bento"'));
 assert.ok(shell.includes("saved==='dark'"));
 assert.ok(shell.includes('toolnexa-cloud-theme'));
 for(const selector of ['.hub-intro','.flagship-top','.premium-mobile-nav','.studio-panel','.tier-card','.editorial-footer','.secure-checkout-dialog','.studio-paywall-dialog','.bn-studio','.voice-page','.youtube-thumb-studio']) assert.ok(css.includes(selector),selector);
 assert.ok(css.includes('@media(max-width:700px)'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.ok(read('components/utility-hub.tsx').includes('All your tools.'));
});
test('Theme 06 has a laptop illustration, eight linked bento cards, responsive layout and real studio banner',()=>{
 const hub=read('components/utility-hub.tsx'),css=read('app/prism-bento.css'),home=read('app/page.tsx');
 for(const label of ['AI Tools','Image Tools','PDF Tools','Invoice Maker','Background Remover','Image Upscale','Resume Builder','YouTube Thumbnail Downloader'])assert.ok(hub.includes(label),label);
 assert.ok(hub.includes('PrismArtwork'));
 assert.ok(hub.includes('prism-feature-grid'));
 assert.ok(hub.includes('onSubmit={event=>'));
 assert.ok(css.includes('repeat(4,minmax(0,1fr))'));
 assert.ok(css.includes('@media(max-width:700px)'));
 assert.ok(home.includes('prism-creator-banner'));
 assert.ok(home.includes('publicPremiumPrices.monthly'));
 assert.doesNotMatch(hub,/1M\+|10M\+|4\.9\/5|unlimited access/i);
});
