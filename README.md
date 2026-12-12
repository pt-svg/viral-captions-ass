# viral-captions-ass

Animated short-form captions as ASS subtitles, built for 9:16 videos. No dependencies, plain Node.js.

- Word-by-word captions with an active-word pop animation and brand colours
- Presets: `punch`, `pulse`, `mix`, `stack`, `glow`, `bar`, `news`, `hormozi`
- Hook text at the start and call-to-action text at the end
- Safe-area fitting: text is measured and scaled (down to 60 percent) so it never leaves the visible area, or the build fails instead of clipping
- Frame check: renders the real ASS file with ffmpeg on black and verifies every frame stays inside the safe area

## Usage

```js
import { buildViralAss } from './src/viral-captions.js';

const words = [{ word: 'Build', start: 3, end: 4 }, { word: 'faster', start: 4, end: 5 }];
const measure = (text, size) => text.length * size * 0.6; // replace with real font metrics
const ass = buildViralAss(words, {}, 1080, 1920, { caption_style: { caption_preset: 'punch' }, brand: {} }, measure);
```

Burn it in with ffmpeg: `ffmpeg -i in.mp4 -vf "ass=captions.ass" out.mp4`

To verify the result frame by frame, use `checkCaptionFrames` from `src/viral-safe-area.js` (needs `ffmpeg` on the PATH).

## Job options

| Field | Meaning |
|---|---|
| `caption_style.caption_preset` | Style preset, default `punch` |
| `caption_style.caption_highlight_color` | Hex colour of the active word |
| `caption_style.hook_start` | `{ text, seconds }` hook shown at the start |
| `caption_style.cta_end` | `{ text }` call to action in the last two seconds |
| `brand.primary_color`, `brand.secondary_color`, `brand.font_family` | Brand styling |

## Tests

```
npm test
```

## Agent skill

This repository ships an agent skill in `skills/viral-captions-ass`. Install it with:

```
npx skills add pt-svg/viral-captions-ass
```

## License

MIT

## Used in production

This engine runs in the video pipeline behind [Twinnar](https://twinnar.com) (interactive avatar presentations, made in Germany for Europe). Issues and pull requests are welcome.
