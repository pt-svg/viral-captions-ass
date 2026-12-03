import test from 'node:test';
import assert from 'node:assert/strict';
import { safeBoundsFromLog } from '../src/viral-safe-area.js';
const frame=(x1,x2,y1,y2)=>`frame:0\nlavfi.bbox.x1=${x1}\nlavfi.bbox.x2=${x2}\nlavfi.bbox.y1=${y1}\nlavfi.bbox.y2=${y2}\nlavfi.bbox.w=100\nlavfi.bbox.h=100`;
test('actual frame bounds enforce 8/8/12/22 percent free area',()=>{
  assert.equal(safeBoundsFromLog(frame(87,992,231,1496),1080,1920),true);
  assert.equal(safeBoundsFromLog(frame(86,992,231,1496),1080,1920),false);
  assert.equal(safeBoundsFromLog(frame(87,993,231,1496),1080,1920),false);
  assert.equal(safeBoundsFromLog(frame(87,992,230,1496),1080,1920),false);
  assert.equal(safeBoundsFromLog(frame(87,992,231,1497),1080,1920),false);
});
test('missing post-render evidence never passes',()=>assert.equal(safeBoundsFromLog('',1080,1920),false));