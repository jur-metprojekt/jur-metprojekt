/* ===== 2. RENDEROWANIE STRONY (to samo w przeglądarce i przy budowaniu HTML) ===== */
let LANG = 'pl';
const UI = { en: { 'Zadzwoń': 'Call', 'Napisz na WhatsApp': 'WhatsApp us', 'Wyślij SMS': 'Send SMS', 'Dlaczego my': 'Why us', 'Jak wygląda współpraca': 'How we work', 'Czytaj więcej': 'Read more', 'Wszystkie': 'All', 'Pokaż więcej zdjęć': 'Show more photos', 'Zmiany w godzinach': 'Changes in opening hours', 'nieczynne': 'closed', 'Adres': 'Address', 'Telefon': 'Phone', 'Polityka prywatności': 'Privacy policy', 'od': 'from' } };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const u = k => (UI[LANG] && UI[LANG][k]) || k;
const t = (S, path, val) => (LANG !== 'pl' && S.i18n[LANG] && S.i18n[LANG][path]) || val || '';
const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const rich = s => String(s || '').split(/\n\s*\n/).filter(Boolean).map(p => '<p>' + inl(p).replace(/\n/g, '<br>') + '</p>').join('');
const safeUrl = s => /^(https:\/\/|\/api\/zdjecia\/|assets\/|data:image\/(jpeg|png|webp);)/.test(s || '') ? s : '';
const vis = a => (a || []).filter(x => !x.hidden);
const digits = s => String(s || '').replace(/\D/g, '');
const telH = c => 'tel:+' + digits(c.phone);
const waH = c => 'https://wa.me/' + digits(c.whatsapp);
const addr = c => `${c.street}, ${c.zip} ${c.city}`;
const mapH = c => safeUrl(c.google) || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Jur-met, ' + addr(c));
const SOC = { facebook: ['Facebook', 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z'], instagram: ['Instagram', 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077'] };
function socials(S) {
  return `<ul class="soc">${Object.entries(SOC).map(([k, [n, d]]) => { const h = safeUrl(S.contact[k]), i = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`; return `<li>${h ? `<a class="${k}" href="${esc(h)}" target="_blank" rel="noopener" aria-label="${n} Jur-met">${i}</a>` : `<span class="${k} off" role="img" aria-label="${n} – wkrótce" title="${n} – wkrótce">${i}</span>`}</li>`; }).join('')}</ul>`;
}
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date());
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const diffDays = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const MIES = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const fdate = d => d ? `${+d.slice(8)} ${MIES[+d.slice(5, 7) - 1]}` : '';
const DNI = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const status = (e, d = today()) => e.paused ? 'wstrzymana' : e.from && d < e.from ? 'zaplanowana' : e.to && d > e.to ? 'zakonczona' : 'aktywna';
const live = a => vis(a).filter(e => status(e) === 'aktywna');
const dayHours = (S, date) => {
  const sp = vis(S.special).find(x => x.date === date);
  if (sp) return { open: !sp.closed, from: sp.from, to: sp.to, note: sp.note };
  return S.hours.find(h => h.d === new Date(date + 'T12:00:00Z').getUTCDay());
};
function openState(S, now = new Date()) {
  const p = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw', dateStyle: 'short', timeStyle: 'short' }).format(now).split(' ');
  const [d, hm] = p, mins = s => +s.slice(0, 2) * 60 + +s.slice(3, 5), n = mins(hm), h = dayHours(S, d);
  if (h.open && n >= mins(h.from) && n < mins(h.to)) {
    const soon = mins(h.to) - n <= 60;
    return { cls: soon ? 'soon' : 'on', text: `Otwarte teraz · do ${h.to.replace(/^0/, '')}` };
  }
  for (let i = 0; i < 30; i++) {
    const nd = addDays(d, i), x = dayHours(S, nd);
    if (!x.open || (i === 0 && n >= mins(x.from))) continue;
    const wd = new Date(nd + 'T12:00:00Z').getUTCDay();
    const when = i === 0 ? 'dziś' : i === 1 ? 'jutro' : i < 7 ? ['w niedzielę', 'w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek', 'w sobotę'][wd] : fdate(nd);
    return { cls: 'off', text: `Zamknięte · otwieramy ${when} o ${x.from.replace(/^0/, '')}` };
  }
  return { cls: 'off', text: 'Zamknięte' };
}
const badge = S => { const o = openState(S); return `<span class="status ${o.cls}" data-status><i></i><span>${esc(o.text)}</span></span>`; };
const srcset = (s, sizes) => s.startsWith('https://images.pexels.com/') && s.includes('&w=1200') ? ` srcset="${[480, 800, 1200, 1800].map(w => esc(s.replace('&w=1200', '&w=' + w)) + ' ' + w + 'w').join(', ')}" sizes="${sizes}"` : '';
const shots = S => vis(S.galeria).filter(x => !x.imgOff);
function hoursLine(S) {
  const sk = ['niedz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'], h = x => x.replace(/^0/, ''), g = [];
  for (const x of S.hours) { const v = x.open ? `${h(x.from)}–${h(x.to)}` : '', l = g[g.length - 1]; if (l && l.v === v) l.b = x.d; else g.push({ v, a: x.d, b: x.d }); }
  const o = g.filter(x => x.v).map(x => `${sk[x.a]}${x.b !== x.a ? '–' + sk[x.b] : ''} ${x.v}`);
  return `<span class="status openline" data-f="hero.hours"><span>${u('Godziny otwarcia')}: ${esc(o.join(', ') || u('nieczynne'))}</span></span>`;
}
function pic(src, alt, f, cls = '', eager = false) {
  src = safeUrl(src);
  return `<figure class="ph ${cls}" data-f="${f}">${src ? `<img src="${esc(src)}"${srcset(src, cls === 'full' ? '100vw' : '(min-width:900px) 33vw, 100vw')} alt="${esc(alt)}" width="1200" height="900" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.remove()">` : `<span role="img" aria-label="Miejsce na zdjęcie: ${esc(alt)}">[ZDJĘCIE: ${esc(alt)}]</span>`}</figure>`;
}
const callBtns = (S, cls = '') => {
  const c = S.contact;
  return `<div class="btns ${cls}"><a class="btn pri" href="${telH(c)}" data-f="contact.phone">${ico('tel')}<span>${u('Zadzwoń')}<span class="num"> ${esc(c.phone)}</span></span></a>${digits(c.whatsapp) ? `<a class="btn sec" href="${waH(c)}" rel="noopener" target="_blank" data-f="contact.whatsapp">${ico('wa')}${u('Napisz na WhatsApp')}</a>` : ''}${c.sms ? `<a class="btn ghost" href="sms:+${digits(c.phone)}">${ico('sms')}${u('Wyślij SMS')}</a>` : ''}${safeUrl(c.booking) ? `<a class="btn ghost" href="${esc(c.booking)}" rel="noopener" target="_blank">Rezerwacja online</a>` : ''}</div>`;
};
function ico(n) {
  const p = { tel: 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.300.6 3.600.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.3 0 .7-.2 1z', wa: 'M12 2a10 10 0 0 0-8.600 15L2 22l5.200-1.400A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.200 14.800l-.4-.2-2.700.7.7-2.600-.3-.4A8 8 0 0 1 12 4zM8.500 7.500c-.5.5-1 1.200-.9 2.300.3 2.800 3.700 6.300 6.700 6.700 1.200.1 2.100-.6 2.400-1.300l.1-1.100-2.500-1.200-1 1.200c-1.600-.7-2.800-1.900-3.500-3.300l.9-1-1-2.500z', sms: 'M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-6 4V5a2 2 0 0 1 2-2z' };
  return `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="${p[n]}"/></svg>`;
}
const head = (S, s) => `<div class="wrap shead"><h2 id="h-${s.id}" data-f="sec.${s.id}.title">${inl(t(S, `sec.${s.id}.title`, s.title))}</h2>${s.lead ? `<p class="lead" data-f="sec.${s.id}.lead">${inl(t(S, `sec.${s.id}.lead`, s.lead))}</p>` : ''}</div>`;
const T = (S, list, x, k, tag = 'span', attr = '') => `<${tag} ${attr} data-f="${list}.${x.id}.${k}">${inl(t(S, `${list}.${x.id}.${k}`, x[k]))}</${tag}>`;

const BODY = {
  'o-nas': S => `<div class="wrap${S.about.img1Off && S.about.img2Off ? '' : ' two'}"><div><div class="rich rv" data-f="about.text">${rich(t(S, 'about.text', S.about.text))}</div></div><div class="shots">${S.about.img1Off ? '' : pic(S.about.img1, S.about.alt1, 'about.img1', 'rvi')}${S.about.img2Off ? '' : pic(S.about.img2, S.about.alt2, 'about.img2', 'rvi side')}</div></div>
<div class="wrap"><h3 class="sub">${u('Dlaczego my')}</h3><ul class="cards four">${vis(S.wyroznij).map(x => `<li class="card rv">${T(S, 'wyroznij', x, 'title', 'h4')}${T(S, 'wyroznij', x, 'desc', 'p')}</li>`).join('')}</ul></div>`,
  uslugi: S => {
    const promos = live(S.promocje);
    return `<div class="wrap"><ul class="cards three">${vis(S.uslugi).map(x => { const p = promos.find(p => p.service === x.id); return `<li class="card svc rv" id="usluga-${esc(x.id)}">${x.img && !x.imgOff ? pic(x.img, x.name + ' – Jur-met', `uslugi.${x.id}.img`) : ''}<p class="tags">${p ? `<span class="tag promo">${esc(p.badge || 'Promocja')}</span>` : ''}${x.nowe ? '<span class="tag">Nowość</span>' : ''}${x.badge ? `<span class="tag">${esc(x.badge)}</span>` : ''}</p>${T(S, 'uslugi', x, 'name', 'h3')}${T(S, 'uslugi', x, 'desc', 'p')}${x.time || x.price ? `<p class="meta">${esc([x.time, x.price].filter(Boolean).join(' · '))}</p>` : ''}<a class="more" href="${x.btn === 'whatsapp' ? waH(S.contact) : telH(S.contact)}">${x.btn === 'whatsapp' ? 'Wyślij zdjęcie na WhatsApp' : 'Zadzwoń w sprawie wyceny'}<span class="sr">: ${esc(x.name)}</span></a></li>`; }).join('')}</ul>
<p class="note" data-f="uslugiNote">${inl(t(S, 'uslugiNote', S.uslugiNote))}</p>
<h3 class="sub">${u('Jak wygląda współpraca')}</h3><ol class="steps">${vis(S.kroki).map(x => `<li class="rv">${x.img && !x.imgOff ? pic(x.img, x.title, `kroki.${x.id}.img`) : ''}${T(S, 'kroki', x, 'title', 'h4')}${T(S, 'kroki', x, 'desc', 'p')}</li>`).join('')}</ol>${callBtns(S, 'center')}</div>`;
  },
  promocje: S => `<div class="wrap"><ul class="cards three">${live(S.promocje).map(p => {
    const sv = S.uslugi.find(s => s.id === p.service), d = today(), total = p.from && p.to ? diffDays(p.from, p.to) + 1 : 0;
    return `<li class="card">${p.img && !p.imgOff ? pic(p.img, p.title, `promocje.${p.id}.img`) : ''}<p class="tags"><span class="tag promo" data-f="promocje.${p.id}.badge">${esc(p.badge || 'Promocja')}</span></p>${T(S, 'promocje', p, 'title', 'h3')}<div class="rich" data-f="promocje.${p.id}.desc">${rich(t(S, `promocje.${p.id}.desc`, p.desc))}</div>${p.to ? `<p class="meta">Ważne do ${fdate(p.to)} · <span data-count="${p.to}"></span></p>` : ''}${total ? `<progress max="${total}" value="${Math.min(total, Math.max(0, diffDays(p.from, d) + 1))}" aria-label="Postęp trwania promocji"></progress>` : ''}<a class="btn pri" href="${telH(S.contact)}">Zadzwoń${sv ? ': ' + esc(sv.name) : ''}</a></li>`;
  }).join('')}</ul></div>`,
  aktualnosci: S => `<div class="wrap"><ul class="cards three">${live(S.aktualnosci).map((n, i) => `<li class="card"${i > 2 ? ' hidden data-extra' : ''}>${n.img && !n.imgOff ? pic(n.img, n.title, `aktualnosci.${n.id}.img`) : ''}<p class="meta">${fdate(n.date)}</p>${T(S, 'aktualnosci', n, 'title', 'h3')}<div class="rich clamp" data-f="aktualnosci.${n.id}.text">${rich(t(S, `aktualnosci.${n.id}.text`, n.text))}</div><button class="more" data-news="${esc(n.id)}">${u('Czytaj więcej')}<span class="sr">: ${esc(n.title)}</span></button></li>`).join('')}</ul>${live(S.aktualnosci).length > 3 ? '<p class="center"><button class="btn ghost dark" data-showall>Pokaż wszystkie aktualności</button></p>' : ''}</div>`,
  cennik: S => {
    const cats = [...new Set(vis(S.cennik).map(x => x.cat || 'Cennik'))];
    return `<div class="wrap">${cats.length ? cats.map(c => `<div class="tbl"><table><caption>${esc(c)}</caption><thead><tr><th scope="col">Pozycja</th><th scope="col">Czas</th><th scope="col">Cena</th></tr></thead><tbody>${vis(S.cennik).filter(x => (x.cat || 'Cennik') === c).map(x => `<tr><th scope="row">${T(S, 'cennik', x, 'name')}${x.extra ? `<small>${esc(x.extra)}</small>` : ''}</th><td>${esc(x.time)}</td><td data-f="cennik.${x.id}.price">${esc(LANG === 'en' ? String(x.price).replace(/^od\b/i, 'from') : x.price)}</td></tr>`).join('')}</tbody></table></div>`).join('') : '<p>[CENNIK DO UZUPEŁNIENIA]</p>'}<p class="note" data-f="cennikNote">${inl(S.cennikNote)}</p></div>`;
  },
  realizacje: S => {
    const g = shots(S), cats = [...new Set(g.map(x => x.cat).filter(Boolean))];
    return `<div class="wrap">${cats.length > 1 ? `<div class="filters" role="group" aria-label="Kategorie zdjęć"><button aria-pressed="true" data-cat="">${u('Wszystkie')}</button>${cats.map(c => `<button aria-pressed="false" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}<ul class="gal">${g.map((x, i) => `<li data-cat="${esc(x.cat)}"${i > 5 ? ' hidden' : ''}><button class="shot" data-lb="${i}" aria-label="Powiększ: ${esc(x.caption)}">${pic(x.img, x.caption, `galeria.${x.id}.img`, 'rvi')}</button>${T(S, 'galeria', x, 'caption', 'p')}</li>`).join('')}</ul>${g.length > 6 ? `<p class="center"><button class="btn ghost dark" data-galmore>${u('Pokaż więcej zdjęć')}</button></p>` : ''}</div>`;
  },
  faq: S => `<div class="wrap">${vis(S.faq).map(x => `<details class="faq">${`<summary>${T(S, 'faq', x, 'q', 'h3')}</summary>`}<div class="rich" data-f="faq.${x.id}.a">${rich(t(S, `faq.${x.id}.a`, x.a))}</div></details>`).join('')}</div>`,
  godziny: S => {
    const d = today(), wd = new Date(d + 'T12:00:00Z').getUTCDay(), sp = vis(S.special).filter(x => x.date >= d && x.date <= addDays(d, 60)).sort((a, b) => a.date.localeCompare(b.date));
    return `<div class="wrap"><p class="center">${badge(S)}</p><div class="tbl"><table class="hrs"><caption class="sr">Tygodniowe godziny otwarcia</caption><tbody>${S.hours.map(h => `<tr${h.d === wd ? ' class="today"' : ''} data-f="hours.${h.d}"><th scope="row">${DNI[h.d]}${h.d === wd ? ' <small>dziś</small>' : ''}</th><td>${h.open ? `${esc(h.from)}–${esc(h.to)}` : u('nieczynne')}</td></tr>`).join('')}</tbody></table></div>${sp.length ? `<h3 class="sub">${u('Zmiany w godzinach')}</h3><ul class="special">${sp.map(x => `<li data-f="special.${x.id}.note"><strong>${fdate(x.date)}</strong> – ${x.closed ? u('nieczynne') : esc(x.from + '–' + x.to)}${x.note ? ` (${esc(x.note)})` : ''}</li>`).join('')}</ul>` : ''}</div>`;
  },
  kontakt: S => {
    const c = S.contact, link = (h, l) => safeUrl(h) ? `<a class="btn ghost dark" href="${esc(h)}" target="_blank" rel="noopener">${l}</a>` : '';
    return `<div class="wrap${S.form.on ? ' two' : ''}"><div><p class="lead" data-f="contact.lead">${inl(t(S, 'contact.lead', c.lead))}</p><p class="bigtel"><a href="${telH(c)}" data-f="contact.phone">${esc(c.phone)}</a></p>${callBtns(S)}<address><strong data-f="company.name">${esc(S.company.name)}</strong><br><span data-f="contact.street">${esc(addr(c))}</span>${c.district ? '<br>' + esc(c.district) : ''}${c.email ? `<br><a href="mailto:${esc(c.email)}" data-f="contact.email">${esc(c.email)}</a>` : ''}<br>Obszar działania: <span data-f="contact.area">${esc(c.area)}</span></address>${socials(S)}<div class="btns">${link(c.messenger, 'Messenger')}${link(c.reviews, 'Opinie o firmie w Google')}</div></div>${S.form.on ? formHtml(S) : ''}</div>`;
  },
  dojazd: S => {
    const c = S.contact, i = S.info, row = (k, l) => i[k] ? `<dt>${l}</dt><dd data-f="info.${k}">${inl(t(S, 'info.' + k, i[k]))}</dd>` : '';
    return `<div class="wrap two"><div class="map"><iframe title="Mapa dojazdu do Jur-met" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" src="https://www.google.com/maps?q=${encodeURIComponent(addr(c))}&z=14&output=embed"></iframe></div><div><dl class="info">${row('pickup', 'Odbiór i wysyłka')}${row('parking', 'Parking')}${row('payment', 'Płatności')}${row('access', 'Dostępność')}${row('rules', 'Zasady')}</dl><a class="btn sec" href="${esc(mapH(c))}" target="_blank" rel="noopener">Wyznacz trasę do Jur-met w Mapach Google</a></div></div>`;
  }
};
const fill = (S, s) => s.replace('{firma}', S.company.name).replace('{adres}', addr(S.contact)).replace('{nip}', S.company.nip).replace('{telefon}', S.contact.phone).replace('{email}', S.company.rodoEmail);
function formHtml(S) {
  return `<form class="form" id="formularz" novalidate><h3>Formularz zapytania</h3><label>Imię<input name="imie" autocomplete="given-name" required maxlength="80"></label><label>Telefon lub e-mail<input name="kontakt" required maxlength="120"></label><label>Wiadomość<textarea name="wiadomosc" rows="5" required maxlength="3000"></textarea></label><label>Materiał i liczba sztuk (opcjonalnie)<input name="material" maxlength="200"></label><label class="hp" aria-hidden="true">Firma<input name="firma_www" tabindex="-1" autocomplete="off"></label>${S.form.turnstile ? `<div class="cf-turnstile" data-sitekey="${esc(S.form.turnstile)}"></div>` : ''}<button class="btn pri">Wyślij zapytanie</button><p class="formmsg" role="status"></p><p class="clause">${esc(fill(S, S.company.clause))} <a href="#polityka">Pełna polityka prywatności</a>.</p></form>`;
}
const sectionShown = (S, s) => s.visible && (s.id !== 'promocje' || live(S.promocje).length) && (s.id !== 'aktualnosci' || live(S.aktualnosci).length);
function renderHero(S) {
  const sl = vis(S.slides).filter(x => !x.imgOff);
  return `<div class="slides" aria-roledescription="karuzela">${sl.map((x, i) => `<div class="slide${i ? '' : ' act'}">${pic(x.img, x.caption, `slides.${x.id}.img`, 'full', !i)}</div>`).join('')}</div><div class="wrap heroin"><p class="kicker" data-f="hero.kicker">${inl(t(S, 'hero.kicker', S.hero.kicker))}</p><h1 data-f="hero.title">${inl(t(S, 'hero.title', S.hero.title))}</h1><p class="lead" data-f="hero.lead">${inl(t(S, 'hero.lead', S.hero.lead))}</p>${callBtns(S)}<p>${hoursLine(S)}</p><ul class="atuty">${vis(S.atuty).map(x => `<li>${T(S, 'atuty', x, 'title', 'strong')}${T(S, 'atuty', x, 'desc')}</li>`).join('')}</ul></div>${sl.length > 1 ? `<div class="dots">${sl.map((x, i) => `<button aria-label="Zdjęcie ${i + 1}" aria-current="${!i}" data-dot="${i}"><i></i></button>`).join('')}<button data-pause aria-label="Zatrzymaj pokaz zdjęć">❚❚</button></div>` : ''}`;
}
const renderSection = (S, s) => `<section id="${s.id}" class="sec s-${s.id}" aria-labelledby="h-${s.id}">${head(S, s)}${BODY[s.id](S)}</section>`;
const renderMain = S => `<section id="start" class="hero" aria-label="Pierwszy ekran">${renderHero(S)}</section>` + S.sections.filter(s => sectionShown(S, s)).map(s => renderSection(S, s)).join('');
const renderNav = S => S.sections.filter(s => sectionShown(S, s) && s.inMenu).map(s => `<li><a href="#${s.id}">${esc(t(S, `sec.${s.id}.label`, s.label))}</a></li>`).join('') + '<li class="ink" aria-hidden="true"></li>';
const renderLang = S => { const l = S.languages.filter(x => x.on); return l.length > 1 ? l.map(x => `<button data-lang="${esc(x.code)}" aria-pressed="${x.code === LANG}" aria-label="${esc(x.name)}">${esc(x.code.toUpperCase())}</button>`).join('') : ''; };
function renderFooter(S) {
  const c = S.contact;
  return `<div class="wrap foot"><div><img src="assets/logo-jur-met-ciemne-tlo.svg" alt="Logo Jur-met Jakub Jurkowski" width="258" height="100" loading="lazy"><p data-f="hero.footer">${inl(t(S, 'hero.footer', S.hero.footer))}</p>${socials(S)}</div><address><strong>${esc(S.company.name)}</strong><br>${esc(addr(c))}<br><a href="${telH(c)}">${esc(c.phone)}</a><br><a href="${esc(mapH(c))}" target="_blank" rel="noopener">Jur-met na Mapach Google</a></address><div><p>Obróbka metali dla Wschowy, Leszna, Głogowa, Sławy i woj. lubuskiego. Części na zamówienie wysyłamy w całej Polsce.</p><p><a href="#polityka">${u('Polityka prywatności')}</a><br><button class="linkbtn" data-admin>Panel administratora</button></p><p class="by">Wykonanie: <a href="https://stronyaiwroclaw.pl" rel="noopener">Strony AI Wrocław</a></p></div></div><div class="wrap madeby"><a href="https://stronyaiwroclaw.pl" target="_blank" rel="noopener"><img src="assets/strony-ai-wroclaw.webp" alt="Strony AI Wrocław – strony, które budują wizerunek. Przejdź na stronyaiwroclaw.pl" width="1000" height="380" loading="lazy"></a></div>`;
}
const renderPolicy = S => rich(fill(S, S.company.policy));
const renderFloat = S => `<a href="${telH(S.contact)}" class="fcall">${ico('tel')}<span>Zadzwoń</span></a>${digits(S.contact.whatsapp) ? `<a href="${waH(S.contact)}" target="_blank" rel="noopener" class="fwa">${ico('wa')}<span>WhatsApp</span></a>` : ''}${S.contact.sms ? `<a href="sms:+${digits(S.contact.phone)}" class="fsms">${ico('sms')}<span>SMS</span></a>` : ''}`;
function jsonLd(S) {
  const c = S.contact, base = S.seo.domain.replace(/\/$/, '') + '/';
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const biz = { '@type': 'LocalBusiness', '@id': base + '#firma', name: S.company.name, url: base, slogan: S.hero.footer, description: S.seo.desc, telephone: c.phone, image: base + 'assets/og-image.png', logo: base + 'assets/logo-jur-met.svg', foundingDate: '2018', address: { '@type': 'PostalAddress', streetAddress: c.street, postalCode: c.zip, addressLocality: c.city, addressCountry: 'PL' }, areaServed: { '@type': 'Country', name: 'Polska' }, hasMap: mapH(c), openingHoursSpecification: S.hours.filter(h => h.open).map(h => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: days[h.d], opens: h.from, closes: h.to })), sameAs: [c.facebook, c.instagram, c.google].filter(safeUrl) };
  if (c.email) biz.email = c.email;
  const g = [biz, { '@type': 'WebSite', url: base, name: S.company.name, inLanguage: 'pl-PL' }];
  const f = S.sections.find(s => s.id === 'faq');
  if (f.visible && vis(S.faq).length) g.push({ '@type': 'FAQPage', mainEntity: vis(S.faq).map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a.replace(/\*/g, '') } })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
}
