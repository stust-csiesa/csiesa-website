/* 後台共用：登入、權限、回應格式。檔名底線開頭，Vercel 不會把它當成網址。
   環境變數的說明在 admin.mjs 最上面。 */
import { createHmac, createPublicKey, randomBytes, timingSafeEqual, verify } from 'node:crypto';

export const env = k => (process.env[k] || '').trim();
export const NEED = ['ADMIN_EMAIL', 'GOOGLE_CLIENT_ID', 'GITHUB_TOKEN'];
const COOKIE = '__Host-csiesa-admin', DAYS = 7;

export class Fail extends Error { constructor(status, code, msg) { super(msg); this.status = status; this.code = code; } }
export const bad = m => { throw new Fail(400, 'bad', m); };
export const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });

/* ── 登入 ── */
let keys = null, keysAt = 0;
async function googleKey(kid) {
  const get = async () => { const r = await fetch('https://www.googleapis.com/oauth2/v3/certs'); if (!r.ok) throw new Fail(502, 'google', '連不上 Google，請稍後再試。'); keys = (await r.json()).keys; keysAt = Date.now(); };
  if (!keys || Date.now() - keysAt > 36e5) await get();
  let k = keys.find(x => x.kid === kid);
  if (!k && Date.now() - keysAt > 6e4) { await get(); k = keys.find(x => x.kid === kid); }
  return k;
}
const part = s => JSON.parse(Buffer.from(s, 'base64url').toString());
export async function whoIs(token) {
  const no = () => { throw new Fail(401, 'login', '登入沒有成功，請再試一次。'); };
  const [h, p, s, more] = String(token || '').split('.');
  if (!s || more !== undefined) no();
  let head, c;
  try { head = part(h); c = part(p); } catch { no(); }
  if (head.alg !== 'RS256') no();
  const k = await googleKey(head.kid); if (!k) no();
  if (!verify('RSA-SHA256', Buffer.from(`${h}.${p}`), createPublicKey({ key: k, format: 'jwk' }), Buffer.from(s, 'base64url'))) no();
  const t = Date.now() / 1000;
  if (c.aud !== env('GOOGLE_CLIENT_ID') || !['accounts.google.com', 'https://accounts.google.com'].includes(c.iss) || !(c.exp > t - 30) || c.nbf > t + 60) no();
  if (c.email_verified !== true || String(c.email).toLowerCase() !== env('ADMIN_EMAIL').toLowerCase()) throw new Fail(403, 'who', '這個 Google 帳號不是管理員。請改用系學會的帳號登入。');
}
/* 登入憑證用 GitHub 權杖推出來的金鑰簽名：換權杖或換管理員信箱，舊的登入全部失效 */
const sign = v => createHmac('sha256', createHmac('sha256', env('GITHUB_TOKEN')).update('csiesa-admin-session').digest()).update(`${v}|${env('ADMIN_EMAIL').toLowerCase()}|${env('GOOGLE_CLIENT_ID')}`).digest('base64url');
export const cookie = (v, age) => ({ 'set-cookie': `${COOKIE}=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}` });
export const issue = () => { const v = `${Date.now() + DAYS * 864e5}.${randomBytes(9).toString('base64url')}`; return cookie(`${v}.${sign(v)}`, DAYS * 86400); };
export function signedIn(req) {
  const v = (req.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
  const i = v?.lastIndexOf('.'); if (!(i > 0)) return false;
  const a = Buffer.from(v.slice(i + 1)), b = Buffer.from(sign(v.slice(0, i)));
  return a.length === b.length && timingSafeEqual(a, b) && Number(v.split('.')[0]) > Date.now();
}

/* 只收自己網站送來的 JSON */
export async function body(req) {
  const o = req.headers.get('origin'), host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  let from = ''; try { from = new URL(o).host; } catch {}
  if (!from || from !== host || !(req.headers.get('content-type') || '').startsWith('application/json')) throw new Fail(403, 'origin', '請從系學會網站操作。');
  try { return await req.json(); } catch { bad('資料沒有傳完整，請再試一次。'); }
}
export function fail(e) {
  if (e instanceof Fail) return json({ error: e.message, code: e.code }, e.status);
  console.error(e);
  return json({ error: '後台出了點問題，請稍後再試。', code: 'server' }, 500);
}
