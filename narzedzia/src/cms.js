/* ===== 4. PANEL ADMINISTRACYJNY ===== */
let logged = false, root, page = 'pulpit', filter = '', saveState = '';
const uid = () => 'x' + Math.random().toString(36).slice(2, 9);
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const set = (o, p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((a, x) => a[x], o)[l] = v; };
const F = (k, label, type = 'text', extra = {}) => ({ k, label, type, ...extra });
const L = (k, label, type = 'text', extra = {}) => F(k, label, type, { ml: true, ...extra });
const timed = [F('from', 'Pokazuj od', 'date'), F('to', 'Pokazuj do (puste = bez końca)', 'date'), F('paused', 'Wstrzymaj', 'check'), F('bar', 'Pokaż też na górnym pasku', 'check')];
const LISTS = {
  promocje: { name: 'Promocje', one: 'promocję', sec: 'promocje', timed: true, title: 'title', sum: x => `${x.from || '…'} – ${x.to || 'bez końca'} ${x.badge || ''}`, fields: [L('title', 'Tytuł', 'text', { req: true }), L('desc', 'Opis', 'area'), F('badge', 'Plakietka (np. −15%)'), F('img', 'Zdjęcie', 'img'), F('service', 'Powiązana usługa', 'select', { opts: () => [['', '— brak —'], ...S.uslugi.map(u => [u.id, u.name])] }), ...timed], blank: () => ({ title: '', desc: '', badge: '', img: '', service: '', from: today(), to: addDays(today(), 14), paused: false, bar: true }) },
  aktualnosci: { name: 'Aktualności', one: 'aktualność', sec: 'aktualnosci', timed: true, title: 'title', sum: x => `wpis ${x.date} · ${x.from || '…'} – ${x.to || 'bez końca'}`, fields: [L('title', 'Tytuł', 'text', { req: true }), L('text', 'Treść', 'area'), F('date', 'Data wpisu', 'date'), F('img', 'Zdjęcie', 'img'), ...timed], blank: () => ({ title: '', text: '', date: today(), img: '', from: today(), to: addDays(today(), 14), paused: false, bar: false }) },
  special: { name: 'Dni specjalne', one: 'dzień specjalny', sec: 'godziny', title: 'date', sum: x => `${x.closed ? 'nieczynne' : x.from + '–' + x.to} ${x.note}`, sort: (a, b) => a.date.localeCompare(b.date), fields: [F('date', 'Data', 'date', { req: true }), F('closed', 'Nieczynne', 'check'), F('from', 'Godzina od', 'time'), F('to', 'Godzina do', 'time'), L('note', 'Opis (np. Wigilia)')], blank: () => ({ date: '', closed: true, from: '', to: '', note: '' }) },
  uslugi: { name: 'Usługi', one: 'usługę', sec: 'uslugi', title: 'name', sum: x => [x.time, x.price].filter(Boolean).join(' · ') || x.desc, fields: [L('name', 'Nazwa', 'text', { req: true }), L('desc', 'Opis', 'area'), F('time', 'Czas realizacji (opcjonalnie)'), F('price', 'Cena (opcjonalnie)'), F('img', 'Zdjęcie', 'img'), F('badge', 'Własna plakietka'), F('nowe', 'Nowość', 'check'), F('btn', 'Przycisk', 'select', { opts: () => [['telefon', 'Zadzwoń w sprawie wyceny'], ['whatsapp', 'Wyślij zdjęcie na WhatsApp']] })], blank: () => ({ name: '', desc: '', time: '', price: '', img: '', badge: '', nowe: false, btn: 'telefon' }) },
  kroki: { name: 'Etapy współpracy', one: 'etap', sec: 'uslugi', title: 'title', sum: x => x.desc, fields: [L('title', 'Tytuł', 'text', { req: true }), L('desc', 'Opis', 'area'), F('img', 'Zdjęcie', 'img')], blank: () => ({ title: '', desc: '', img: '' }) },
  cennik: { name: 'Cennik', one: 'pozycję', sec: 'cennik', title: 'name', sum: x => [x.cat, x.time, x.price].filter(Boolean).join(' · '), fields: [F('cat', 'Kategoria (osobna tabela)'), L('name', 'Nazwa', 'text', { req: true }), F('extra', 'Dopisek'), F('time', 'Czas'), F('price', 'Cena')], blank: () => ({ cat: '', name: '', extra: '', time: '', price: '' }) },
  slides: { name: 'Zdjęcia na pierwszym ekranie', one: 'zdjęcie', sec: 'start', title: 'caption', sum: x => x.img ? 'zdjęcie wgrane' : 'brak zdjęcia', fields: [F('img', 'Zdjęcie', 'img', { req: true }), F('caption', 'Opis zdjęcia (alt)', 'text', { req: true })], blank: () => ({ img: '', caption: '' }) },
  atuty: { name: 'Atuty pod przyciskami', one: 'atut', sec: 'start', title: 'title', sum: x => x.desc, fields: [L('title', 'Tytuł', 'text', { req: true }), L('desc', 'Dopisek')], blank: () => ({ title: '', desc: '' }) },
  wyroznij: { name: 'Wyróżniki firmy', one: 'wyróżnik', sec: 'o-nas', title: 'title', sum: x => x.desc, fields: [L('title', 'Tytuł', 'text', { req: true }), L('desc', 'Opis', 'area')], blank: () => ({ title: '', desc: '' }) },
  galeria: { name: 'Galeria realizacji', one: 'zdjęcie', sec: 'realizacje', title: 'caption', sum: x => x.cat, fields: [F('img', 'Zdjęcie', 'img', { req: true }), L('caption', 'Podpis', 'text', { req: true }), F('cat', 'Kategoria (tworzy filtr)')], blank: () => ({ img: '', caption: '', cat: '' }) },
  faq: { name: 'Pytania i odpowiedzi', one: 'pytanie', sec: 'faq', title: 'q', sum: x => x.a, fields: [L('q', 'Pytanie', 'text', { req: true }), L('a', 'Odpowiedź', 'area', { req: true })], blank: () => ({ q: '', a: '' }) }
};
const FORMS = {
  glowna: { name: 'Strona główna', sec: 'start', desc: 'Teksty pierwszego ekranu i hasło w stopce.', fields: [L('hero.kicker', 'Nadtytuł'), L('hero.title', 'Tytuł główny (H1)', 'text', { req: true }), L('hero.lead', 'Wprowadzenie', 'area'), L('hero.footer', 'Hasło w stopce')] },
  ofirmie: { name: 'O firmie', sec: 'o-nas', desc: 'Opis firmy i dwa zdjęcia.', fields: [L('about.text', 'Tekst (pusta linia = nowy akapit)', 'area', { rows: 12 }), F('about.img1', 'Zdjęcie 1', 'img'), F('about.alt1', 'Opis zdjęcia 1'), F('about.img2', 'Zdjęcie 2', 'img'), F('about.alt2', 'Opis zdjęcia 2')] },
  dopiski: { name: 'Uwagi pod listami', sec: 'uslugi', desc: 'Dopisek pod usługami i uwaga pod cennikiem.', fields: [L('uslugiNote', 'Uwaga pod usługami', 'area'), L('cennikNote', 'Uwaga pod cennikiem', 'area')] },
  kontakt: { name: 'Dane kontaktowe', sec: 'kontakt', desc: 'Zmiany aktualizują wszystkie przyciski, stopkę i mapę.', fields: [F('contact.phone', 'Telefon', 'text', { req: true }), F('contact.whatsapp', 'WhatsApp'), F('contact.sms', 'Przycisk SMS', 'check'), F('contact.email', 'E-mail (publiczny, opcjonalnie)'), F('contact.messenger', 'Messenger (https://…)'), F('contact.street', 'Adres'), F('contact.zip', 'Kod pocztowy'), F('contact.city', 'Miasto'), F('contact.district', 'Dzielnica / dopisek'), L('contact.lead', 'Zachęta do kontaktu', 'area'), F('contact.area', 'Obszar działania'), F('contact.booking', 'Link do rezerwacji (https://…)'), F('contact.facebook', 'Facebook'), F('contact.instagram', 'Instagram'), F('contact.google', 'Profil Firmy w Google (https://…)'), F('contact.reviews', 'Link do opinii w Google')] },
  praktyczne: { name: 'Informacje praktyczne', sec: 'dojazd', desc: 'Puste pole nie pokazuje się na stronie.', fields: [L('info.pickup', 'Odbiór i wysyłka', 'area'), L('info.parking', 'Parking'), L('info.payment', 'Płatności'), L('info.access', 'Dostępność'), L('info.rules', 'Zasady / regulamin', 'area')] },
  firma: { name: 'Dane firmy / RODO', sec: 'kontakt', desc: 'Administrator danych, klauzula i polityka prywatności. Znaczniki: {firma} {adres} {nip} {telefon} {email}.', fields: [F('company.name', 'Nazwa firmy', 'text', { req: true }), F('company.nip', 'NIP'), F('company.rodoEmail', 'E-mail w sprawach danych'), F('company.clause', 'Klauzula pod formularzem', 'area', { rows: 7 }), F('company.policy', 'Polityka prywatności', 'area', { rows: 16 }), F('form.on', 'Włącz formularz kontaktowy na stronie (wymaga konfiguracji wysyłki e-mail)', 'check'), F('form.turnstile', 'Klucz witryny Cloudflare Turnstile (opcjonalnie)')] },
  seo: { name: 'SEO', sec: 'start', desc: 'Tytuł (do ok. 60 znaków), opis (140–160 znaków) i adres domeny.', fields: [F('preview', 'Ukryj stronę przed Google (odznacz po podmianie zdjęć i przykładowych treści)', 'check'), F('seo.title', 'Tytuł strony', 'text', { req: true }), F('seo.desc', 'Opis (meta description)', 'area'), F('seo.domain', 'Adres domeny', 'text', { req: true })] }
};
const SECNAME = id => id === 'start' ? 'Pierwszy ekran' : id === 'stopka' ? 'Stopka' : S.sections.find(s => s.id === id)?.label || id;
const GROUPS = [['Przegląd', ['pulpit', 'sekcje']], ['Treści czasowe', ['promocje', 'aktualnosci', 'godziny', 'special']], ['Oferta', ['uslugi', 'kroki', 'cennik', 'dopiski']], ['Wizerunek', ['glowna', 'slides', 'atuty', 'ofirmie', 'wyroznij', 'galeria']], ['Zaufanie', ['faq']], ['Firma', ['kontakt', 'praktyczne', 'firma', 'seo']], ['Ustawienia', ['wyglad', 'jezyki', 'haslo', 'kopia']]];
const NAMES = { pulpit: 'Pulpit', sekcje: 'Sekcje strony', godziny: 'Godziny otwarcia', wyglad: 'Wygląd', jezyki: 'Wersje językowe', haslo: 'Zmiana hasła', kopia: 'Kopia zapasowa' };
const pname = p => NAMES[p] || LISTS[p]?.name || FORMS[p].name;

/* --- serwer / tryb demonstracyjny --- */
async function api(url, method = 'GET', body) {
  let r;
  try { r = await tfetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-CSRF': '1' }, body: body && JSON.stringify(body) }); }
  catch { throw Object.assign(new Error('Serwer chwilowo nie odpowiada — spróbuj ponownie.'), { retry: true }); }
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) { if (r.status === 401 && url !== '/api/login' && url !== '/api/haslo') { logged = false; lockUi(); } throw Object.assign(new Error(j?.error || 'Serwer chwilowo nie odpowiada — spróbuj ponownie.'), { retry: r.status >= 500 }); }
  return j;
}
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
let startPass = false;
async function doLogin(login, pass) {
  if (!DEMO) { startPass = !!(await api('/api/login', 'POST', { login, password: pass })).startowe; return; }
  const h = await idb('readonly', 'pass');
  if (login.trim().toLowerCase() !== 'admin' || await sha(pass) !== (h || '61ea51136a1eb39db39c889c9c53ebd21e5ce9e78721a6c2c40f8e16b782a879')) throw new Error('Błędny login lub hasło.');
  startPass = !h;
}
let queue = Promise.resolve(), dirty = false;
function save(msg = 'Zapisano zmiany.') {
  paint(); dirty = true; mark('Zapisywanie…', 'y');
  const snap = clone(S);
  queue = queue.then(async () => {
    try {
      if (DEMO) { const k = await idb('readonly', 'kopie') || []; const prev = await idb('readonly', 'data'); if (prev) await idb('readwrite', 'kopie', [{ id: String(Date.now()), data: prev }, ...k].slice(0, 10)); await idb('readwrite', 'data', snap); }
      else await api('/api/tresci', 'PUT', { data: snap });
      dirty = false; mark('Zapisano ' + new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }), 'g'); toast(msg);
    } catch (e) { mark('Nie zapisano', 'r'); toast(e.message, () => save(msg)); }
  });
}
function mark(text, c) { saveState = [text, c]; const e = root && $('.cmsp-save', root); if (e) { e.textContent = text; e.dataset.c = c; } }
function toast(text, retry) {
  const host = $('dialog.cmsp-modal[open]') || root || document.body;
  $$('.cmsp-toast').forEach(e => e.remove());
  const e = document.createElement('div'); e.className = 'cmsp-toast cmsp-root-t'; e.setAttribute('role', 'status'); e.textContent = text;
  if (retry) { const b = document.createElement('button'); b.textContent = 'Spróbuj ponownie'; b.onclick = () => { e.remove(); retry(); }; e.append(b); }
  host.append(e); if (!retry) setTimeout(() => e.remove(), 3500);
}
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

/* --- logowanie --- */
function lockUi() { const l = $('#lock'); l.classList.toggle('on', logged); l.innerHTML = logged ? 'Panel' : LOCKSVG; l.setAttribute('aria-label', logged ? 'Otwórz panel' : 'Logowanie do panelu administratora'); }
const LOCKSVG = $('#lock').innerHTML;
function dialog(cls, html, opener) {
  const d = document.createElement('dialog'); d.className = 'cmsp-modal cmsp-root ' + cls; d.setAttribute('aria-modal', 'true'); d.innerHTML = html; document.body.append(d); d.showModal();
  d.addEventListener('close', () => { d.remove(); opener?.isConnected && opener.focus(); });
  return d;
}
async function openAdmin(opener) {
  if (logged) return openPanel();
  if (!DEMO) { try { startPass = !!(await api('/api/login')).startowe; logged = true; lockUi(); await reload(); return openPanel(); } catch {} }
  const d = dialog('cmsp-small', `<form novalidate><h2>Panel administratora</h2>${DEMO ? '<p class="cmsp-demo">Tryb demonstracyjny — zmiany zapisują się tylko na tym komputerze</p>' : ''}<label>Login<input name="login" autocomplete="username" autocapitalize="none" required></label><label>Hasło<input type="password" autocomplete="current-password" required></label><p class="cmsp-err" role="alert"></p><div class="cmsp-row"><button class="cmsp-btn cmsp-pri">Zaloguj</button><button type="button" class="cmsp-btn" data-x>Anuluj</button></div></form>`, opener);
  d.setAttribute('aria-label', 'Logowanie');
  $('[data-x]', d).onclick = () => d.close(); $('input', d).focus();
  $('form', d).onsubmit = async e => {
    e.preventDefault(); const b = $('.cmsp-pri', d), er = $('.cmsp-err', d); b.disabled = true; er.textContent = 'Sprawdzam…';
    try { await doLogin($('[name=login]', d).value, $('[type=password]', d).value); logged = true; remember(1); lockUi(); if (!DEMO) await reload(); d.close(); openPanel(); }
    catch (x) { er.textContent = x.message; b.disabled = false; }
  };
}
async function reload() { try { const j = await api('/api/tresci'); if (j.data) { S = hydrate(j.data); paint(); } } catch (e) { logged = false; lockUi(); throw e; } }

/* --- szkielet panelu --- */
function openPanel(p) {
  if (p) page = p;
  if (!root) {
    root = document.createElement('div'); root.className = 'cmsp-root cmsp-panel'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Panel administratora');
    root.innerHTML = `<header class="cmsp-top"><img src="assets/favicon.svg" alt="" width="40" height="40"><div><b>Jur-met Jakub Jurkowski</b><small>Panel administratora</small></div><span class="cmsp-save" role="status"></span><button class="cmsp-btn" data-see="">Zobacz stronę</button><button class="cmsp-btn" data-out>Wyloguj</button></header>${DEMO ? '<p class="cmsp-demo">Tryb demonstracyjny — zmiany zapisują się tylko na tym komputerze</p>' : ''}<div class="cmsp-body"><nav class="cmsp-nav" aria-label="Menu panelu"></nav><main class="cmsp-main" tabindex="-1"></main></div>`;
    document.body.append(root); document.body.style.overflow = 'hidden';
    $$('body > :not(.cmsp-root):not(script)').forEach(e => e.inert = true);
    root.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.go) { page = b.dataset.go; filter = ''; draw(); $('.cmsp-main', root).focus(); }
      else if ('see' in b.dataset) see(b.dataset.see);
      else if ('out' in b.dataset) { try { if (!DEMO) await api('/api/logout', 'POST'); } catch (x) { return toast(x.message); } logged = false; remember(0); lockUi(); closePanel(); }
      else if (b.dataset.new) { const k = b.dataset.new; page = k; draw(); editItem(k, null, b); }
    });
    if (saveState) mark(...saveState);
  }
  draw(); $('.cmsp-main', root).focus();
}
function closePanel() { root?.remove(); root = null; document.body.style.overflow = ''; $$('body > *').forEach(e => e.inert = false); $('#lock').focus(); }
function see(id) {
  closePanel(); if (!id) return;
  const el = id === 'stopka' ? $('#footer') : document.getElementById(id);
  if (!el) { const d = document.createElement('div'); d.className = 'cmsp-toast cmsp-root-t'; d.textContent = 'Ta sekcja jest teraz ukryta na stronie.'; document.body.append(d); return setTimeout(() => d.remove(), 3500); }
  go(id, false); history.replaceState(null, '', '#' + id); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2500);
}
const count = p => LISTS[p] ? `<span class="cmsp-n">${S[p].length}</span>${LISTS[p].timed ? `<span class="cmsp-n cmsp-g" title="aktywne">${live(S[p]).length}</span>` : ''}` : '';
function draw() {
  if (!root) return;
  const nav = $('.cmsp-nav', root), sx = nav.scrollLeft, sy = nav.scrollTop;
  nav.innerHTML = GROUPS.map(([g, ps]) => `<div class="cmsp-grp"><h3>${g}</h3>${ps.map(p => `<button data-go="${p}" ${p === page ? 'aria-current="page"' : ''}>${pname(p)}${count(p)}</button>`).join('')}</div>`).join('');
  nav.scrollLeft = sx; nav.scrollTop = sy;
  $('.cmsp-warn', root)?.remove();
  if (startPass) $('.cmsp-body', root).insertAdjacentHTML('beforebegin', '<p class="cmsp-demo cmsp-warn">Używane jest łatwe hasło startowe. <button class="cmsp-btn" data-go="haslo">Zmień hasło</button></p>');
  const m = $('.cmsp-main', root); m.innerHTML = ''; m.classList.remove('cmsp-split');
  if (page === 'pulpit') return dashboard(m);
  if (page === 'sekcje') return sectionsPage(m);
  const sec = LISTS[page]?.sec || FORMS[page]?.sec || { godziny: 'godziny', haslo: null }[page];
  m.innerHTML = `<h2>${pname(page)}</h2><p class="cmsp-muted">${FORMS[page]?.desc || ({ godziny: 'Godziny tygodniowe. Dni specjalne mają przed nimi pierwszeństwo.', wyglad: 'Efekty wizualne – zmiana działa od razu.', jezyki: 'Polski jest zawsze włączony. Wyłączona wersja znika ze strony, treści zostają.', haslo: 'Minimum 10 znaków.', kopia: 'Eksport, import i ostatnie zapisy.' })[page] || 'Lista elementów tej części strony.'}</p>`;
  if (sec) { m.classList.add('cmsp-split'); m.insertAdjacentHTML('beforeend', `<div class="cmsp-card cmsp-where"><div><b>Ta zmiana dotyczy sekcji: ${esc(SECNAME(sec))}</b><div class="cmsp-row"><button class="cmsp-btn" data-see="${sec}">Pokaż na stronie</button><button class="cmsp-btn" data-see="${sec}">Zobacz na stronie</button></div></div><div class="cmsp-prev"></div></div>`); if (!FORMS[page] && page !== 'godziny') preview($('.cmsp-prev', m), sec, S); }
  const box = document.createElement('div'); m.append(box);
  if (LISTS[page]) listPage(box, page); else if (FORMS[page]) formPage(box, page); else ({ godziny: hoursPage, wyglad: lookPage, jezyki: langPage, haslo: passPage, kopia: backupPage })[page](box);
}

/* --- podgląd sekcji --- */
function preview(host, sec, data) {
  const f = document.createElement('iframe'); f.title = 'Podgląd sekcji ' + SECNAME(sec); f.tabIndex = -1;
  const css = $('#css').textContent;
  f.srcdoc = `<!doctype html><html lang="pl"><base href="${esc(document.baseURI.split(/[?#]/)[0])}"><style>${css}body{overflow:hidden auto}.cmsp-hl{outline:5px solid #e8a200!important;outline-offset:3px}</style><body></body></html>`;
  let ready = false, cur = data, hl = '';
  const fit = () => { const w = innerWidth < 800 ? 420 : host.clientWidth < 720 ? 800 : 1100, k = host.clientWidth / w; f.style.width = w + 'px'; f.style.height = host.clientHeight / k + 'px'; f.style.transform = `scale(${k})`; };
  const light = () => { const d = f.contentDocument; $$('.cmsp-hl', d).forEach(e => e.classList.remove('cmsp-hl')); if (!hl) return; const el = d.querySelector(`[data-f="${CSS.escape(hl)}"]`); if (el) { el.classList.add('cmsp-hl'); const det = el.closest('details'); if (det) det.open = true; d.documentElement.scrollTop = el.getBoundingClientRect().top + d.documentElement.scrollTop - 90; } };
  const upd = () => { if (!ready) return; const s = cur.sections.find(x => x.id === sec); f.contentDocument.body.innerHTML = sec === 'start' ? `<section class="hero">${renderHero(cur)}</section>` : sec === 'stopka' ? `<footer id="footer">${renderFooter(cur)}</footer>` : renderSection(cur, s); ticks(f.contentDocument); light(); };
  f.onload = () => { ready = true; fit(); upd(); };
  host.append(f); new ResizeObserver(fit).observe(host);
  return { update(d) { cur = d; upd(); }, focus(p) { hl = p; ready && light(); } };
}

/* --- pola formularzy --- */
const extraLangs = () => S.languages.filter(l => l.code !== 'pl');
function fieldHtml(f, v, tr, off) {
  const id = 'cf-' + f.k.replace(/\W/g, '-');
  const input = (val, attr) => f.type === 'area' ? `<textarea ${attr} rows="${f.rows || 4}">${esc(val)}</textarea>` : `<input ${attr} type="${['date', 'time', 'number'].includes(f.type) ? f.type : 'text'}" value="${esc(val)}">`;
  if (f.type === 'check') return `<label class="cmsp-chk" data-hl="${f.k}"><input type="checkbox" data-k="${f.k}" ${v ? 'checked' : ''}> ${f.label}</label>`;
  if (f.type === 'select') return `<label data-hl="${f.k}">${f.label}<select data-k="${f.k}">${f.opts().map(([a, b]) => `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`;
  if (f.type === 'img') return `<fieldset data-hl="${f.k}"><legend>${f.label}</legend>${safeUrl(v) ? `<img class="cmsp-thumb" src="${esc(v)}" alt="Podgląd wgranego zdjęcia">` : '<span class="cmsp-muted">Brak zdjęcia</span>'}<label class="cmsp-btn cmsp-file">Wgraj z dysku<input type="file" accept="image/*" data-up="${f.k}"></label><button type="button" class="cmsp-btn" data-rm="${f.k}">Usuń zdjęcie</button><label>Adres URL zdjęcia<input type="text" data-k="${f.k}" value="${esc(String(v || '').startsWith('data:') ? '' : v)}" placeholder="https://…"></label><label class="cmsp-chk"><input type="checkbox" data-k="${f.k}Off" data-inv ${off ? '' : 'checked'}> Pokazuj to zdjęcie na stronie</label></fieldset>`;
  if (!f.ml || !extraLangs().length) return `<label data-hl="${f.k}" for="${id}">${f.label}${input(v, `id="${id}" data-k="${f.k}"`)}</label>`;
  return `<fieldset data-hl="${f.k}"><legend>${f.label}</legend><div class="cmsp-langs"><label><span class="cmsp-n">PL</span>${input(v, `data-k="${f.k}"`)}</label>${extraLangs().map(l => l.on ? `<label><span class="cmsp-n">${esc(l.code.toUpperCase())}</span>${input(tr(l.code, f.k), `data-k="${f.k}" data-tr="${esc(l.code)}"`)}</label>` : `<details><summary>${esc(l.code.toUpperCase())} – wersja wyłączona</summary>${input(tr(l.code, f.k), `aria-label="${esc(l.name)}" data-k="${f.k}" data-tr="${esc(l.code)}"`)}</details>`).join('')}</div></fieldset>`;
}
async function shrink(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  const url = c.toDataURL('image/jpeg', .82);
  if (DEMO) return url;
  return (await api('/api/zdjecia', 'POST', { data: url })).url;
}
/* wiąże pola: get(k) / put(k,v,lang) */
function bind(box, fields, getv, trv, put, pv, pathOf) {
  const render = () => box.innerHTML = fields.map(f => fieldHtml(f, getv(f.k), trv, f.type === 'img' && getv(f.k + 'Off'))).join('');
  render();
  box.oninput = e => { const i = e.target; if (!i.dataset.k) return; put(i.dataset.k, i.type === 'checkbox' ? i.checked !== ('inv' in i.dataset) : i.value, i.dataset.tr); pv(); };
  box.onchange = async e => { const i = e.target; if (!i.dataset.up || !i.files[0]) return; toast('Wgrywam zdjęcie…'); try { put(i.dataset.up, await shrink(i.files[0])); render(); pv(); toast('Zdjęcie dodane – proszę zapisać.'); } catch (x) { toast(x.message || 'Nie udało się odczytać zdjęcia.'); } };
  box.onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { put(b.dataset.rm, ''); render(); pv(); } };
  const hl = e => { const h = e.target.closest('[data-hl]'); if (h) pv.focus?.(pathOf(h.dataset.hl)); };
  box.addEventListener('focusin', hl); box.addEventListener('mouseover', hl);
}
const putTr = (d, lang, path, v) => { (d.i18n[lang] ||= {})[path] = v; };
function formPage(box, key) {
  const def = FORMS[key], draft = clone(S);
  box.innerHTML = '<form class="cmsp-card" novalidate><div class="cmsp-fields"></div><p class="cmsp-err" role="alert"></p><div class="cmsp-row cmsp-sticky"><button class="cmsp-btn cmsp-pri">Zapisz</button><button type="button" class="cmsp-btn" data-cancel>Anuluj</button></div></form>';
  const p = preview($('.cmsp-prev', root), def.sec, draft), pv = () => p.update(draft); pv.focus = k => p.focus(k);
  $('.cmsp-where', root).classList.add('cmsp-follow');
  bind($('.cmsp-fields', box), def.fields, k => get(draft, k), (l, k) => draft.i18n[l]?.[k] || '', (k, v, l) => l ? putTr(draft, l, k, v) : set(draft, k, v), pv, k => k);
  $('[data-cancel]', box).onclick = () => { draw(); toast('Przywrócono poprzednią wersję.'); };
  $('form', box).onsubmit = e => {
    e.preventDefault(); const miss = def.fields.find(f => f.req && !String(get(draft, f.k)).trim());
    if (miss) return $('.cmsp-err', box).textContent = 'Uzupełnij pole: ' + miss.label;
    for (const f of def.fields) { const k = f.k.split('.')[0]; S[k] = draft[k]; } S.i18n = draft.i18n; save(); draw();
  };
}

/* --- listy --- */
const STAT = { aktywna: ['Aktywna', 'g'], zaplanowana: ['Zaplanowana', 'y'], zakonczona: ['Zakończona', 's'], wstrzymana: ['Wstrzymana', 's'] };
function listPage(box, key) {
  const d = LISTS[key], arr = S[key]; if (d.sort) arr.sort(d.sort);
  const shown = arr.filter(x => !filter || status(x) === filter);
  box.innerHTML = `${d.timed ? `<div class="cmsp-row" role="group" aria-label="Filtr statusu">${[['', 'Wszystkie'], ['aktywna', 'Aktywne'], ['zaplanowana', 'Zaplanowane'], ['zakonczona', 'Zakończone'], ['wstrzymana', 'Wstrzymane']].map(([v, n]) => `<button class="cmsp-btn" data-flt="${v}" aria-pressed="${filter === v}">${n} (${arr.filter(x => !v || status(x) === v).length})</button>`).join('')}</div>` : ''}<p><button class="cmsp-btn cmsp-pri" data-add>+ Dodaj ${d.one}</button></p>${shown.length ? '<ul class="cmsp-list">' + shown.map(x => { const i = arr.indexOf(x), st = d.timed && STAT[status(x)]; return `<li class="${x.hidden ? 'cmsp-hidden' : ''}" data-id="${esc(x.id)}"><div class="cmsp-ord"><button class="cmsp-btn" data-a="up" aria-label="Przesuń wyżej" ${i && !d.sort ? '' : 'disabled'}>▲</button><button class="cmsp-btn" data-a="down" aria-label="Przesuń niżej" ${i < arr.length - 1 && !d.sort ? '' : 'disabled'}>▼</button></div>${safeUrl(x.img) ? `<img class="cmsp-thumb" src="${esc(x.img)}" alt="">` : `<span class="cmsp-num">${i + 1}</span>`}<div class="cmsp-txt"><b>${esc(x[d.title]) || '(bez nazwy)'}</b><small>${esc(d.sum(x))}</small>${st ? `<span class="cmsp-badge cmsp-${st[1]}">${st[0]}</span>` : ''}${x.hidden ? '<span class="cmsp-badge cmsp-s">Ukryta</span>' : ''}</div><div class="cmsp-row"><button class="cmsp-btn" data-a="hide">${x.hidden ? 'Pokaż' : 'Ukryj'}</button><button class="cmsp-btn" data-a="dup">Duplikuj</button><button class="cmsp-btn" data-a="edit">Edytuj</button><button class="cmsp-btn cmsp-del" data-a="del">Usuń</button></div></li>`; }).join('') + '</ul>' : '<p class="cmsp-card">Brak pozycji. Kliknij + Dodaj…</p>'}`;
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('flt' in b.dataset) { filter = b.dataset.flt; return listPage(box, key); }
    if ('add' in b.dataset) return editItem(key, null, b);
    const a = b.dataset.a; if (!a) return;
    const id = b.closest('li').dataset.id, i = S[key].findIndex(x => x.id === id), l = S[key];
    if (a === 'edit') return editItem(key, id, b);
    if (a === 'del') { if (!confirm2(b)) return; l.splice(i, 1); save('Usunięto.'); }
    if (a === 'hide') { l[i].hidden = !l[i].hidden; save(l[i].hidden ? 'Ukryto.' : 'Pokazano.'); }
    if (a === 'dup') { const c = { ...clone(l[i]), id: uid() }; for (const lang in S.i18n) for (const f of d.fields) { const v = S.i18n[lang][`${key}.${id}.${f.k}`]; if (v) S.i18n[lang][`${key}.${c.id}.${f.k}`] = v; } l.splice(i + 1, 0, c); save('Zduplikowano.'); }
    if (a === 'up' || a === 'down') { const j = i + (a === 'up' ? -1 : 1); [l[i], l[j]] = [l[j], l[i]]; save('Zmieniono kolejność.'); }
    draw();
  };
}
function confirm2(b) { if (b.dataset.sure) return true; const old = b.textContent; b.dataset.sure = 1; b.textContent = 'Na pewno?'; setTimeout(() => { delete b.dataset.sure; b.textContent = old; }, 3500); return false; }
function editItem(key, id, opener) {
  const d = LISTS[key], draft = clone(S), isNew = !id;
  if (isNew) { id = uid(); const it = { id, hidden: false, ...d.blank() }; d.timed ? draft[key].unshift(it) : draft[key].push(it); }
  const item = draft[key].find(x => x.id === id);
  const dlg = dialog('cmsp-edit', `<div class="cmsp-cols"><form novalidate><h2>${isNew ? 'Dodaj' : 'Edytuj'}: ${d.one}</h2><div class="cmsp-fields"></div><p class="cmsp-err" role="alert"></p><div class="cmsp-row cmsp-sticky"><button class="cmsp-btn cmsp-pri">${isNew ? 'Dodaj' : 'Zapisz zmiany'}</button><button type="button" class="cmsp-btn" data-x>Anuluj</button>${isNew ? '' : '<button type="button" class="cmsp-btn cmsp-del" data-d>Usuń</button>'}</div></form><details class="cmsp-side" open><summary>Podgląd sekcji: ${esc(SECNAME(d.sec))}</summary><div class="cmsp-prev"></div></details></div>`, opener);
  dlg.setAttribute('aria-label', 'Edycja: ' + d.one);
  /* w podglądzie sekcja i element są widoczne, nawet gdy na stronie jeszcze nie */
  const shown = () => { const c = clone(draft), it = c[key].find(x => x.id === id); it.hidden = false; if (d.timed) { it.paused = false; it.from = ''; if (it.to && it.to < today()) it.to = ''; } if (key === 'special' && !it.date) it.date = today(); return c; };
  const p = preview($('.cmsp-prev', dlg), d.sec, shown()), pv = () => p.update(shown()); pv.focus = k => p.focus(k);
  bind($('.cmsp-fields', dlg), d.fields, k => item[k], (l, k) => draft.i18n[l]?.[`${key}.${id}.${k}`] || '', (k, v, l) => l ? putTr(draft, l, `${key}.${id}.${k}`, v) : item[k] = v, pv, k => `${key}.${id}.${k}`);
  $('[data-x]', dlg).onclick = () => dlg.close();
  if (!isNew) $('[data-d]', dlg).onclick = e => { if (!confirm2(e.target)) return; S[key] = S[key].filter(x => x.id !== id); dlg.close(); save('Usunięto.'); draw(); };
  $('form', dlg).onsubmit = e => {
    e.preventDefault(); const err = m => $('.cmsp-err', dlg).textContent = m;
    const miss = d.fields.find(f => f.req && !String(item[f.k]).trim());
    if (miss) return err('Uzupełnij pole: ' + miss.label);
    if (item.from && item.to && d.timed && item.to < item.from) return err('Data końca nie może być wcześniejsza niż data startu.');
    if (key === 'special' && !item.closed && (!item.from || !item.to || item.to <= item.from)) return err('Podaj poprawne godziny albo zaznacz „Nieczynne”.');
    S[key] = draft[key]; S.i18n = draft.i18n; dlg.close(); save(isNew ? (d.timed && status(item) !== 'aktywna' ? 'Dodano. Wpis pojawi się, gdy będzie aktywny.' : 'Dodano. Zmiana jest już na stronie.') : 'Zapisano zmiany.'); draw();
  };
}

/* --- pulpit --- */
function dashboard(m) {
  const o = openState(S), t0 = today(), start = addDays(t0, -30), span = 120;
  const items = [...S.promocje.map(x => ({ ...x, k: 'Promocja' })), ...S.aktualnosci.map(x => ({ ...x, k: 'Aktualność' }))].filter(x => !x.hidden && (x.from || x.to));
  const pct = d => Math.min(100, Math.max(0, diffDays(start, d) / span * 100));
  const ev = [];
  for (const x of items) { if (x.paused) continue; if (x.from > t0 && x.from <= addDays(t0, 45)) ev.push([x.from, `${x.k} „${x.title}” pojawi się na stronie`]); if (x.to >= t0 && x.to <= addDays(t0, 45)) ev.push([addDays(x.to, 1), `${x.k} „${x.title}” zniknie ze strony`]); }
  for (const x of vis(S.special)) if (x.date >= t0 && x.date <= addDays(t0, 45)) ev.push([x.date, `Dzień specjalny: ${x.closed ? 'firma nieczynna' : x.from + '–' + x.to} ${x.note}`]);
  const tile = (go, n, l) => `<button class="cmsp-tile" data-go="${go}"><b>${esc(n)}</b><span>${esc(l)}</span></button>`;
  m.innerHTML = `<h2>Dzień dobry!</h2><div class="cmsp-row"><button class="cmsp-btn cmsp-pri" data-new="promocje">+ Promocja</button><button class="cmsp-btn cmsp-pri" data-new="aktualnosci">+ Aktualność</button><button class="cmsp-btn" data-go="godziny">Godziny</button></div>
<div class="cmsp-tiles">${tile('godziny', o.cls === 'off' ? 'Zamknięte' : 'Otwarte', o.text)}${tile('promocje', live(S.promocje).length, `aktywne promocje (+${S.promocje.filter(x => status(x) === 'zaplanowana').length} zaplanowanych)`)}${tile('aktualnosci', live(S.aktualnosci).length, 'aktualności na stronie')}${tile('uslugi', vis(S.uslugi).length, 'usług')}${tile('galeria', vis(S.galeria).length, 'zdjęć w galerii')}${tile('faq', vis(S.faq).length, 'pytań w FAQ')}</div>
<div class="cmsp-card"><h3>Harmonogram: 30 dni wstecz i 90 naprzód</h3>${items.length ? `<div class="cmsp-gantt">${items.map(x => { const a = pct(x.from || start), b = pct(addDays(x.to || addDays(t0, 90), 1)), st = STAT[status(x)]; return `<div class="cmsp-gr"><span>${esc(x.title)}</span><div><i class="cmsp-${st[1]}" style="left:${a}%;width:${Math.max(0, b - a)}%" title="${st[0]}: ${esc(x.from)} – ${esc(x.to || 'bez końca')}"></i><em></em></div></div>`; }).join('')}</div>` : '<p class="cmsp-muted">Brak wpisów z terminem.</p>'}<p class="cmsp-row"><span class="cmsp-badge cmsp-g">aktywne</span><span class="cmsp-badge cmsp-y">zaplanowane</span><span class="cmsp-badge cmsp-s">zakończone / wstrzymane</span><span>│ linia = dzisiaj</span></p></div>
<div class="cmsp-card"><h3>Najbliższe 45 dni</h3>${ev.length ? '<ul>' + ev.sort().map(([d, s]) => `<li><b>${fdate(d)}</b> – ${esc(s)}</li>`).join('') + '</ul>' : '<p class="cmsp-muted">Nic zaplanowanego.</p>'}</div>
<h3>Sekcje strony</h3><div class="cmsp-tiles">${['start', ...S.sections.map(s => s.id)].map(id => `<div class="cmsp-card"><b>${esc(SECNAME(id))}</b><div class="cmsp-prev" data-mini="${id}"></div><button class="cmsp-btn" data-go="${EDITOF[id]}">Edytuj tę sekcję</button></div>`).join('')}</div>`;
  $$('[data-mini]', m).forEach(h => preview(h, h.dataset.mini, S));
}
const EDITOF = { start: 'glowna', 'o-nas': 'ofirmie', uslugi: 'uslugi', promocje: 'promocje', aktualnosci: 'aktualnosci', cennik: 'cennik', realizacje: 'galeria', faq: 'faq', godziny: 'godziny', kontakt: 'kontakt', dojazd: 'praktyczne' };

/* --- sekcje: kolejność, widoczność, menu, etykiety --- */
function sectionsPage(m) {
  m.innerHTML = '<h2>Sekcje strony</h2><p class="cmsp-muted">Układ One Page: przeciągnij lub użyj strzałek, aby zmienić kolejność sekcji na stronie i w menu. Promocje i Aktualności pokazują się tylko, gdy mają aktywny wpis.</p><ul class="cmsp-list">' + S.sections.map((s, i) => `<li draggable="true" data-i="${i}" class="${s.visible ? '' : 'cmsp-hidden'}"><div class="cmsp-ord"><button class="cmsp-btn" data-mv="-1" aria-label="Przesuń wyżej" ${i ? '' : 'disabled'}>▲</button><button class="cmsp-btn" data-mv="1" aria-label="Przesuń niżej" ${i < S.sections.length - 1 ? '' : 'disabled'}>▼</button></div><div class="cmsp-prev cmsp-mini" data-mini="${s.id}"></div><div class="cmsp-txt"><b>⠿ ${esc(s.label)}</b><span class="cmsp-badge cmsp-${s.visible ? 'g' : 's'}">${s.visible ? 'Widoczna' : 'Ukryta'}</span><label class="cmsp-chk"><input type="checkbox" data-t="visible" ${s.visible ? 'checked' : ''}> sekcja widoczna</label><label class="cmsp-chk"><input type="checkbox" data-t="inMenu" ${s.inMenu ? 'checked' : ''}> pozycja w menu</label><details><summary>Etykieta, tytuł i wprowadzenie</summary><div class="cmsp-pair"><div><form class="cmsp-fields"></form><button class="cmsp-btn cmsp-pri" data-sv>Zapisz</button></div><div class="cmsp-prev"></div></div></details></div><button class="cmsp-btn" data-go="${EDITOF[s.id]}">Edytuj tę sekcję</button><button class="cmsp-btn" data-see="${s.id}">Pokaż na stronie</button></li>`).join('') + '</ul>';
  $$('[data-mini]', m).forEach(h => preview(h, h.dataset.mini, S));
  const move = (a, b) => { const [x] = S.sections.splice(a, 1); S.sections.splice(b, 0, x); save('Zmieniono kolejność.'); draw(); };
  $$('li[data-i]', m).forEach(li => {
    const i = +li.dataset.i, s = S.sections[i];
    li.ondragstart = e => e.dataTransfer.setData('text', i); li.ondragover = e => e.preventDefault(); li.ondrop = e => { e.preventDefault(); const a = e.dataTransfer.getData('text'); if (a !== '' && +a !== i) move(+a, i); };
    $$('[data-mv]', li).forEach(b => b.onclick = () => move(i, i + +b.dataset.mv));
    $$('[data-t]', li).forEach(c => c.onchange = () => { s[c.dataset.t] = c.checked; save(); draw(); });
    const det = $('details', li); let draft;
    det.ontoggle = () => {
      if (!det.open || draft) return; draft = clone(S); const ds = draft.sections[i];
      const host = $('details .cmsp-prev', li), p = preview(host, s.id, draft), pv = () => p.update(draft); pv.focus = k => p.focus(k);
      bind($('.cmsp-fields', li), [L('label', 'Etykieta w menu'), L('title', 'Tytuł sekcji'), L('lead', 'Wprowadzenie', 'area')], k => ds[k], (l, k) => draft.i18n[l]?.[`sec.${s.id}.${k}`] || '', (k, v, l) => l ? putTr(draft, l, `sec.${s.id}.${k}`, v) : ds[k] = v, pv, k => `sec.${s.id}.${k}`);
      $('[data-sv]', li).onclick = () => { if (!ds.label.trim() || !ds.title.trim()) return toast('Etykieta i tytuł są wymagane.'); S.sections[i] = ds; S.i18n = draft.i18n; save(); draw(); };
    };
  });
}

/* --- godziny --- */
function hoursPage(box) {
  const draft = clone(S), p = preview($('.cmsp-prev', root), 'godziny', draft);
  const render = () => {
    box.innerHTML = `<form class="cmsp-card" novalidate>${draft.hours.map((h, i) => `<div class="cmsp-hr" data-i="${i}"><b>${DNI[h.d]}</b><label class="cmsp-chk"><input type="checkbox" data-h="open" ${h.open ? 'checked' : ''}> otwarte</label><label>od<input type="time" data-h="from" value="${esc(h.from)}" ${h.open ? '' : 'disabled'}></label><label>do<input type="time" data-h="to" value="${esc(h.to)}" ${h.open ? '' : 'disabled'}></label><span class="cmsp-err">${h.open && h.to <= h.from ? 'Zamknięcie musi być po otwarciu!' : ''}</span></div>`).join('')}<div class="cmsp-row"><button type="button" class="cmsp-btn" data-copy="5">Kopiuj poniedziałek na wt–pt</button><button type="button" class="cmsp-btn" data-copy="7">Kopiuj poniedziałek na cały tydzień</button></div><div class="cmsp-row cmsp-sticky"><button class="cmsp-btn cmsp-pri">Zapisz</button><button type="button" class="cmsp-btn" data-cancel>Anuluj</button><button type="button" class="cmsp-btn" data-go="special">Dni specjalne (${S.special.length})</button></div></form>`;
    $$('[data-copy]', box).forEach(b => b.onclick = () => { const m = draft.hours[0]; for (let i = 1; i < +b.dataset.copy; i++) Object.assign(draft.hours[i], { open: m.open, from: m.from, to: m.to }); render(); p.update(draft); });
    $('[data-cancel]', box).onclick = () => draw();
    $('form', box).onsubmit = e => { e.preventDefault(); if (draft.hours.some(h => h.open && !(h.to > h.from))) return toast('Popraw godziny: zamknięcie musi być po otwarciu.'); S.hours = draft.hours; save(); draw(); };
  };
  box.onchange = e => { const k = e.target.dataset.h; if (!k) return; const i = +e.target.closest('[data-i]').dataset.i; draft.hours[i][k] = k === 'open' ? e.target.checked : e.target.value; render(); p.update(draft); };
  box.addEventListener('focusin', e => { const r = e.target.closest('[data-i]'); if (r) p.focus('hours.' + draft.hours[+r.dataset.i].d); });
  render();
}

/* --- ustawienia --- */
function lookPage(box) {
  const items = [['reveal', 'Animacje przewijania (odsłanianie zdjęć, wyłanianie tekstów, pokaz zdjęć)', true], ['transitions', 'Przejścia: przenikanie okien (polityka prywatności), płynne podkreślenie menu', true], ['cursor', 'Efekty kursora – niewdrożone: dla tej strony wybrano zwykły kursor', false], ['bg', 'Tło animowane – niewdrożone: dla tej strony wybrano tło jednolite', false]];
  box.className = 'cmsp-pair'; box.innerHTML = `<div class="cmsp-card">${items.map(([k, l, a]) => `<label class="cmsp-chk"><input type="checkbox" data-l="${k}" ${S.look[k] ? 'checked' : ''} ${a ? '' : 'disabled'}> ${l}</label>`).join('')}<p class="cmsp-muted">Przy systemowym ustawieniu „ogranicz ruch” wszystkie animacje są zawsze wyłączone.</p></div><div class="cmsp-card"><h3>Podgląd na żywo</h3><div class="cmsp-prev"></div></div>`;
  const p = preview($('.cmsp-prev', box), 'o-nas', S);
  box.onchange = e => { const k = e.target.dataset.l; if (k) { S.look[k] = e.target.checked; save(); p.update(S); } };
}
function langPage(box) {
  box.innerHTML = `<ul class="cmsp-list">${S.languages.map((l, i) => `<li><span class="cmsp-num">${esc(l.code.toUpperCase())}</span><div class="cmsp-txt"><b>${esc(l.name)}</b><span class="cmsp-badge cmsp-${l.on ? 'g' : 's'}">${l.on ? 'włączona' : 'wyłączona'}</span></div><label class="cmsp-chk"><input type="checkbox" data-i="${i}" ${l.on ? 'checked' : ''} ${l.code === 'pl' ? 'disabled' : ''}> włączona</label></li>`).join('')}</ul><form class="cmsp-card" novalidate><h3>Dodaj język</h3><label>Kod (np. en, de)<input name="code" maxlength="2"></label><label>Nazwa<input name="name" maxlength="30"></label><p class="cmsp-err" role="alert"></p><button class="cmsp-btn cmsp-pri">+ Dodaj język</button><p class="cmsp-muted">Po dodaniu przy polach tekstowych pojawi się miejsce na tłumaczenie. Puste tłumaczenie pokazuje tekst polski.</p></form>`;
  box.onchange = e => { const i = e.target.dataset.i; if (i !== undefined) { S.languages[i].on = e.target.checked; save(); draw(); } };
  $('form', box).onsubmit = e => { e.preventDefault(); const c = e.target.code.value.trim().toLowerCase(), n = e.target.elements.name.value.trim(); if (!/^[a-z]{2}$/.test(c) || !n || S.languages.some(l => l.code === c)) return $('.cmsp-err', box).textContent = 'Podaj nowy dwuliterowy kod i nazwę.'; S.languages.push({ code: c, name: n, on: false }); save('Dodano język (na razie wyłączony).'); draw(); };
}
function passPage(box) {
  box.innerHTML = '<form class="cmsp-card" novalidate><label>Obecne hasło<input type="password" name="old" autocomplete="current-password"></label><label>Nowe hasło<input type="password" name="a" autocomplete="new-password"></label><label>Powtórz nowe hasło<input type="password" name="b" autocomplete="new-password"></label><meter min="0" max="4" low="2" high="3" optimum="4" value="0" aria-label="Siła hasła"></meter><span data-s></span><p class="cmsp-err" role="alert"></p><button class="cmsp-btn cmsp-pri">Zmień hasło</button></form>';
  const f = $('form', box);
  f.a.oninput = () => { const v = f.a.value, n = (v.length >= 10) + (v.length >= 14) + (/[a-ząćęłńóśźż]/.test(v) && /[A-ZĄĆĘŁŃÓŚŹŻ]/.test(v)) + (/\d/.test(v) && /[^\p{L}\d]/u.test(v)); $('meter', f).value = n; $('[data-s]', f).textContent = ['bardzo słabe', 'słabe', 'średnie', 'dobre', 'mocne'][n]; };
  f.onsubmit = async e => {
    e.preventDefault(); const er = $('.cmsp-err', f);
    if (f.a.value.length < 10) return er.textContent = 'Nowe hasło musi mieć co najmniej 10 znaków.';
    if (f.a.value !== f.b.value) return er.textContent = 'Powtórzone hasło jest inne.';
    try { if (DEMO) { await doLogin('admin', f.old.value).catch(() => { throw new Error('Obecne hasło jest błędne.'); }); await idb('readwrite', 'pass', await sha(f.a.value)); } else await api('/api/haslo', 'POST', { old: f.old.value, password: f.a.value }); startPass = false; f.reset(); er.textContent = ''; draw(); toast('Hasło zostało zmienione.'); } catch (x) { er.textContent = x.message; }
  };
}
function backupPage(box) {
  const json = () => JSON.stringify({ app: 'jurmet-cms', date: new Date().toISOString(), data: S }, null, 1);
  box.innerHTML = '<div class="cmsp-card"><h3>Eksport</h3><textarea rows="6" readonly aria-label="Dane JSON"></textarea><div class="cmsp-row"><button class="cmsp-btn" data-c>Kopiuj do schowka</button><button class="cmsp-btn" data-d>Pobierz plik .json</button></div><p class="cmsp-muted">Zdjęcia wgrane na serwer zostają w magazynie KV; kopia zawiera ich adresy.</p></div><div class="cmsp-card"><h3>Import</h3><textarea rows="4" data-in aria-label="Wklej kopię"></textarea><label>albo wybierz plik<input type="file" accept=".json,application/json"></label><p class="cmsp-err" role="alert"></p><button class="cmsp-btn cmsp-pri" data-i>Importuj</button></div><div class="cmsp-card"><h3>Ostatnie 10 zapisów</h3><div data-k>Wczytywanie…</div></div><div class="cmsp-card"><h3>Treści początkowe</h3><button class="cmsp-btn cmsp-del" data-r>Przywróć treści początkowe</button></div>';
  const out = $('textarea', box), inp = $('[data-in]', box); out.value = json();
  $('[data-c]', box).onclick = () => navigator.clipboard.writeText(out.value).then(() => toast('Skopiowano.'), () => { out.select(); toast('Zaznaczono – użyj Ctrl+C.'); });
  $('[data-d]', box).onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out.value], { type: 'application/json' })); a.download = `jur-met-kopia-${today()}.json`; a.click(); };
  $('input[type=file]', box).onchange = async e => inp.value = await e.target.files[0].text();
  $('[data-i]', box).onclick = () => { try { const j = JSON.parse(inp.value); if (j.app !== 'jurmet-cms' || !j.data || !Array.isArray(j.data.sections)) throw 0; S = hydrate(j.data); save('Zaimportowano kopię.'); draw(); } catch { $('.cmsp-err', box).textContent = 'To nie jest poprawna kopia z tego panelu.'; } };
  let step = 0; $('[data-r]', box).onclick = e => { step++; if (step === 1) e.target.textContent = 'Na pewno?'; else if (step === 2) e.target.textContent = 'Potwierdzam – nadpisz wszystko'; else { S = clone(DEFAULTS); save('Przywrócono treści początkowe.'); draw(); } };
  const list = $('[data-k]', box);
  const load = async () => {
    list.textContent = 'Wczytywanie…';
    try {
      const k = DEMO ? (await idb('readonly', 'kopie') || []) : (await api('/api/kopie')).copies;
      list.innerHTML = k.length ? k.map(c => `<p class="cmsp-row"><span>${new Date(+c.id).toLocaleString('pl-PL')}</span><button class="cmsp-btn" data-id="${esc(c.id)}">Przywróć</button></p>`).join('') : 'Brak kopii – pojawią się po kolejnych zapisach.';
      $$('[data-id]', list).forEach(b => b.onclick = async () => { if (!confirm2(b)) return; try { await queue; if (DEMO) { S = hydrate(k.find(c => c.id === b.dataset.id).data); save('Przywrócono kopię.'); } else { S = hydrate((await api('/api/kopie/przywroc', 'POST', { id: b.dataset.id })).data); paint(); toast('Przywrócono kopię.'); } draw(); } catch (x) { toast(x.message); } });
    } catch (x) { list.innerHTML = `<p>${esc(x.message)}</p><button class="cmsp-btn">Spróbuj ponownie</button>`; $('button', list).onclick = load; }
  };
  load();
}
lockUi();
function remember(v) { try { v ? localStorage.setItem('jm-panel', '1') : localStorage.removeItem('jm-panel'); } catch {} }
let was; try { was = localStorage.getItem('jm-panel'); } catch {}
if (was && location.protocol !== 'file:') tfetch('/api/login', {}, 8000).then(async r => { if (r.ok && /json/.test(r.headers.get('content-type'))) { startPass = !!(await r.json()).startowe; logged = true; lockUi(); } }).catch(() => {});
