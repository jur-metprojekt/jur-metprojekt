import { json, handle, csrf, auth, body, rate, verify, currentHash, session, LOGIN, START_HASH, HttpError } from '../_lib.js';
export const onRequestGet = handle(async ctx => { return json({ ok: true, startowe: await auth(ctx) === START_HASH }); });
export const onRequestPost = handle(async ({ env, request }) => {
  csrf(request);
  const { login, password } = await body(request, 2000), r = await rate(env, request, 'login', 5, 900), h = await currentHash(env);
  const ok = await verify(password || '', h);
  if (!ok || String(login || '').trim().toLowerCase() !== LOGIN) { await r.hit(); throw new HttpError(401, 'Błędny login lub hasło.'); }
  await r.clear();
  return json({ ok: true, startowe: h === START_HASH }, 200, { 'Set-Cookie': await session(env, h) });
});
