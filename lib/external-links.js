/**
 * Marks links that leave the site: they open in a new tab, show an icon, and say so
 * to screen readers. Works on finished HTML, so it covers Markdown and hand-written links.
 * Give a link class="no-indicator" to leave it exactly as written.
 */
const ICON = '<svg class="external-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3H2v11h11v-4M9 2h5v5M14 2 7 9" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const NOTE = '<span class="vh"> (external link, opens in a new tab)</span>';

const attr = (attrs, name) => {
  const m = attrs.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3]) : '';
};
const without = (attrs, name) => attrs.replace(new RegExp(`\\s${name}\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s"'>]+)`, 'gi'), '');

export function isExternal(href, siteUrl) {
  if (!/^(https?:)?\/\//i.test(href)) return false;
  try {
    const bare = host => host.toLowerCase().replace(/^www\./, '');
    const host = bare(new URL(href, siteUrl).hostname);
    return host !== bare(new URL(siteUrl).hostname) && host !== 'localhost';
  } catch {
    return false;
  }
}

export function externalLinks(html, siteUrl) {
  return String(html).replace(/<a(\s[^>]*)>([\s\S]*?)<\/a>/gi, (whole, attrs, inner) => {
    if (!isExternal(attr(attrs, 'href'), siteUrl)) return whole;
    if (attr(attrs, 'class').split(/\s+/).includes('no-indicator')) return whole;
    const rel = [...new Set([...attr(attrs, 'rel').split(/\s+/).filter(Boolean), 'noopener'])].join(' ');
    const kept = without(without(attrs, 'target'), 'rel');
    // Hold the icon to the last word, so it never wraps onto a line by itself.
    const last = inner.match(/^([\s\S]*?)([^\s<>]{1,24})$/);
    const text = last ? `${last[1]}<span class="external-end">${last[2]}${ICON}</span>` : inner + ICON;
    return `<a${kept} target="_blank" rel="${rel}">${text}${NOTE}</a>`;
  });
}
