import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('only Premium is sold; old IDs remain recognized',()=>{const pay=read('lib/paypal.ts');assert.match(pay,/if\(tier!=='Premium'\)return/);assert.match(pay,/PAYPAL_PLAN_ID_PREMIUM_V2_YEARLY/);assert.match(pay,/subscriptionPrices\[tier\]/);assert.match(read('lib/subscription-pricing.ts'),/publicPremiumPrices:Record<BillingPeriod,string>=\{monthly:'5.99',yearly:'59.99'\}/);assert.match(read('app/api/paypal/start/route.ts'),/Number\(publicPremiumPrices/);});
