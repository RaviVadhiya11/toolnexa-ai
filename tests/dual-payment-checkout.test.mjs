import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('PayPal is the only hosted checkout and has one payment action',()=>{
 const ui=src('components/premium-pricing.tsx');
 const paypal=src('components/paypal-subscribe.tsx');
 const css=src('app/neon-glass-3d.css');
 assert.match(ui,/role="dialog" aria-modal="true"/);
 assert.match(ui,/id="subscription-checkout"/);
 assert.match(ui,/Only payment method/);
 assert.doesNotMatch(ui,/phonepe|paymentMethod|Select Payment Method/i);
 assert.match(ui,/aria-label="Single secure payment action"/);
 assert.equal((ui.match(/<PayPalSubscribe /g)||[]).length,1);
 assert.match(ui,/PayPal checkout is not available for this plan/);
 assert.ok(paypal.includes("fetch('/api/paypal/start'"));
 assert.match(css,/secure-checkout-provider/);
 assert.doesNotMatch(css,/secure-checkout-phonepe-icon/);
});
test('membership stays server verified and policy pages describe PayPal only',()=>{
 assert.match(src('lib/studio-membership.ts'),/paypalSubscription\(row\.subscription_id\)/);
 assert.match(src('app/api/pro/status/route.ts'),/paypalSubscription\(record\.subscription_id\)/);
 for(const path of ['app/billing/page.tsx','app/privacy/page.tsx'])
  assert.doesNotMatch(src(path),/phonepe/i);
});

test('checkout closes on Escape, traps tab focus, and restores page scrolling',()=>{
 const ui=src('components/premium-pricing.tsx');
 assert.match(ui,/document\.body\.style\.overflow='hidden'/);
 assert.match(ui,/event\.key==='Escape'/);
 assert.match(ui,/event\.key!=='Tab'/);
 assert.match(ui,/document\.body\.style\.overflow=priorOverflow/);
 assert.match(ui,/secure-checkout-close/);
 assert.match(ui,/onMouseDown=\{event=>\{if\(event\.target===event\.currentTarget\)setSelected\(null\)\}\}/);
});
