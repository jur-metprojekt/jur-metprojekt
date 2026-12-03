import { handle, kvGet, HttpError } from '../../_lib.js';
export const onRequestGet = handle(async ({ env, params }) => {
  if (!/^[0-9a-f-]{36}$/.test(params.id)) throw new HttpError(404, 'Brak zdjęcia.');
  const b = await kvGet(env, 'zdjecie:' + params.id, 'arrayBuffer');
  if (!b) throw new HttpError(404, 'Brak zdjęcia.');
  return new Response(b, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
});
