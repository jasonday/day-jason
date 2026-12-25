import { HtmlBasePlugin } from '@11ty/eleventy';
import { eleventyImageTransformPlugin } from '@11ty/eleventy-img';
import { feedPlugin } from '@11ty/eleventy-plugin-rss';
import sharp from 'sharp';
import { createRequire } from 'node:module';
import { palette, cssVars, report } from './lib/palette.js';
import { externalLinks } from './lib/external-links.js';
import { inlineSvgs } from './lib/inline-svg.js';

const site = createRequire(import.meta.url)('./src/_data/site.json');
const slugify = s => s.toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

export default function (config) {
  config.addPreprocessor('drafts', '*', data => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === 'build') return false;
  });

  config.addPassthroughCopy({
    'src/assets': 'assets',
    'lib/palette.js': 'assets/js/palette.js',
    'src/admin': 'admin',
    'src/_headers': '_headers'
  });
  config.addWatchTarget('./lib/');
  config.ignores.add('src/admin/**');

  // Color: chosen hex in, CSS custom properties out.
  config.addFilter('paletteVars', hex => cssVars(palette(hex)));
  config.addFilter('paletteReport', hex => report(palette(hex)));

  // How much to brighten an image so its highlights reach white before it is printed
  // in the page color. Without this, mid-toned photos come out muddy.
  const levels = new Map();
  config.addAsyncFilter('exposure', async src => {
    if (!levels.has(src)) {
      const { data } = await sharp(`src${src}`).resize(200).flatten({ background: '#fff' }).grayscale().raw().toBuffer({ resolveWithObject: true });
      const sorted = Uint8Array.from(data).sort();
      const highlight = sorted[Math.floor(sorted.length * 0.9)] || 255;
      levels.set(src, Math.min(2.6, Math.max(1, 255 / highlight)).toFixed(2));
    }
    return levels.get(src);
  });

  // "Main title: the rest" is set as two lines of different size.
  config.addFilter('titleParts', title => {
    const [main, ...rest] = String(title).split(': ');
    return { main, sub: rest.join(': ') };
  });
  config.addFilter('readableDate', d => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }));
  config.addFilter('isoDate', d => new Date(d).toISOString().slice(0, 10));
  config.addFilter('minutes', html => Math.max(1, Math.round(String(html).replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220)));
  config.addFilter('inlineSvgs', (html, prefix) => inlineSvgs(html, { prefix }));
  config.addFilter('mainImage', (src, alt = '') => {
    const safe = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return inlineSvgs(`<img src="${safe(src)}" alt="${safe(alt)}" loading="eager">`, { prefix: 'main' });
  });
  config.addFilter('externalLinks', html => externalLinks(html, site.url));
  // Table of contents: h2s, each holding the h3s beneath it.
  config.addFilter('contents', html => {
    const top = [];
    for (const [, level, id, inner] of String(html).matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)) {
      const entry = { id, text: inner.replace(/<[^>]+>/g, ''), children: [] };
      if (level === '3' && top.length) top.at(-1).children.push(entry);
      else top.push(entry);
    }
    return top;
  });
  config.addFilter('newest', items => [...(items || [])].sort((a, b) => b.date - a.date || a.data.title.localeCompare(b.data.title)));
  config.addFilter('nextAfter', (items, url) => {
    const i = items.findIndex(p => p.url === url);
    return i < 0 || items.length < 2 ? null : items[(i + 1) % items.length];
  });
  config.addFilter('withTag', (items, tag) => items.filter(p => (p.data.tags || []).includes(tag)));
  config.addCollection('topics', api => [...new Set(api.getAll().flatMap(p => p.data.tags || []))].filter(t => !['posts', 'projects', 'pages'].includes(t)).sort());

  config.amendLibrary('md', md => {
    md.set({ typographer: true });
    // Section ids, so headings can be linked and listed.
    md.core.ruler.push('heading_ids', state => {
      const seen = new Map();
      state.tokens.forEach((t, i) => {
        if (t.type !== 'heading_open') return;
        const base = slugify(state.tokens[i + 1].children.filter(c => c.content).map(c => c.content).join('')) || 'section';
        const n = seen.get(base) || 0;
        seen.set(base, n + 1);
        t.attrSet('id', n ? `${base}-${n + 1}` : base);
      });
    });
    // Leave images hosted elsewhere alone, so builds never depend on another site.
    const image = md.renderer.rules.image;
    md.renderer.rules.image = (tokens, i, ...rest) => {
      if (/^https?:/.test(tokens[i].attrGet('src'))) tokens[i].attrSet('eleventy:ignore', '');
      return image(tokens, i, ...rest);
    };
  });

  config.addPlugin(HtmlBasePlugin);
  config.addPlugin(eleventyImageTransformPlugin, {
    formats: ['webp', 'auto'],
    widths: [640, 1280, 1920],
    svgShortCircuit: true,
    htmlOptions: { imgAttributes: { loading: 'lazy', decoding: 'async', sizes: '100vw' } }
  });

  for (const [type, outputPath] of [['atom', '/feed.xml'], ['json', '/feed.json']]) {
    config.addPlugin(feedPlugin, {
      type, outputPath,
      collection: { name: 'posts', limit: 0 },
      metadata: { language: 'en', title: site.name, subtitle: site.description, base: site.url, author: { name: site.author } }
    });
  }

  return {
    dir: { input: 'src', output: 'dist', includes: '_includes' },
    markdownTemplateEngine: false,
    htmlTemplateEngine: 'njk'
  };
}
