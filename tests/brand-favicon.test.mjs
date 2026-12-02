import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url));
test('Brand favicon contains square 32 and 96 pixel icons and crawlable PNG assets',()=>{
 const ico=read('app/favicon.ico');assert.equal(ico.readUInt16LE(2),1);assert.equal(ico.readUInt16LE(4),2);assert.equal(ico[6],32);assert.equal(ico[7],32);assert.equal(ico[22],96);assert.equal(ico[23],96);
 for(const [path,size] of [['app/icon.png',96],['app/apple-icon.png',180]]){const png=read(path);assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);}
 assert.match(read('app/layout.tsx').toString(),/logo:site\+'\/apple-icon\.png'/);
});
