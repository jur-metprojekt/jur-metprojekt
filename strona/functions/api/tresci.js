import { json, handle, kvGet, csrf, auth, body, saveData, HttpError } from '../_lib.js';
export const onRequestGet = handle(async ({ env }) => json({ data: await kvGet(env, 'tresci', 'json') }));
export const onRequestPut = handle(async ctx => {
  csrf(ctx.request); await auth(ctx);
  const { data } = await body(ctx.request, 2_000_000);
  if (!data || data.v !== 1 || !Array.isArray(data.sections)) throw new HttpError(400, 'Niepoprawne dane.');
  await saveData(ctx.env, data);
  return json({ ok: true });
});
