/* ===== 3. ZACHOWANIE STRONY ===== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let S = structuredClone(DEFAULTS);
const clone = o => JSON.parse(JSON.stringify(o));
function merge(def, got) {
  if (Array.isArray(def)) return Array.isArray(got) ? got : def;
  if (def && typeof def === 'object') {
    const out = { ...def };
    if (got && typeof got === 'object') for (const k in got) if (k !== '__proto__') out[k] = k in def ? merge(def[k], got[k]) : got[k];
    return out;
  }
  return typeof got === typeof def ? got : def;
}
function hydrate(saved) {
  const m = merge(clone(DEFAULTS), saved || {});
  for (const d of DEFAULTS.sections) if (!m.sections.some(s => s.id === d.id)) m.sections.push(clone(d));
  m.sections = m.sections.filter(s => BODY[s.id]);
  return m;
}
async function tfetch(url, opt = {}, ms = 9000) {
  const a = new AbortController(), id = setTimeout(() => a.abort(), ms);
  try { return await fetch(url, { ...opt, signal: a.signal }); } finally { clearTimeout(id); }
}
const idb = (mode, key, val) => new Promise((ok, no) => {
  const r = indexedDB.open('jurmet-cms', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onerror = () => no(r.error);
  r.onsuccess = () => { const tr = r.result.transaction('kv', mode), st = tr.objectStore('kv'), q = mode === 'readonly' ? st.get(key) : st.put(val, key); tr.oncomplete = () => { ok(q.result); r.result.close(); }; tr.onerror = () => no(tr.error); };
});
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let DEMO = location.protocol === 'file:', secIO, rvIO, slideI = 0, paused = false, barI = 0;

function paint() {
  const act = S.languages.filter(l => l.on).map(l => l.code);
  if (!act.includes(LANG)) LANG = 'pl';
  document.documentElement.lang = LANG;
  $('#main').innerHTML = renderMain(S);
  $('#menu ul').innerHTML = renderNav(S);
  $('#lang').innerHTML = renderLang(S);
  $('#footer').innerHTML = renderFooter(S);
  $('#policy-body').innerHTML = renderPolicy(S);
  $('#float').innerHTML = renderFloat(S);
  $('#hdrcall').href = telH(S.contact); $('#hdrcall span').textContent = S.contact.phone;
  $('#hdrstatus').innerHTML = badge(S);
  head_(); topbar(); enhance();
}
function head_() {
  document.title = S.seo.title;
  $('meta[name=robots]')?.setAttribute('content', S.preview ? 'noindex' : 'index,follow');
  $('#preview').hidden = !S.preview;
  const set = (q, v, a = 'content') => $(q)?.setAttribute(a, v), base = S.seo.domain.replace(/\/$/, '') + '/';
  set('meta[name=description]', S.seo.desc); set('meta[property="og:description"]', S.seo.desc); set('meta[property="og:title"]', S.seo.title);
  set('link[rel=canonical]', base, 'href'); set('meta[property="og:url"]', base); set('meta[property="og:image"]', base + 'assets/og-image.png');
  $('#ld').textContent = jsonLd(S);
  $$('link[hreflang]').forEach(e => e.remove());
  const l = S.languages.filter(x => x.on);
  if (l.length > 1) for (const x of l) document.head.insertAdjacentHTML('beforeend', `<link rel="alternate" hreflang="${esc(x.code)}" href="${esc(base + (x.code === 'pl' ? '' : '?lang=' + x.code))}">`);
}
const topItems = () => [...live(S.promocje).filter(p => p.bar).map(p => ({ t: p.title, h: '#promocje' })), ...live(S.aktualnosci).filter(p => p.bar).map(p => ({ t: p.title, h: '#aktualnosci' }))].filter(x => { const s = S.sections.find(s => '#' + s.id === x.h); return s.visible; });
function topbar() {
  const it = topItems(), el = $('#topbar'); el.hidden = !it.length; if (!it.length) return;
  barI %= it.length;
  el.innerHTML = `<a href="${it[barI].h}">${esc(it[barI].t)} <u>zobacz</u></a><span>${barI + 1}/${it.length}</span>`;
}
function ticks(r = document) {
  $$('[data-status]', r).forEach(e => { const o = openState(S); e.className = 'status ' + o.cls; e.lastElementChild.textContent = o.text; });
  $$('[data-count]', r).forEach(e => { const end = new Date(e.dataset.count + 'T23:59:59'), h = Math.max(0, Math.floor((end - Date.now()) / 36e5)); e.textContent = `Zostało ${Math.floor(h / 24)} dni ${h % 24} h`; });
}
function slide(i) {
  const s = $$('.slide'); if (!s.length) return; slideI = (i + s.length) % s.length;
  s.forEach((e, n) => e.classList.toggle('act', n === slideI)); $$('[data-dot]').forEach((e, n) => e.setAttribute('aria-current', n === slideI));
}
function ink() {
  const a = $('#menu a[aria-current=true]'), k = $('#menu .ink'); if (!k) return;
  k.style.opacity = a ? 1 : 0; if (a) k.style.transform = `translateX(${a.parentElement.offsetLeft}px) scaleX(${a.offsetWidth / 100})`;
}
function setActive(id) { $$('#menu a').forEach(a => a.setAttribute('aria-current', a.hash === '#' + id)); ink(); }
let hashLock = 0;
function enhance() {
  secIO?.disconnect(); rvIO?.disconnect();
  const line = () => `-${Math.round($('#hdr').offsetHeight + 60)}px 0px -${Math.max(0, innerHeight - $('#hdr').offsetHeight - 90)}px 0px`;
  secIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; setActive(e.target.id);
    if (Date.now() > hashLock && !$('dialog[open]') && !$('.cmsp-root')) history.replaceState(history.state, '', e.target.id === 'start' ? location.pathname + location.search : '#' + e.target.id);
  }), { rootMargin: line() });
  $$('main > section').forEach(s => secIO.observe(s));
  const anim = S.look.reveal && !reduced.matches;
  document.documentElement.classList.toggle('anim', anim);
  document.documentElement.classList.toggle('trans', S.look.transitions && !reduced.matches);
  if (anim) {
    rvIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { (e.target.rvt || [e.target]).forEach(x => x.classList.add('in')); rvIO.unobserve(e.target); } }), { threshold: .01 });
    $$('main *').forEach(e => delete e.rvt);
    $$('main .rv, main .rvi').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add('wait');
      const box = el.parentElement; if (el.classList.contains('rvi')) { (box.rvt ||= []).push(el); rvIO.observe(box); } else rvIO.observe(el);
    });
  }
  ticks(); ink();
}
function go(id, push) {
  const el = document.getElementById(id); if (!el) return;
  hashLock = Date.now() + 1200;
  if (push) history.pushState(null, '', '#' + id);
  el.scrollIntoView({ behavior: push && !reduced.matches ? 'smooth' : 'instant' }); setActive(id);
  if (push) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
}
function route() {
  const h = location.hash.slice(1), p = $('#polityka');
  if (h === 'polityka') { if (!p.open) p.showModal(); return; }
  if (p.open) p.close();
  if (h) go(h, false); else if (history.state !== 'init') scrollTo({ top: 0, behavior: 'instant' });
}
function modal(html, label) {
  const d = $('#popup'); d.setAttribute('aria-label', label); $('#popup-body').innerHTML = html; if (!d.open) d.showModal();
}
function lightbox(i) {
  const g = vis(S.galeria).filter((x, n) => { const c = $('.filters [aria-pressed=true]')?.dataset.cat; return !c || x.cat === c; });
  const show = n => { const k = (n + g.length) % g.length, x = g[k]; modal(`<div class="lb">${pic(x.img, x.caption, 'lb')}<p>${esc(x.caption)}</p><div class="btns center"><button class="btn ghost dark" data-n="-1" aria-label="Poprzednie zdjęcie">←</button><span>${k + 1}/${g.length}</span><button class="btn ghost dark" data-n="1" aria-label="Następne zdjęcie">→</button></div></div>`, 'Powiększone zdjęcie'); const d = $('#popup'); d.onclick = e => { const b = e.target.closest('[data-n]'); if (b) { show(k + +b.dataset.n); $(`[data-n="${b.dataset.n}"]`, d).focus(); } }; d.onkeydown = e => { if (e.key === 'ArrowRight') show(k + 1); if (e.key === 'ArrowLeft') show(k - 1); }; };
  const x = vis(S.galeria)[i]; show(Math.max(0, g.indexOf(x)));
}
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if (q('.cmsp-root')) return;
  if ((b = q('a[href^="#"]'))) {
    const id = b.hash.slice(1); closeMenu();
    if (id === 'polityka') { e.preventDefault(); history.pushState('pol', '', '#polityka'); route(); }
    else if (document.getElementById(id)) { e.preventDefault(); go(id, true); }
    return;
  }
  if (q('#burger')) { const o = $('#burger').getAttribute('aria-expanded') !== 'true'; $('#burger').setAttribute('aria-expanded', o); $('#menu').classList.toggle('open', o); return; }
  if ((b = q('[data-dot]'))) slide(+b.dataset.dot);
  if ((b = q('[data-pause]'))) { paused = !paused; b.textContent = paused ? '▶' : '❚❚'; b.setAttribute('aria-label', paused ? 'Wznów pokaz zdjęć' : 'Zatrzymaj pokaz zdjęć'); }
  if ((b = q('.filters button'))) { $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.gal li').forEach(li => li.hidden = !!b.dataset.cat && li.dataset.cat !== b.dataset.cat); if (!b.dataset.cat) $$('.gal li').forEach((li, i) => li.hidden = i > 5); const m = $('[data-galmore]'); if (m) m.hidden = !!b.dataset.cat; }
  if (q('[data-galmore]')) { $$('.gal li').forEach(li => li.hidden = false); q('[data-galmore]').hidden = true; }
  if ((b = q('[data-lb]'))) lightbox(+b.dataset.lb);
  if ((b = q('[data-news]'))) { const n = S.aktualnosci.find(x => x.id === b.dataset.news); $('#popup').onclick = $('#popup').onkeydown = null; modal(`<h2>${inl(t(S, `aktualnosci.${n.id}.title`, n.title))}</h2><p class="meta">${fdate(n.date)}</p><div class="rich">${rich(t(S, `aktualnosci.${n.id}.text`, n.text))}</div>`, 'Aktualność'); }
  if (q('[data-showall]')) { $$('[data-extra]').forEach(x => x.hidden = false); q('[data-showall]').remove(); }
  if (q('[data-loadmap]')) { const m = q('.map'); m.innerHTML = `<iframe title="Mapa dojazdu do Jur-met" loading="lazy" src="https://www.google.com/maps?q=${encodeURIComponent(m.dataset.map)}&output=embed"></iframe>`; }
  if ((b = q('[data-lang]'))) { LANG = b.dataset.lang; try { localStorage.setItem('jm-lang', LANG); } catch {} paint(); }
  if (q('[data-close]')) q('dialog').close();
  if (q('#totop')) { scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' }); history.pushState(null, '', location.pathname + location.search); }
  if (q('[data-admin]') || q('#lock')) openAdmin(q('[data-admin]') || $('#lock'));
});
function closeMenu() { $('#menu').classList.remove('open'); $('#burger').setAttribute('aria-expanded', false); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#menu.open')) { closeMenu(); $('#burger').focus(); } });
$('#polityka').addEventListener('close', () => { if (location.hash === '#polityka') history.replaceState(null, '', location.pathname + location.search); });
document.addEventListener('submit', async e => {
  const f = e.target.closest('#formularz'); if (!f) return; e.preventDefault();
  const msg = $('.formmsg', f); let bad;
  $$('[required]', f).forEach(i => { const v = i.value.trim(); const ok = v && (i.name !== 'kontakt' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || digits(v).length >= 9); i.setAttribute('aria-invalid', !ok); if (!ok) bad ||= i; });
  if (bad) { msg.textContent = 'Prosimy poprawnie uzupełnić zaznaczone pola.'; bad.focus(); return; }
  const btn = $('button', f); btn.disabled = true; msg.textContent = 'Wysyłanie…';
  try {
    const r = await tfetch('/api/kontakt', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF': '1' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    f.reset(); msg.textContent = 'Dziękujemy, wiadomość została wysłana.';
  } catch (x) { msg.textContent = (x.message && x.name === 'Error' ? x.message : 'Nie udało się wysłać wiadomości.') + ' Prosimy o telefon: ' + S.contact.phone; }
  btn.disabled = false;
});
setInterval(() => { if (!paused && S && !reduced.matches && !document.hidden) slide(slideI + 1); }, 6000);
setInterval(() => { if (!reduced.matches && !$('#topbar').matches(':hover,:focus-within')) { barI++; topbar(); } }, 5000);
setInterval(() => ticks(), 60000);
new ResizeObserver(() => { document.documentElement.style.setProperty('--hdr', $('#hdr').offsetHeight + 'px'); ink(); }).observe($('#hdr'));
new IntersectionObserver(([e]) => $('#totop').classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#sentinel'));
addEventListener('popstate', route); addEventListener('hashchange', route);
reduced.addEventListener('change', enhance);
(async function boot() {
  history.scrollRestoration = 'manual';
  const want = new URLSearchParams(location.search).get('lang');
  try { LANG = want || localStorage.getItem('jm-lang') || 'pl'; } catch {}
  hashLock = Date.now() + 4000;
  paint();
  const start = location.hash;
  if (start) route();
  let saved;
  if (!DEMO) {
    try { const r = await tfetch('/api/tresci', {}, 8000); if (r.ok && /json/.test(r.headers.get('content-type'))) saved = (await r.json()).data; else if (r.status === 404 || r.ok) DEMO = true; }
    catch { DEMO = !navigator.onLine ? false : DEMO; }
  }
  if (DEMO) try { saved = await idb('readonly', 'data'); } catch {}
  if (saved) { S = hydrate(saved); try { LANG = want || localStorage.getItem('jm-lang') || 'pl'; } catch {} paint(); }
  if (start && location.hash === start) route();
  hashLock = Date.now() + 600;
  document.documentElement.dataset.ready = '1';
})();
