export const json = (d, status = 200, h = {}) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...h } });
export class HttpError extends Error { constructor(s, m) { super(m); this.status = s; } }
/* każde żądanie czeka tylko na własne zapytania; brak wspólnych obietnic w module */
export function limit(p, ms = 5000) {
  let id;
  return Promise.race([p, new Promise((_, no) => id = setTimeout(() => no(new HttpError(503, 'Serwer chwilowo nie odpowiada — spróbuj ponownie.')), ms))]).finally(() => clearTimeout(id));
}
export const handle = fn => async ctx => {
  try { if (!ctx.env.TRESCI) throw new HttpError(503, 'Brak powiązania KV o nazwie TRESCI.'); return await fn(ctx); }
  catch (e) { return json({ error: e instanceof HttpError ? e.message : 'Błąd serwera — spróbuj ponownie.' }, e.status || 503); }
};
export const kvGet = (env, k, type = 'text') => limit(env.TRESCI.get(k, type));
export const kvPut = (env, k, v, o) => limit(env.TRESCI.put(k, v, o), 8000);
export function csrf(request) {
  const o = request.headers.get('Origin');
  if (request.headers.get('X-CSRF') !== '1' || (o && o !== new URL(request.url).origin)) throw new HttpError(403, 'Żądanie odrzucone.');
}
export async function body(request, max) {
  const t = await limit(request.text(), 8000);
  if (t.length > max) throw new HttpError(413, 'Za duży plik lub zbyt dużo danych.');
  try { const j = JSON.parse(t); if (j && typeof j === 'object') return j; } catch {}
  throw new HttpError(400, 'Niepoprawne dane.');
}
const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function equal(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
async function derive(pass, salt, iter) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, k, 256));
}
export async function makeHash(pass) { const s = crypto.getRandomValues(new Uint8Array(16)); return `pbkdf2$100000$${b64(s)}$${await derive(pass, s, 100000)}`; }
export async function verify(pass, stored) { const [t, i, s, h] = String(stored).trim().split('$'); return t === 'pbkdf2' && equal(await derive(String(pass), unb64(s), +i), h); }
export const LOGIN = 'admin';
/* hash hasła startowego (tylko po stronie serwera); po zmianie w panelu obowiązuje hash z KV */
export const START_HASH = 'pbkdf2$100000$i572zDCFiXTFlQjCVCvAMA==$uiH7S/O8gI90XIAFcckyk3ZZLjaQqVlIaqVoufclPwA=';
export const currentHash = async env => await kvGet(env, 'auth:hash') || START_HASH;
/* klucz sesji tworzy się sam przy pierwszym logowaniu */
async function secret(env) {
  if (env.SESSION_SECRET) return env.SESSION_SECRET;
  let s = await kvGet(env, 'auth:secret');
  if (!s) { s = b64(crypto.getRandomValues(new Uint8Array(32))); await kvPut(env, 'auth:secret', s); }
  return s;
}
async function sign(env, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(await secret(env)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
const cookie = (v, age) => `jm_sesja=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
export const logoutCookie = () => cookie('', 0);
export async function session(env, hash) { const exp = Date.now() + 8 * 36e5; return cookie(`${exp}.${await sign(env, exp + '|' + hash)}`, 8 * 3600); }
export async function auth({ env, request }) {
  const m = /(?:^|;\s*)jm_sesja=(\d+)\.([^;]+)/.exec(request.headers.get('Cookie') || '');
  if (m && +m[1] > Date.now()) { const h = await currentHash(env); if (equal(await sign(env, m[1] + '|' + h), m[2])) return h; }
  throw new HttpError(401, 'Sesja wygasła — proszę zalogować się ponownie.');
}
export async function rate(env, request, name, max, ttl) {
  const k = `rl:${name}:${request.headers.get('CF-Connecting-IP') || 'x'}`, n = +(await kvGet(env, k) || 0);
  if (n >= max) throw new HttpError(429, 'Zbyt wiele prób. Proszę spróbować za 15 minut.');
  return { hit: () => kvPut(env, k, String(n + 1), { expirationTtl: ttl }), clear: () => limit(env.TRESCI.delete(k)) };
}
export async function saveData(env, data) {
  const prev = await kvGet(env, 'tresci');
  if (prev) {
    const list = await kvGet(env, 'kopie', 'json') || [], id = String(Date.now());
    await kvPut(env, 'kopia:' + id, prev);
    const all = [id, ...list];
    await kvPut(env, 'kopie', JSON.stringify(all.slice(0, 10)));
    for (const old of all.slice(10)) await limit(env.TRESCI.delete('kopia:' + old));
  }
  await kvPut(env, 'tresci', JSON.stringify(data));
}
