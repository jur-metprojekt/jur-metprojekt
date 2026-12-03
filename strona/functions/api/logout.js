import { json, csrf, logoutCookie } from '../_lib.js';
export const onRequestPost = ({ request }) => { try { csrf(request); } catch { return json({ error: 'Żądanie odrzucone.' }, 403); } return json({ ok: true }, 200, { 'Set-Cookie': logoutCookie() }); };
