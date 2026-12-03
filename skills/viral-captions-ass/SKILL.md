---
name: viral-captions-ass
description: Generate animated word-by-word captions as ASS subtitles for 9:16 short-form videos (TikTok, Reels, Shorts) with presets, hook and call-to-action text, safe-area fitting and ffmpeg frame verification. Use when asked to add viral or animated captions to a vertical video or to build captions that never leave the visible area.
---

# viral-captions-ass

Zero-dependency Node.js (20 or newer) library that turns word timings into an `.ass` subtitle file.

## Steps

1. Get word timings as `[{ word, start, end }]` in seconds (from a transcription).
2. Build the file:

```js
import { buildViralAss } from './src/viral-captions.js';
const ass = buildViralAss(words, {}, 1080, 1920, { caption_style: { caption_preset: 'punch' }, brand: {} }, measure);
```

`measure(text, size)` must return the text width in pixels. Use real font metrics. The README example uses a rough estimate only.

3. Burn it in: `ffmpeg -i in.mp4 -vf "ass=captions.ass" out.mp4`
4. Verify frame by frame with `checkCaptionFrames` from `src/viral-safe-area.js` (needs `ffmpeg` on the PATH).

## Options

- Presets in `caption_style.caption_preset`: `punch` (default), `pulse`, `mix`, `stack`, `glow`, `bar`, `news`, `hormozi`
- `caption_style.caption_highlight_color`: hex colour of the active word
- `caption_style.hook_start`: `{ text, seconds }` shown at the start
- `caption_style.cta_end`: `{ text }` shown in the last two seconds
- `brand.primary_color`, `brand.secondary_color`, `brand.font_family`: brand styling

## Rules

- Text is scaled down to at most 60 percent to fit the safe area. If it still does not fit, the build fails on purpose instead of clipping. Shorten the text instead of bypassing this.
- Run `npm test` after any change.
