import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { inlineSvgs, prepareSvg } from './inline-svg.js';

const root = mkdtempSync(path.join(tmpdir(), 'svg-'));
mkdirSync(path.join(root, 'assets'));
writeFileSync(path.join(root, 'assets/ink.svg'), '<?xml version="1.0"?><svg width="20" height="10"><path fill="currentColor"/></svg>');
writeFileSync(path.join(root, 'assets/logo.svg'), '<svg viewBox="0 0 1 1"><path fill="#f00"/></svg>');
test.after(() => rmSync(root, { recursive: true }));

test('SVGs using currentColor are inlined and named by their alt text', () => {
  const out = inlineSvgs('<p><img src="/assets/ink.svg" alt="A palm"></p>', { root });
  assert.match(out, /^<p><svg id="art-ink-1" class="art" role="img" aria-label="A palm"/);
  assert.match(out, /viewBox="0 0 20 10"/);
  assert.doesNotMatch(out, /<img|<\?xml/);
});

test('decorative artwork is hidden from screen readers', () => {
  assert.match(inlineSvgs('<img src="/assets/ink.svg" alt="">', { root }), /aria-hidden="true"/);
});

test('other images are left alone', () => {
  for (const tag of ['<img src="/assets/logo.svg" alt="Logo">', '<img src="/assets/a.png" alt="">', '<img src="https://x.com/a.svg" alt="">', '<img src="/assets/../../secret.svg" alt="">'])
    assert.equal(inlineSvgs(tag, { root }), tag);
});

test('ids, references and styles stay inside their own drawing', () => {
  const out = prepareSvg('<svg viewBox="0 0 1 1"><style>.cls-1{fill:currentColor}</style><clipPath id="a"/><g clip-path="url(#a)"><use href="#b"/></g></svg>', 'x', 'art-1');
  assert.match(out, /<style>#art-1\{\.cls-1\{fill:currentColor\}\}<\/style>/);
  assert.match(out, /id="art-1-a"/);
  assert.match(out, /url\(#art-1-a\)/);
  assert.match(out, /href="#art-1-b"/);
});
