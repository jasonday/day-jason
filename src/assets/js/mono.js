// "Black and white" button. The choice is kept in a first-party cookie for a year.
// An inline script in base.njk applies it before first paint; this handles the rest.
const root = document.documentElement;
const button = document.querySelector('.mono');
const theme = document.querySelector('meta[name=theme-color]');
const pageColor = theme.content;
const ground = document.querySelector('[data-ground]');
const ratios = [...document.querySelectorAll('[data-ratio]')].map(el => [el, el.textContent]);

const chosen = () => /(?:^|; )mono=1(?:;|$)/.test(document.cookie);

function apply(on) {
  root.toggleAttribute('data-mono', on);
  button.setAttribute('aria-pressed', String(on));
  theme.content = on ? '#ffffff' : pageColor;
  // Keep the palette in the footer truthful: in this mode every pairing is black on white.
  if (ground) ground.textContent = on ? 'black and white' : pageColor;
  for (const [el, own] of ratios) el.textContent = on ? '21.0:1' : own;
}

button.addEventListener('click', () => {
  const on = !root.hasAttribute('data-mono');
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `mono=${on ? 1 : ''}; Path=/; Max-Age=${on ? 31536000 : 0}; SameSite=Lax${secure}`;
  apply(on);
});
// Pages restored by the back button may predate the latest choice.
window.addEventListener('pageshow', () => apply(chosen()));
apply(chosen());
