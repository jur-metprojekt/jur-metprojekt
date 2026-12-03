/* Działa tylko po włączeniu formularza w panelu. Zmienne: RESEND_API_KEY, CONTACT_TO, CONTACT_FROM, opcjonalnie TURNSTILE_SECRET.
   Treści wiadomości nie są zapisywane ani logowane. */
import { json, handle, csrf, body, rate, kvGet, limit, HttpError } from '../_lib.js';
export const onRequestPost = handle(async ({ env, request }) => {
  csrf(request);
  const d = await kvGet(env, 'tresci', 'json');
  if (!d?.form?.on) throw new HttpError(404, 'Formularz jest wyłączony.');
  const f = await body(request, 10_000), r = await rate(env, request, 'form', 5, 900);
  if (f.firma_www) return json({ ok: true });
  const s = (k, n) => String(f[k] || '').trim().slice(0, n), name = s('imie', 80), contact = s('kontakt', 120), msg = s('wiadomosc', 3000);
  if (!name || !msg || !(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact) || contact.replace(/\D/g, '').length >= 9)) throw new HttpError(400, 'Prosimy poprawnie uzupełnić pola.');
  if (env.TURNSTILE_SECRET) {
    const v = await limit(fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: f['cf-turnstile-response'] || '' }) }).then(x => x.json()), 6000);
    if (!v.success) throw new HttpError(400, 'Weryfikacja antyspamowa nie powiodła się.');
  }
  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) throw new HttpError(503, 'Wysyłka formularza nie jest skonfigurowana.');
  await r.hit();
  const res = await limit(fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: env.CONTACT_FROM, to: env.CONTACT_TO, subject: 'Zapytanie ze strony Jur-met', text: `Imię: ${name}\nKontakt: ${contact}\nMateriał / ilość: ${s('material', 200)}\n\n${msg}` }) }), 8000);
  if (!res.ok) throw new HttpError(502, 'Nie udało się wysłać wiadomości.');
  return json({ ok: true });
});
