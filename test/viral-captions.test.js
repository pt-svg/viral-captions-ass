import test from 'node:test';
import assert from 'node:assert/strict';
import { fitText, buildViralAss } from '../src/viral-captions.js';
const measure = (s,size) => s.length * size * .6;
test('safe text includes 118% pop and effect padding within 84% width', () => {
  const fit = fitText('MEHR ERFOLG',146,1080*.84,1920*.2,measure);
  assert.ok(fit.lines.length <= 2);
  assert.ok(fit.lines.every(l=>measure(l,fit.size)*1.18+36<=907.2));
  assert.ok(fit.size>=146*.6);
});
test('impossible text is not silently clipped', () => assert.throws(()=>fitText('W'.repeat(200),146,907,300,measure),/60 percent/));
test('new presets fit inside eight-percent side margins', () => {
  for (const caption_preset of ['pulse','mix','stack','glow','bar','news','punch']) {
    const ass=buildViralAss([{word:'Business',start:3,end:4},{word:'aufbauen',start:4,end:5}],{},1080,1920,{caption_style:{caption_preset},brand:{}},measure);
    assert.ok(ass.includes('87,87,0,1'));
    assert.ok(!ass.includes('undefined'));
  }
});