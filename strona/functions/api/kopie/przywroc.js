import { json, handle, csrf, auth, body, kvGet, saveData, HttpError } from '../../_lib.js';
export const onRequestPost = handle(async ctx => {
  csrf(ctx.request); await auth(ctx);
  const { id } = await body(ctx.request, 500);
  const data = /^\d+$/.test(id) && await kvGet(ctx.env, 'kopia:' + id, 'json');
  if (!data) throw new HttpError(404, 'Nie znaleziono kopii.');
  await saveData(ctx.env, data);
  return json({ data });
});
