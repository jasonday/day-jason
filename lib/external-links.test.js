import test from 'node:test';
import assert from 'node:assert/strict';
import { externalLinks, isExternal } from './external-links.js';

const site = 'https://jasonbyday.com';
const run = html => externalLinks(html, site);

test('knows which links leave the site', () => {
  for (const href of ['https://webaim.org/', 'http://example.com', '//example.com/x', 'https://notjasonbyday.com', 'https://example.com/?u=jasonbyday.com']) assert.ok(isExternal(href, site), href);
  for (const href of ['/blog/', '#top', 'mailto:a@b.co', 'https://jasonbyday.com/blog/', 'https://www.jasonbyday.com', 'http://localhost:8080/', '']) assert.ok(!isExternal(href, site), href);
});

test('external links get a new tab, an icon and a spoken note', () => {
  const out = run('<p><a href="https://webaim.org/">the WebAIM report</a></p>');
  assert.match(out, /target="_blank" rel="noopener"/);
  assert.match(out, /the WebAIM <span class="external-end">report<svg/);
  assert.match(out, /aria-hidden="true"/);
  assert.match(out, /\(external link, opens in a new tab\)<\/span><\/a><\/p>$/);
});

test('internal links and opted-out links are untouched', () => {
  for (const html of ['<a href="/blog/">Blog</a>', '<a href="mailto:a@b.co">Mail</a>', '<a class="no-indicator" href="https://x.com">X</a>', '<abbr title="x">y</abbr>']) assert.equal(run(html), html);
});

test('keeps existing attributes without doubling target or rel', () => {
  const out = run('<a href="https://x.com" rel="nofollow noopener" target="_self" title="Hi"><em>All</em></a>');
  assert.equal(out.match(/target=/g).length, 1);
  assert.match(out, /title="Hi" target="_blank" rel="nofollow noopener"/);
  assert.match(out, /<em>All<\/em><svg/);
});
