import { json, handle, auth, kvGet } from '../../_lib.js';
export const onRequestGet = handle(async ctx => { await auth(ctx); return json({ copies: (await kvGet(ctx.env, 'kopie', 'json') || []).map(id => ({ id })) }); });
