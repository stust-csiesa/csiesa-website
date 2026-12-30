/* 會費共用：資料庫、設定、日期。
   資料庫是 Neon Postgres，在 Vercel 的 Storage 開通後會自動有 DATABASE_URL。
   繳費紀錄只存在資料庫，不會進這個公開的 repo。 */
import '../data/fee.js';
import { Fail, env } from './_auth.mjs';

export const FEE = globalThis.FEE;
export const dbUrl = () => env('DATABASE_URL') || env('POSTGRES_URL');

/* 走 Neon 的 HTTPS 介面，跟官方套件 @neondatabase/serverless 同一個端點，這樣不用安裝任何東西 */
async function send(body) {
  const u = dbUrl(), host = new URL(u).hostname.replace(/^[^.]+\./, 'api.');
  let r;
  try { r = await fetch(env('FEE_DB_HTTP') || `https://${host}/sql`, { method: 'POST', headers: { 'content-type': 'application/json', 'Neon-Connection-String': u, 'Neon-Raw-Text-Output': 'true', 'Neon-Array-Mode': 'true' }, body: JSON.stringify(body) }); } catch (e) { console.error('db', e.message); throw new Fail(503, 'db', '資料庫暫時連不上，請稍後再試。'); }
  if (r.ok) return r.json();
  const e = await r.json().catch(() => ({}));
  if (e.code) throw Object.assign(new Error(`db ${e.code} ${e.message}`), { pg: e.code });
  console.error('db', r.status, e.message); throw new Fail(503, 'db', '資料庫暫時連不上，請稍後再試。');
}
/* 值全部走參數，不拼進 SQL */
const INT = new Set([20, 21, 23]), JSONB = new Set([114, 3802]);
const cast = (v, t) => v === null ? null : INT.has(t) ? Number(v) : t === 16 ? v === 't' || v === 'true' : JSONB.has(t) ? JSON.parse(v) : v;
const run = async (query, params = []) => { const r = await send({ query, params: params.map(p => p === null || p === undefined ? null : typeof p === 'object' ? JSON.stringify(p) : String(p)) }); return r.rows.map(x => Object.fromEntries(x.map((v, i) => [r.fields[i].name, cast(v, r.fields[i].dataTypeID)]))); };

const SCHEMA = [
  `create table if not exists fee_settings (k text primary key, v jsonb not null)`,
  `create table if not exists fee_orders (
    id bigint generated always as identity primary key, key text unique not null, code text unique not null, term text not null,
    sid text not null, name text not null, who text not null, plan text not null, size int not null, mates jsonb not null default '[]',
    off int, full_price int not null, due int, status text not null default 'new', receipt text unique, paid int, paid_at timestamptz, refund int, refund_at timestamptz,
    note text not null default '', created_at timestamptz not null default now())`,
  `create index if not exists fee_orders_term on fee_orders (term, id desc)`,
  `create table if not exists fee_hits (k text not null, h timestamptz not null, n int not null, primary key (k, h))`
];
let ready;
const setup = () => ready ||= (async () => {
  for (const q of SCHEMA) for (let i = 0; ; i++) { try { await run(q); break; } catch (e) { if (!e.pg || i > 2) throw e; } }
})().catch(e => { ready = null; throw e; });
export const sql = async (q, p) => { await setup(); return run(q, p); };

/* ── 日期一律用臺灣時間 ── */
export const today = () => new Date(Date.now() + 288e5).toISOString().slice(0, 10);
/* 八月到隔年一月是第一學期 */
export const termOf = d => { const [y, m] = d.split('-').map(Number); return m >= 8 ? `${y - 1911}-1` : m === 1 ? `${y - 1912}-1` : `${y - 1912}-2`; };

export const BLANK = { start: '', until: '', group: null, cash: '' };
export async function settings() {
  const [r] = await sql(`select v from fee_settings where k = 'main'`);
  const s = { ...BLANK, ...(r?.v || {}) }, d = today();
  return { ...s, term: termOf(s.start || d), open: !!s.start && s.start <= d && d <= s.until };
}
