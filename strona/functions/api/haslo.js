import { json, handle, csrf, auth, body, rate, verify, makeHash, kvPut, session, HttpError } from '../_lib.js';
export const onRequestPost = handle(async ctx => {
  const { env, request } = ctx; csrf(request); const h = await auth(ctx);
  const b = await body(request, 2000), r = await rate(env, request, 'haslo', 5, 900);
  if (!await verify(b.old || '', h)) { await r.hit(); throw new HttpError(401, 'Obecne hasło jest błędne.'); }
  if (String(b.password || '').length < 10 || b.password.length > 200) throw new HttpError(400, 'Nowe hasło musi mieć co najmniej 10 znaków.');
  const n = await makeHash(b.password);
  await kvPut(env, 'auth:hash', n);
  return json({ ok: true }, 200, { 'Set-Cookie': await session(env, n) });
});
