/** Safe layout is measured with the actual font, including the maximum pop/glow envelope. */
const clean = value => String(value ?? '').replace(/[\p{Extended_Pictographic}★☆✨]/gu, '').replace(/[{}\\]/g, '').trim();
const time = t => {
  const n = Math.max(0, Number(t) || 0);
  return `${Math.floor(n / 3600)}:${String(Math.floor(n / 60) % 60).padStart(2,'0')}:${(n % 60).toFixed(2).padStart(5,'0')}`;
};
const color = (hex, fallback = '&H00FFFFFF') => {
  const m = /^#([a-f\d]{6})$/i.exec(String(hex));
  return m ? `&H00${m[1].slice(4,6)}${m[1].slice(2,4)}${m[1].slice(0,2)}` : fallback;
};

export function fitText(text, targetSize, maxWidth, maxHeight, measure, pop = 1.18, padding = 18) {
  const tokens = clean(text).split(/\s+/).filter(Boolean);
  for (let size = targetSize; size >= targetSize * 0.6 - 0.01; size -= Math.max(1,targetSize * 0.025)) {
    const lines = [''];
    for (const word of tokens) {
      const next = [lines.at(-1),word].filter(Boolean).join(' ');
      if (measure(next,size) * pop + padding * 2 <= maxWidth) lines[lines.length-1] = next;
      else if (lines.at(-1)) lines.push(word);
      else lines[0] = word;
    }
    if (lines.length <= 2 && lines.every(l => measure(l,size) * pop + padding * 2 <= maxWidth) && lines.length * size * 1.5 * pop + padding * 2 <= maxHeight) return { lines, size, maxScale: pop, padding };
  }
  // Never truncate a long word or sentence: fail rather than producing an unsafe video.
  throw new Error('Safe area: text does not fit into two lines even at 60 percent font size.');
}

export function buildViralAss(words, tpl, W, H, job, measure) {
  const cs = job.caption_style ?? {};
  const size = H * Number(tpl.caption_font_size ?? 7.6) / 100 * Number(cs.safe_font_scale ?? 1);
  const font = String(job.brand?.font_family || tpl.caption_font || 'DejaVu Sans').replace(/[,\n]/g,'');
  const accent = color(cs.caption_highlight_color ?? job.brand?.primary_color);
  const secondary = color(job.brand?.secondary_color, accent);
  const preset = cs.caption_preset ?? 'punch';
  const upper = ['pulse','mix','stack','glow','bar','news','hormozi','punch'].includes(preset);
  const width = W * .84, height = H * .66;
  const head = `[Script Info]\nScriptType: v4.00+\nPlayResX: ${W}\nPlayResY: ${H}\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Viral,${font},${size},&H00FFFFFF,${accent},&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,4,2,5,${Math.ceil(W*.08)},${Math.ceil(W*.08)},0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
  const events = [];
  const add = (text,start,end,y,target,activeWord='', effect='caption') => {
    if (!text || end <= start) return;
    const displayed = upper ? clean(text).toUpperCase() : clean(text);
    const padding = Math.max(6,H * .009);
    const fit = fitText(displayed,target,width,height * .52,measure,effect === 'hook' ? 1.12 : 1.18,padding);
    const half = fit.lines.length * fit.size * 1.5 * fit.maxScale / 2 + padding;
    const cy = Math.max(H*.12+half,Math.min(H*.78-half,y));
    const lines = fit.lines.map(line => line.split(' ').map(word => {
      const active = clean(word).toLowerCase() === clean(activeWord).toLowerCase();
      const key = active || /\d/.test(word);
      // Gradient per glyph uses only the brand's two accent colours; white remains the base.
      const glyphs = key && ['pulse','mix','glow','stack'].includes(preset)
        ? [...word].map((c,i) => `{\\c${i % 2 ? secondary : accent}}${c}`).join('')
        : `{\\c${key ? accent : '&H00FFFFFF'}}${word}`;
      return `${active ? '{\\fscx118\\fscy118\\t(0,160,\\fscx100\\fscy100)}' : ''}${glyphs}{\\c&H00FFFFFF\\fscx100\\fscy100}`;
    }).join(' ')).join('\\N');
    const glow = preset === 'glow' ? '\\blur2\\bord6' : '';
    const zoom = effect === 'hook' ? '\\fscx112\\fscy112\\t(0,350,\\fscx100\\fscy100)' : '';
    events.push(`Dialogue: 1,${time(start)},${time(end)},Viral,,0,0,0,,{\\an5\\pos(${Math.round(W/2)},${Math.round(cy)})\\fs${fit.size.toFixed(2)}\\fad(90,90)${glow}${zoom}}${lines}`);
  };
  const hookEnd = Math.min(3,Number(cs.hook_start?.seconds ?? 2.5));
  if (cs.hook_start?.text) add(cs.hook_start.text,0,hookEnd,H*.35,size*1.1,'','hook');
  const cta = cs.cta_end?.text;
  const end = Number(job.duration_seconds ?? words.at(-1)?.end ?? 0);
  for (let i = 0; i < words.length; i += 2) {
    const group = words.slice(i,i+2);
    if (group[0].start < hookEnd && cs.hook_start?.text) continue;
    group.forEach((w,j) => add(group.map(x=>x.word).join(' '),w.start,group[j+1]?.start ?? w.end,H*.68,size,w.word));
  }
  if (cta && end > 5) add(cta,end-2,end,H*.52,size*.65,'','cta');
  return head + events.join('\n') + '\n';
}