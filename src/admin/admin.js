// Adds the "Page color" field to Sveltia CMS: pick one color, see the palette it makes.
// Uses the same lib/palette.js as the site build, so what you see here is what is published.
import { palette, report, normalizeHex, cssVars } from '../assets/js/palette.js';

const { CMS, html } = window;
const { useState, useEffect } = CMS.React;

const starters = [
  ['Ochre', '#d69a2d'], ['Vermilion', '#ff7a4d'], ['Pink', '#ff7ba5'], ['Yellow', '#ffdc55'],
  ['Green', '#4cc38a'], ['Sky', '#7fd6e8'], ['Violet', '#a99bff'], ['Stone', '#d9d2c5']
];
const box = { font: 'inherit', minHeight: '40px', padding: '4px 10px', border: '1px solid #767676', borderRadius: '4px', background: '#fff', color: '#111' };

function Specimen({ hex }) {
  return html`<ul aria-label="Contrast in this palette" style=${{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}>
    ${report(palette(hex)).map(p => html`<li key=${p.name} style=${{ background: p.bgHex, color: p.name === 'Lines' ? palette(hex).ink : p.fgHex, padding: '12px', borderBottom: p.name === 'Lines' ? `6px solid ${p.fgHex}` : 0 }}>
      ${p.name}<br /><strong style=${{ fontSize: '20px' }}>${p.ratio}</strong>
    </li>`)}
  </ul>`;
}

function PageColor({ value, onChange, forID }) {
  const [typed, setTyped] = useState(value || '');
  useEffect(() => setTyped(value || ''), [value]);
  const valid = normalizeHex(typed);
  const type = text => {
    setTyped(text);
    if (!text.trim()) onChange('');
    else if (normalizeHex(text)) onChange(normalizeHex(text));
  };
  const invalid = typed && !valid;
  return html`<div style=${{ display: 'grid', gap: '12px' }}>
    <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
      <input type="color" aria-label="Pick a page color" value=${valid || '#d69a2d'} onChange=${e => type(e.target.value)} style=${{ ...box, width: '72px', padding: '3px' }} />
      <input id=${forID} type="text" spellCheck="false" value=${typed} placeholder="#d69a2d" aria-invalid=${invalid ? 'true' : undefined} aria-describedby=${`${forID}-note`} onChange=${e => type(e.target.value)} style=${{ ...box, width: '120px' }} />
      ${typed && html`<button type="button" onClick=${() => type('')} style=${box}>Clear</button>`}
    </div>
    <div role="group" aria-label="Starting colors" style=${{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
      ${starters.map(([name, hex]) => html`<button key=${hex} type="button" aria-pressed=${valid === hex} onClick=${() => type(hex)} style=${{ ...box, background: hex, color: '#000', fontWeight: valid === hex ? 700 : 400, textDecoration: valid === hex ? 'underline' : 'none' }}>${name}</button>`)}
    </div>
    <p id=${`${forID}-note`} role="status" style=${{ margin: 0 }}>
      ${invalid ? 'That is not a hex color yet. Use six digits, like #d69a2d.' : valid ? 'Every pairing below meets WCAG 2.2 AA.' : 'Using the site color.'}
    </p>
    ${valid && html`<${Specimen} hex=${valid} />`}
  </div>`;
}

function PagePreview({ entry, widgetFor }) {
  const data = entry.get('data');
  const hex = normalizeHex(data.get('color')) || '#d69a2d';
  const [main, ...rest] = String(data.get('title') || '').split(': ');
  const vars = Object.fromEntries(cssVars(palette(hex)).split(';').map(v => v.split(/:(.*)/).slice(0, 2)));
  return html`<div className="page" style=${vars}>
    <h1>${main}</h1>${rest.length > 0 && html`<p className="sub">${rest.join(': ')}</p>`}
    <div>${widgetFor('body')}</div>
  </div>`;
}

CMS.registerFieldType('page-color', PageColor);
for (const name of ['blog', 'projects', 'pages']) CMS.registerPreviewTemplate(name, PagePreview);
CMS.registerPreviewStyle(`
  body { margin: 0; }
  .page { min-height: 100vh; padding: 2rem; background: var(--ground); color: var(--ink); font: 1.125rem/1.6 "Helvetica Neue", Arial, sans-serif; }
  .page h1 { font-size: 3.5rem; line-height: .95; letter-spacing: -.04em; margin: 0; }
  .page .sub { font-size: 1.5rem; font-weight: 700; line-height: 1.2; }
  .page h2 { font-size: 2.25rem; line-height: 1; letter-spacing: -.03em; margin-top: 2em; }
  .page a { color: inherit; }
  .page blockquote { margin-inline: 0; padding: 1rem 1.25rem; background: var(--surface); color: var(--surface-ink); }
  .page img { max-width: 100%; height: auto; background: #fff; }
`, { raw: true });

// ?demo loads an empty in-browser repository, for trying the editor without signing in.
const demo = new URLSearchParams(location.search).has('demo');
CMS.init(demo ? { config: { backend: { name: 'test-repo' } } } : undefined);
