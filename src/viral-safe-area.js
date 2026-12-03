import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

/** Render the actual ASS effects onto black and inspect every frame's pixel envelope.
 * The same ASS/font/size used in the completed video is checked, not text estimates.
 */
export async function checkCaptionFrames(assPath, width, height, duration, dir) {
  try { await fs.access(assPath); } catch { return false; }
  const escape = s => s.replace(/\\/g,'/').replace(/:/g,'\\:').replace(/'/g,"\\'");
  const filter = `ass='${escape(assPath)}',bbox=min_val=24,metadata=print:file='${escape(path.join(dir,'safe-frames.log'))}'`;
  await new Promise((resolve,reject) => {
    const child = spawn('ffmpeg',['-hide_banner','-loglevel','error','-f','lavfi','-i',`color=black:s=${width}x${height}:r=30:d=${duration}`,'-vf',filter,'-an','-f','null','-']);
    let stderr=''; child.stderr.on('data', d=>{stderr+=d.toString();});
    child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(new Error(stderr.slice(-2000))));
  });
  const log = await fs.readFile(path.join(dir,'safe-frames.log'),'utf8');
  return safeBoundsFromLog(log,width,height);
}

export function safeBoundsFromLog(log,width,height) {
  let checked = 0;
  for (const frame of log.split(/frame:/).slice(1)) {
    const values = Object.fromEntries([...frame.matchAll(/lavfi\.bbox\.(x1|x2|y1|y2|w|h)=(\d+)/g)].map(m=>[m[1],Number(m[2])]));
    if (!values.w || !values.h) continue;
    checked++;
    if (values.x1 < Math.ceil(width*.08) || values.x2 >= Math.floor(width*.92) || values.y1 < Math.ceil(height*.12) || values.y2 >= Math.floor(height*.78)) return false;
  }
  return checked > 0;
}