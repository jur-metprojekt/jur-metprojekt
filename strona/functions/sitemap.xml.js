import { kvGet } from './_lib.js';
export async function onRequestGet({ env, next }) {
  try {
    const d = env.TRESCI && await kvGet(env, 'tresci', 'json');
    if (!d) return next();
    const esc = s => String(s).replace(/[<>&"]/g, ''), base = esc(d.seo.domain).replace(/\/$/, '') + '/', l = d.languages.filter(x => x.on);
    const url = c => base + (c === 'pl' ? '' : '?lang=' + esc(c));
    const alt = l.length > 1 ? l.map(x => `<xhtml:link rel="alternate" hreflang="${esc(x.code)}" href="${url(x.code)}"/>`).join('') : '';
    return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${l.map(x => `<url><loc>${url(x.code)}</loc>${alt}</url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
  } catch { return next(); }
}
