import test from 'node:test';
import assert from 'node:assert/strict';
import { palette, PAIRS, contrast, normalizeHex } from './palette.js';

test('contrast matches the WCAG reference values', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.ok(Math.abs(contrast('#777777', '#ffffff') - 4.478) < 0.001);
});

test('every pairing passes for colors sampled across all of sRGB', () => {
  const steps = [];
  for (let v = 0; v <= 255; v += 15) steps.push(v.toString(16).padStart(2, '0'));
  let checked = 0;
  for (const r of steps) for (const g of steps) for (const b of steps) {
    const colors = palette(`#${r}${g}${b}`);
    assert.equal(colors.ground, `#${r}${g}${b}`, 'the chosen color is never changed');
    for (const { name, fg, bg, min } of PAIRS) {
      const ratio = contrast(colors[fg], colors[bg]);
      assert.ok(ratio >= min, `#${r}${g}${b} ${name}: ${ratio.toFixed(2)} is under ${min}`);
    }
    checked++;
  }
  assert.equal(checked, 5832);
});

test('accepts what people type, rejects what is not a color', () => {
  assert.equal(normalizeHex('F80'), '#ff8800');
  assert.equal(normalizeHex('#D69A2D'), '#d69a2d');
  assert.equal(normalizeHex('orange'), null);
  assert.throws(() => palette('orange'), /not a hex color/);
});
