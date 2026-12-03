// Buduje strona/index.html z plików src/ (treść widoczna w HTML dla Google). Użycie: node build.mjs
import { readFileSync as r, writeFileSync as w } from 'node:fs';
import vm from 'node:vm';
const here = new URL('./', import.meta.url), out = new URL('../strona/', here);
const f = n => r(new URL('src/' + n, here), 'utf8');
const data = f('data.js'), render = f('render.js'), site = f('site.js'), cms = f('cms.js');
const ctx = { Intl, Date, URL };
vm.createContext(ctx);
vm.runInContext(data + render + `;var S=DEFAULTS;this.R={S,main:renderMain(S),nav:renderNav(S),footer:renderFooter(S),policy:renderPolicy(S),float:renderFloat(S),ld:jsonLd(S),badge:badge(S),tel:telH(S.contact),esc}`, ctx);
const R = ctx.R, S = R.S, e = R.esc, base = S.seo.domain.replace(/\/$/, '') + '/';
const ranges = { latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212', 'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F,U+2020,U+20A0-20AB,U+2C60-2C7F,U+A720-A7FF' };
const fonts = Object.entries(ranges).flatMap(([s, u]) => [['Barlow', 'barlow', 400], ['Barlow', 'barlow', 600], ['Barlow Condensed', 'barlow-condensed', 700]].map(([fam, file, wt]) => `@font-face{font-family:'${fam}';font-weight:${wt};font-display:swap;src:url(assets/fonts/${file}-${s}-${wt}-normal.woff2) format('woff2');unicode-range:${u}}`)).join('\n');
const preload = ['barlow-latin-400', 'barlow-latin-ext-400', 'barlow-condensed-latin-700', 'barlow-condensed-latin-ext-700'].map(n => `<link rel="preload" href="assets/fonts/${n}-normal.woff2" as="font" type="font/woff2" crossorigin>`).join('\n');
const css = f('style.css').replace('@@FONTS@@', fonts);
const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(S.seo.title)}</title>
<meta name="description" content="${e(S.seo.desc)}">
<meta name="robots" content="${S.preview ? 'noindex' : 'index,follow'}">
<link rel="preconnect" href="https://images.pexels.com">
<link rel="canonical" href="${base}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pl_PL">
<meta property="og:site_name" content="${e(S.company.name)}">
<meta property="og:title" content="${e(S.seo.title)}">
<meta property="og:description" content="${e(S.seo.desc)}">
<meta property="og:url" content="${base}">
<meta property="og:image" content="${base}assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#101820">
<!-- Google Search Console: odkomentuj i wklej kod weryfikacyjny
<meta name="google-site-verification" content="[KOD]"> -->
<!-- Google Analytics 4 / Google Ads: NIE wklejaj bez banera zgody z równie widocznym przyciskiem „Odrzuć”.
     Skrypt gtag.js (ID: G-XXXXXXX) uruchamiaj dopiero po zgodzie i uzupełnij politykę prywatności. -->
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
${preload}
<style id="css">${css}</style>
<style>${f('cms.css')}</style>
<script type="application/ld+json" id="ld">${R.ld}</script>
</head>
<body>
<a class="skip" href="#main">Przejdź do treści</a>
<header id="hdr">
<div id="topbar" hidden></div>
<div class="bar">
<a class="logo" href="#start"><img src="assets/logo-jur-met-ciemne-tlo.svg" alt="Jur-met Jakub Jurkowski – strona główna" width="150" height="58"></a>
<nav id="menu" aria-label="Menu główne"><ul>${R.nav}</ul></nav>
<div id="lang" role="group" aria-label="Język"></div>
<a id="hdrcall" href="${R.tel}" aria-label="Zadzwoń: ${e(S.contact.phone)}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2 4.6 1.2V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.6l1.2 4.600z"/></svg><span>${e(S.contact.phone)}</span></a>
<button id="burger" aria-expanded="false" aria-controls="menu">☰ Menu</button>
</div>
<div id="hdrstatus">${R.badge}</div>
<div class="progress" aria-hidden="true"></div>
</header>
<div id="sentinel" style="position:absolute;top:0;height:100vh;width:1px;pointer-events:none"></div>
<p id="preview"${S.preview ? '' : ' hidden'}>Wersja poglądowa: zdjęcia pochodzą z banku zdjęć, a część treści (promocje, aktualności i dopiski) to przykłady.</p>
<main id="main">${R.main}</main>
<footer id="footer">${R.footer}</footer>
<div id="float">${R.float}</div>
<button id="totop" aria-label="Do góry"><svg viewBox="0 0 36 36" width="48" height="48" aria-hidden="true"><circle cx="18" cy="18" r="15.915"/></svg><span aria-hidden="true">↑</span></button>
<button id="lock" aria-label="Logowanie do panelu administratora"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm2 0h6V7a3 3 0 0 0-6 0z"/></svg></button>
<dialog id="polityka" aria-labelledby="pol-h"><div class="dlg"><button class="x" data-close aria-label="Zamknij">×</button><h2 id="pol-h">Polityka prywatności</h2><div id="policy-body">${R.policy}</div></div></dialog>
<dialog id="popup"><div class="dlg"><button class="x" data-close aria-label="Zamknij">×</button><div id="popup-body"></div></div></dialog>
<noscript><style>#burger,#lock,#totop,.dots{display:none}#menu{display:block;position:static}</style></noscript>
<script>
${data}
${render}
${site}
${cms}
</script>
</body>
</html>
`;
w(new URL('index.html', out), html);
w(new URL('robots.txt', out), `User-agent: *\nAllow: /\nDisallow: /api/\nAllow: /api/zdjecia/\n\nSitemap: ${base}sitemap.xml\n`);
w(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}</loc></url></urlset>\n`);
w(new URL('site.webmanifest', out), JSON.stringify({ name: S.company.name, short_name: 'Jur-met', lang: 'pl', start_url: '/', display: 'browser', theme_color: '#101820', background_color: '#EEF1F4', icons: [{ src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));
w(new URL('_headers', out), `/*\n  Strict-Transport-Security: max-age=31536000\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: SAMEORIGIN\n  Referrer-Policy: strict-origin-when-cross-origin\n\n/assets/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
w(new URL('404.html', out), `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Nie znaleziono strony | Jur-met</title><link rel="icon" href="/assets/favicon.svg"><style>body{margin:0;min-height:100svh;display:grid;place-content:center;text-align:center;background:#101820;color:#fff;font:1.1rem system-ui,sans-serif;padding:1rem}a{display:inline-block;background:#4FB3E8;color:#101820;padding:.9rem 1.4rem;border-radius:4px;font-weight:700}img{max-width:100%}</style></head><body><main><img src="/assets/logo-jur-met-ciemne-tlo.svg" alt="Jur-met Jakub Jurkowski" width="300" height="116"><h1>Nie ma takiej strony (404)</h1><p><a href="/">Przejdź na stronę główną Jur-met</a></p></main></body></html>\n`);
console.log('index.html', Math.round(html.length / 1024) + ' kB');
