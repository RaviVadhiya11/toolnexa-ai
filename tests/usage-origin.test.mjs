import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('Usage API rejects foreign and malformed origins without parsing them',()=>{
 const src=readFileSync(new URL('../app/api/usage/route.ts',import.meta.url),'utf8');
 assert.match(src,/request\.headers\.get\('origin'\)!==request\.nextUrl\.origin/);
 assert.doesNotMatch(src,/new URL\(origin\)/);
 assert.match(src,/status:403/);
});
