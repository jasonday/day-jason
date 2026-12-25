/**
 * Lets SVG artwork take on the page color. An SVG loaded through <img> is sealed off from
 * the page, so any local SVG that uses `currentColor` is placed in the HTML instead.
 * SVGs without `currentColor` are left as ordinary images, colors untouched.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find(v => v !== undefined);
const drop = (tag, names) => names.reduce((t, n) => t.replace(new RegExp(`\\s${n}\\s*=\\s*(?:"[^"]*"|'[^']*')`, 'gi'), ''), tag);

export function prepareSvg(source, alt, id) {
  let svg = source
    .replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->|<script[\s\S]*?<\/script>/gi, '')
    // role="img" with a label names the artwork; a leftover <title> would add a tooltip.
    .replace(/<title[\s\S]*?<\/title>/i, '')
    .trim();
  // Two drawings on one page can share ids and class names, so keep each to itself.
  svg = svg
    .replace(/(\s)id=(["'])([^"']+)\2/g, `$1id=$2${id}-$3$2`)
    .replace(/url\((["']?)#([^)"']+)\1\)/g, `url(#${id}-$2)`)
    .replace(/((?:xlink:)?href=["'])#/g, `$1#${id}-`)
    .replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi, (_, a, css) => `<style${a}>#${id}{${css.replace(/<!\[CDATA\[|\]\]>/g, '')}}</style>`);
  return svg.replace(/<svg\b[^>]*>/i, open => {
    const [w, h] = [attr(open, 'width'), attr(open, 'height')].map(parseFloat);
    const box = !attr(open, 'viewBox') && w && h ? ` viewBox="0 0 ${w} ${h}"` : '';
    const name = alt ? ` role="img" aria-label="${alt.replace(/"/g, '&quot;')}"` : ' aria-hidden="true"';
    return drop(open, ['id', 'role', 'aria-label', 'aria-labelledby', 'aria-hidden', 'focusable', 'class'])
      .replace(/^<svg/i, `<svg id="${id}" class="art"${name} focusable="false"${box}`);
  });
}

/** `prefix` keeps ids unique when a page inlines artwork in several places. */
export function inlineSvgs(html, { root = 'src', prefix = 'art' } = {}) {
  let n = 0;
  return String(html).replace(/<img\b[^>]*>/gi, tag => {
    const src = decodeURI(attr(tag, 'src') || '').split(/[?#]/)[0];
    if (!/^\/assets\/.+\.svg$/i.test(src)) return tag;
    const base = path.resolve(root, 'assets');
    const file = path.resolve(root, `.${src}`);
    if (!file.startsWith(base + path.sep)) return tag;
    const source = readFileSync(file, 'utf8');
    if (!/currentcolor/i.test(source)) return tag;
    const slug = path.basename(src, path.extname(src)).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return prepareSvg(source, attr(tag, 'alt') || '', `${prefix}-${slug}-${++n}`);
  });
}
