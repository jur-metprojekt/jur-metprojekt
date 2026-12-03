import { json, handle, csrf, auth, body, kvPut, HttpError } from '../../_lib.js';
export const onRequestPost = handle(async ctx => {
  csrf(ctx.request); await auth(ctx);
  const { data } = await body(ctx.request, 3_000_000);
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(data || '');
  if (!m || !m[1].startsWith('/9j/')) throw new HttpError(400, 'Dozwolone są tylko zdjęcia JPEG.');
  const id = crypto.randomUUID();
  await kvPut(ctx.env, 'zdjecie:' + id, Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)));
  return json({ url: '/api/zdjecia/' + id });
});
