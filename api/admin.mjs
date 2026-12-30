/* 後台的伺服器端，跑在 Vercel。登入、權限、寫檔都在這裡檢查，網頁上的檢查只是方便。
   要設定的環境變數（放在 Vercel，不要寫進這個公開的 repo）：
     ADMIN_EMAIL       唯一可以登入的 Google 帳號
     GOOGLE_CLIENT_ID  Google 登入的用戶端編號
     GITHUB_TOKEN      只能改這個 repo 內容的 GitHub 權杖
   發布就是在 main 加一筆 commit，Vercel 看到後自動更新網站。 */
import { createHmac, createPublicKey, randomBytes, timingSafeEqual, verify } from 'node:crypto';
import vm from 'node:vm';

const env = k => (process.env[k] || '').trim();
const REPO = 'stust-csiesa/csiesa-website', branch = () => env('ADMIN_BRANCH') || 'main';
const FILES = { news: ['data/news.js', 'NEWS', '公告'], events: ['data/events.js', 'EVENTS', '活動'] }, TRASH = 'data/trash.json';
const NEED = ['ADMIN_EMAIL', 'GOOGLE_CLIENT_ID', 'GITHUB_TOKEN'];
const COOKIE = '__Host-csiesa-admin', DAYS = 7;

class Fail extends Error { constructor(status, code, msg) { super(msg); this.status = status; this.code = code; } }
const bad = m => { throw new Fail(400, 'bad', m); };
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });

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
async function whoIs(token) {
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
const cookie = (v, age) => ({ 'set-cookie': `${COOKIE}=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}` });
const issue = () => { const v = `${Date.now() + DAYS * 864e5}.${randomBytes(9).toString('base64url')}`; return cookie(`${v}.${sign(v)}`, DAYS * 86400); };
function signedIn(req) {
  const v = (req.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
  const i = v?.lastIndexOf('.'); if (!(i > 0)) return false;
  const a = Buffer.from(v.slice(i + 1)), b = Buffer.from(sign(v.slice(0, i)));
  return a.length === b.length && timingSafeEqual(a, b) && Number(v.split('.')[0]) > Date.now();
}

/* ── GitHub ── */
async function gh(path, body, method = body ? 'POST' : 'GET', raw = false) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/${path}`, { method, body: body && JSON.stringify(body), cache: 'no-store', headers: { authorization: `Bearer ${env('GITHUB_TOKEN')}`, accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'content-type': 'application/json', 'user-agent': 'csiesa-website-admin', 'x-github-api-version': '2022-11-28' } });
  if (r.ok) return raw ? r.text() : r.json();
  if (raw && r.status === 404) return null;
  console.error('github', method, path, r.status, (await r.text()).slice(0, 300));
  if (r.status === 401) throw new Fail(502, 'token', 'GitHub 權杖過期或失效了，要換一組新的才能發布。');
  if (r.status === 403 || r.status === 404) throw new Fail(502, 'token', 'GitHub 權杖沒有修改這個網站的權限，請確認有選到 csiesa-website 並開啟 Contents 的讀寫。');
  throw Object.assign(new Fail(502, 'github', 'GitHub 暫時沒有回應，內容還在，請稍後再按一次。'), { gh: r.status });
}
const head = async () => (await gh(`git/ref/heads/${branch()}`)).object.sha;
const file = (p, ref) => gh(`contents/${p}?ref=${ref}`, null, 'GET', true);
function parse(src, name) {
  const box = { window: {} };
  vm.runInNewContext(src, box, { timeout: 500 });
  const v = JSON.parse(JSON.stringify(box.window[name] ?? null));
  if (!Array.isArray(v)) throw new Fail(500, 'data', '網站上的資料檔格式有誤，請先修好再發布。');
  return v;
}
/* 寫回跟手寫一樣的格式，在 GitHub 上也看得懂。最前面的欄位說明原封不動 */
function dump(src, name, list) {
  const top = src.slice(0, src.indexOf(`window.${name}`)), q = v => JSON.stringify(v);
  const val = v => Array.isArray(v) ? (v.length ? `[\n${v.map(x => `    ${Array.isArray(x) ? `[${x.map(q).join(', ')}]` : q(x)}`).join(',\n')}\n  ]` : '[]') : q(v);
  return `${top}window.${name} = [\n${list.map(o => `{\n${Object.entries(o).map(([k, v]) => `  ${k}: ${val(v)}`).join(',\n')}\n},\n`).join('')}];\n`;
}
async function read() {
  const ref = await head();
  const [n, e, t] = await Promise.all([file(FILES.news[0], ref), file(FILES.events[0], ref), file(TRASH, ref)]);
  return { ref, src: { news: n, events: e }, news: parse(n, 'NEWS'), events: parse(e, 'EVENTS'), trash: t ? JSON.parse(t) : [] };
}

/* ── 檢查內容 ── */
const str = (v, max, what, need) => { v = typeof v === 'string' ? v.trim() : ''; if (need && !v) bad(`還沒填${what}。`); if (v.length > max) bad(`${what}太長了，最多 ${max} 個字。`); return v; };
const day = (v, what, need) => { v = str(v, 10, what, need); if (v && (!/^\d{4}-\d\d-\d\d$/.test(v) || isNaN(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v)) bad(`${what}的日期不對。`); return v; };
function url(v, what, inner) {
  v = str(v, 1000, what);
  if (!v || (inner && /^[a-z0-9-]+\.html(#[\w-]*)?$/i.test(v))) return v;
  try { const u = new URL(v); decodeURI(v); if (/^https?:$/.test(u.protocol) && /\./.test(u.hostname)) return v; } catch {}
  return bad(`${what}要是完整的網址，例如 https://forms.gle/…`);
}
const ID = /^[A-Za-z0-9][\w-]{0,59}$/, IMG = /^img\/[\w./-]+\.(webp|jpg|jpeg|png)$/i, UP = /^blob:([0-9a-f]{40})\.(webp|jpg)$/;
function clean(kind, x, add) {
  if (!x || typeof x !== 'object') bad('內容是空的。');
  if (!ID.test(x.id || '')) bad('代號不對，請重新整理再試。');
  const image = v => {
    if (typeof v !== 'string') bad('圖片不對。');
    const m = v.match(UP);
    if (m) { const p = `img/up/${x.id}-${m[1].slice(0, 10)}.${m[2]}`; add.push({ path: p, mode: '100644', type: 'blob', sha: m[1] }); return p; }
    if (!IMG.test(v) || v.includes('..')) bad('圖片不對。');
    return v;
  };
  if (kind === 'news') return {
    id: x.id, date: day(x.date, '日期', true), cat: str(x.cat, 12, '分類', true), pin: x.pin === true || undefined,
    title: str(x.title, 80, '標題', true),
    body: (Array.isArray(x.body) ? x.body : []).slice(0, 60).map(p => str(p, 3000, '內文')).filter(Boolean),
    links: (Array.isArray(x.links) ? x.links : []).slice(0, 8).map(l => [str(l?.[0], 40, '按鈕文字', true), url(l?.[1], '按鈕網址', true) || bad('還沒填按鈕網址。')])
  };
  const o = {
    id: x.id, title: str(x.title, 60, '活動名稱', true), start: day(x.start, '開始', true), end: day(x.end, '結束'), time: str(x.time, 40, '時間'),
    place: str(x.place, 60, '地點', true), poster: x.poster ? image(x.poster) : 'img/poster-none.webp',
    form: url(x.form, '報名表單'), formClose: day(x.formClose, '報名截止'), host: str(x.host, 40, '主辦', true),
    photos: (Array.isArray(x.photos) ? x.photos : []).slice(0, 12).map(image), text: str(x.text, 1500, '活動介紹', true)
  };
  if (o.end && o.end < o.start) bad('結束日期比開始日期早。');
  if (o.end === o.start) o.end = '';
  return o;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* 改好之後一次寫進去；同時有別人推新版就重讀一次再套用 */
async function commit(fn) {
  for (let i = 0; ; i++) {
    const d = await read(), { files, message } = fn(d);
    const base = await gh(`git/commits/${d.ref}`);
    const tree = await gh('git/trees', { base_tree: base.tree.sha, tree: files });
    const c = await gh('git/commits', { message, tree: tree.sha, parents: [d.ref] });
    try { await gh(`git/refs/heads/${branch()}`, { sha: c.sha, force: false }, 'PATCH'); } catch (e) { if (i < 3 && (e.gh === 422 || e.gh === 409)) continue; throw e; }
    /* check：網頁拿這份去比對正式網站，一樣就代表更新上線了 */
    const f = files.find(x => x.path.endsWith('.js'));
    return { news: d.news, events: d.events, trash: d.trash, check: { path: f.path, text: f.content } };
  }
}
const put = (path, content) => ({ path, mode: '100644', type: 'blob', content });
const kindOf = k => Object.hasOwn(FILES, k) ? FILES[k] : bad('不知道要改什麼。');
const write = (d, kind) => { const [path, name] = FILES[kind]; return put(path, dump(d.src[kind], name, d[kind])); };
const moved = () => { throw new Fail(409, 'moved', '這一則剛剛在別的地方被改過。請重新整理，看過最新內容再改；你打的字還留在草稿裡。'); };

const OPS = {
  async image({ data }) {
    const b = Buffer.from(String(data || ''), 'base64');
    if (b.length > 3.2e6) bad('圖片太大了。');
    const ext = b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' ? 'webp' : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'jpg' : bad('這不是可以用的圖片。');
    const r = await gh('git/blobs', { content: b.toString('base64'), encoding: 'base64' });
    return { ref: `blob:${r.sha}.${ext}` };
  },
  save({ kind, item, was }) {
    const label = kindOf(kind)[2];
    const pics = [], next = clean(kind, item, pics);
    return commit(d => {
      const L = d[kind], i = L.findIndex(x => x.id === next.id);
      if (was ? i < 0 || !same(L[i], was) : i >= 0) moved();
      const o = { ...(L[i] || {}), ...next };
      for (const k of Object.keys(o)) if (o[k] === undefined || o[k] === '' || (Array.isArray(o[k]) && !o[k].length && k !== 'body')) delete o[k];
      if (i < 0) L.unshift(o); else L[i] = o;
      return { files: [...pics, write(d, kind)], message: `${label}：${i < 0 ? '新增' : '修改'}「${o.title}」` };
    });
  },
  remove({ kind, id, was }) {
    const label = kindOf(kind)[2];
    return commit(d => {
      const i = d[kind].findIndex(x => x.id === id);
      if (i < 0 || !same(d[kind][i], was)) moved();
      const [o] = d[kind].splice(i, 1);
      d.trash.unshift({ kind, at: new Date().toISOString(), item: o }); d.trash.length = Math.min(d.trash.length, 50);
      return { files: [write(d, kind), put(TRASH, JSON.stringify(d.trash, null, 1) + '\n')], message: `${label}：刪除「${o.title}」` };
    });
  },
  restore({ kind, id, at }) {
    const label = kindOf(kind)[2];
    return commit(d => {
      const i = d.trash.findIndex(x => x.kind === kind && x.item.id === id && x.at === at);
      if (i < 0 || d[kind].some(x => x.id === id)) moved();
      const [{ item }] = d.trash.splice(i, 1);
      d[kind].unshift(item);
      return { files: [write(d, kind), put(TRASH, JSON.stringify(d.trash, null, 1) + '\n')], message: `${label}：救回「${item.title}」` };
    });
  }
};

export async function GET(req) {
  const missing = NEED.filter(k => !env(k));
  if (missing.length) return json({ missing });
  if (!signedIn(req)) return json({ client: env('GOOGLE_CLIENT_ID') });
  try { const { news, events, trash } = await read(); return json({ ok: true, news, events, trash }); } catch (e) { return fail(e); }
}
export async function POST(req) {
  try {
    if (NEED.some(k => !env(k))) throw new Fail(503, 'setup', '後台還沒開通。');
    const o = req.headers.get('origin'), host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    let from = ''; try { from = new URL(o).host; } catch {}
    if (!from || from !== host || !(req.headers.get('content-type') || '').startsWith('application/json')) throw new Fail(403, 'origin', '請從後台頁面操作。');
    let b; try { b = await req.json(); } catch { bad('資料沒有傳完整，請再試一次。'); }
    if (b?.op === 'login') { await whoIs(b.credential); return json({ ok: true }, 200, issue()); }
    if (b?.op === 'logout') return json({ ok: true }, 200, cookie('', 0));
    if (!signedIn(req)) throw new Fail(401, 'login', '登入過期了，請重新登入。你打的字還留在草稿裡。');
    if (!Object.hasOwn(OPS, b?.op)) bad('不知道要做什麼。');
    return json({ ok: true, ...(await OPS[b.op](b)) });
  } catch (e) { return fail(e); }
}
function fail(e) {
  if (e instanceof Fail) return json({ error: e.message, code: e.code }, e.status);
  console.error(e);
  return json({ error: '後台出了點問題，請稍後再試。', code: 'server' }, 500);
}
