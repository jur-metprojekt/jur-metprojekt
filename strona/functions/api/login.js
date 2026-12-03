import { json, handle, csrf, auth, body, rate, verify, currentHash, session, HttpError } from '../_lib.js';
export const onRequestGet = handle(async ctx => { await auth(ctx); return json({ ok: true }); });
export const onRequestPost = handle(async ({ env, request }) => {
  csrf(request);
  const { password } = await body(request, 2000), r = await rate(env, request, 'login', 5, 900), h = await currentHash(env);
  if (!await verify(password || '', h)) { await r.hit(); throw new HttpError(401, 'Błędne hasło.'); }
  await r.clear();
  return json({ ok: true }, 200, { 'Set-Cookie': await session(env, h) });
});
