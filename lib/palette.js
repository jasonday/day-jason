/**
 * One color in, a whole accessible page palette out.
 *
 * The chosen color is never altered: it becomes the page background ("ground").
 * Everything else is a darker or lighter shade of the same hue, and each text
 * shade is stepped toward black or white until it measurably passes contrast.
 *
 * Runs unchanged in Node (site build) and in the browser (CMS field).
 */

const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const toLinear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = c => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

export function normalizeHex(input) {
  const raw = String(input ?? '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(raw)) return '#' + [...raw].map(c => c + c).join('').toLowerCase();
  if (/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(raw)) return '#' + raw.slice(0, 6).toLowerCase();
  return null;
}

const hexToLinear = hex => [1, 3, 5].map(i => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));

function hexToOklch(hex) {
  const [r, g, b] = hexToLinear(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(A, B),
    h: Math.atan2(B, A)
  };
}

function oklchToLinear(L, C, h) {
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ];
}

/** Keep hue and lightness, give up chroma until the color fits in sRGB. */
function shade(L, C, h) {
  const fits = rgb => rgb.every(v => v >= -0.0005 && v <= 1.0005);
  let rgb = oklchToLinear(L, C, h);
  if (!fits(rgb)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (fits(oklchToLinear(L, mid, h))) lo = mid;
      else hi = mid;
    }
    rgb = oklchToLinear(L, lo, h);
  }
  return '#' + rgb.map(v => Math.round(toGamma(clamp(v)) * 255).toString(16).padStart(2, '0')).join('');
}

const luminance = hex => {
  const [r, g, b] = hexToLinear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2 contrast ratio between two hex colors. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** First shade of the hue, moving away from `bg`, that reaches `target`. */
function readable(bg, { c, h }, target, dark) {
  const start = hexToOklch(bg).l;
  for (let i = 0; i <= 200; i++) {
    const L = dark ? start * (1 - i / 200) : start + (1 - start) * (i / 200);
    const hex = shade(L, c, h);
    if (contrast(hex, bg) >= target) return hex;
  }
  return dark ? '#000000' : '#ffffff';
}

export function palette(input) {
  const ground = normalizeHex(input);
  if (!ground) throw new Error(`"${input}" is not a hex color. Use a value like #d69a2d.`);

  const seed = hexToOklch(ground);
  const tint = { c: Math.min(seed.c, 0.07), h: seed.h };
  const tone = { c: Math.min(seed.c, 0.11), h: seed.h };

  // Whichever of black or white reads better decides the direction of the text.
  // The better of the two is always at least 4.58:1, so AA is always reachable.
  const dark = contrast('#000000', ground) >= contrast('#ffffff', ground);
  const best = contrast(dark ? '#000000' : '#ffffff', ground);
  const inkHue = dark ? tone : tint;

  const ink = readable(ground, inkHue, Math.min(best, Math.max(7, best * 0.72)), dark);
  const inkSoft = readable(ground, inkHue, Math.min(best, Math.max(4.6, best * 0.5)), dark);
  const line = readable(ground, inkHue, 3.1, dark);

  // A pale sheet of the same hue. Near-white pages step down instead of up.
  const surface = shade(seed.l > 0.93 ? 0.89 : clamp(seed.l + 0.06, 0.925, 0.975), tint.c, seed.h);
  const surfaceInk = readable(surface, tone, 10, true);
  const surfaceSoft = readable(surface, tone, 5, true);

  const deep = shade(seed.l < 0.32 ? 0.14 : 0.25, tone.c, seed.h);
  const onDeep = readable(deep, tint, 11, false);

  return {
    ground, ink, 'ink-soft': inkSoft, line,
    surface, 'surface-ink': surfaceInk, 'surface-soft': surfaceSoft,
    deep, 'on-deep': onDeep,
    // Highlight behind words: always a pair, so the text on it is known to pass.
    mark: dark ? surface : deep,
    'mark-ink': dark ? ink : onDeep,
    // Where images are printed in the page's own color.
    plate: dark ? ground : surface,
    'ink-max': dark ? '#000000' : '#ffffff'
  };
}

/** Every pairing the stylesheets use, with the ratio it must reach. */
export const PAIRS = [
  { name: 'Text', fg: 'ink', bg: 'ground', min: 4.5 },
  { name: 'Quiet text', fg: 'ink-soft', bg: 'ground', min: 4.5 },
  { name: 'Lines', fg: 'line', bg: 'ground', min: 3 },
  { name: 'Text on light', fg: 'surface-ink', bg: 'surface', min: 7 },
  { name: 'Quiet text on light', fg: 'surface-soft', bg: 'surface', min: 4.5 },
  { name: 'Text on dark', fg: 'on-deep', bg: 'deep', min: 7 },
  { name: 'Highlighted text', fg: 'mark-ink', bg: 'mark', min: 4.5 }
];

/** Round down, so a displayed ratio never overstates the real one. */
export const ratioLabel = (a, b) => (Math.floor(contrast(a, b) * 10) / 10).toFixed(1) + ':1';

export const report = colors =>
  PAIRS.map(p => ({ ...p, fgHex: colors[p.fg], bgHex: colors[p.bg], ratio: ratioLabel(colors[p.fg], colors[p.bg]) }));

export const cssVars = colors => Object.entries(colors).map(([k, v]) => `--${k}:${v}`).join(';');
