/* 會費：學生登記、查進度。跑在 Vercel。
   不用登入。查自己的紀錄要學號加登記碼，只有學號查不到，避免別人亂查。 */
import { createHmac, randomInt } from 'node:crypto';
import { Fail, bad, body, fail, json } from './_auth.mjs';
import { FEE, dbUrl, settings, sql, today } from './_fee.mjs';

const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const newCode = () => Array.from({ length: 8 }, () => ABC[randomInt(ABC.length)]).join('');
const SID = /^[0-9A-Z]{6,12}$/;
const sid = v => { v = String(v ?? '').trim().toUpperCase(); if (!SID.test(v)) bad('學號不對，請檢查一次。'); return v; };
const code = v => String(v ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 12);

/* 每個網路位址每小時的次數上限。校園網路共用位址，所以放得比較寬。位址只存雜湊，兩天後清掉 */
async function limit(req, what, max) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || '-';
  const k = what + createHmac('sha256', dbUrl()).update(ip).digest('base64url').slice(0, 22);
  const [r] = await sql(`insert into fee_hits (k, h, n) values ($1, date_trunc('hour', now()), 1) on conflict (k, h) do update set n = fee_hits.n + 1 returning n`, [k]);
  if (r.n === 1) await sql(`delete from fee_hits where h < now() - interval '2 days'`);
  if (r.n > max) throw new Fail(429, 'many', '這個網路的操作太頻繁了，請過一小時再試。');
}

/* 給學生看的樣子。財務部的備註不給 */
const DAY = c => `to_char(${c} at time zone 'Asia/Taipei', 'YYYY-MM-DD') as ${c}`;
const COLS = `code, term, sid, name, who, plan, size, mates, off, full_price, due, status, receipt, paid, ${DAY('paid_at')}, refund, ${DAY('refund_at')}, ${DAY('created_at')}`;
async function show(o) {
  const s = await settings();
  return { order: o, cash: s.cash };
}
async function mine(b, req) {
  await limit(req, 'f', 400);
  const [o] = await sql(`select ${COLS} from fee_orders where sid = $1 and code = $2`, [sid(b.sid), code(b.code)]);
  if (!o) throw new Fail(404, 'none', '找不到這筆登記，請檢查學號和登記碼。');
  return o;
}

const OPS = {
  async join(b, req) {
    const s = await settings();
    if (!s.open) throw new Fail(409, 'closed', '現在不在繳費期間，沒辦法登記。');
    if (b.web) bad('資料不對。'); /* 真人看不到的欄位，填了就是機器人 */
    const key = String(b.key || ''); if (!/^[\w-]{20,60}$/.test(key)) bad('資料不對，請重新整理再試。');
    const [had] = await sql(`select ${COLS} from fee_orders where key = $1`, [key]);
    if (had) return show(had); /* 網路斷掉重送，不會多一筆 */
    const id = sid(b.sid), name = String(b.name ?? '').trim().replace(/\s+/g, ' ');
    if (!name || name.length > 60) bad('請填姓名。');
    const size = Number(b.size), off = b.off === null ? null : Number(b.off);
    if (![0, 1, 2].includes(size) || !(off === 0 || FEE.cuts.some(c => c[2] === off))) bad('方案不對，請重新選一次。');
    const q = FEE.quote(b.who, b.plan, size, off); if (!q) bad('方案不對，請重新選一次。');
    if (off === null && (b.plan !== 'term' || size)) bad('方案不對，請重新選一次。');
    if (q.due !== (b.due ?? null)) throw new Fail(409, 'price', '會費剛剛更新了，請重新整理，確認新的金額。');
    if (size === 2 && !s.group) bad('團購人數還沒公布，請先私訊系學會。');
    const mates = (Array.isArray(b.mates) ? b.mates.slice(0, 60) : []).map(sid);
    if (mates.length !== [0, 1, s.group - 1][size]) bad('同行同學的學號還沒填完。');
    if (new Set([id, ...mates]).size !== mates.length + 1) bad('學號重複了，每個人只能填一次。');
    await limit(req, 'j', 200);
    for (let i = 0; ; i++) {
      try {
        const [o] = await sql(`insert into fee_orders (key, code, term, sid, name, who, plan, size, mates, off, full_price, due) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) on conflict (key) do update set key = excluded.key returning ${COLS}`,
          [key, newCode(), s.term, id, name, b.who, b.plan, size, mates, off, q.full, q.due]);
        return show(o);
      } catch (e) { if (e.pg !== '23505' || i > 3) throw e; }
    }
  },
  async find(b, req) { return show(await mine(b, req)); },
  /* 還沒付錢可以自己取消 */
  async drop(b, req) {
    const o = await mine(b, req);
    const [n] = await sql(`update fee_orders set status = 'void' where code = $1 and status = 'new' returning ${COLS}`, [o.code]);
    if (!n) throw new Fail(409, 'moved', '這筆已經在處理，要取消請私訊系學會。');
    return show(n);
  }
};

export async function GET() {
  if (!dbUrl()) return json({ ready: false });
  try {
    const s = await settings();
    return json({ ready: true, today: today(), term: s.term, start: s.start, until: s.until, open: s.open, group: s.group, cash: s.cash });
  } catch (e) { return fail(e); }
}
export async function POST(req) {
  try {
    if (!dbUrl()) throw new Fail(503, 'setup', '線上登記還沒開通。');
    const b = await body(req);
    if (!b || !Object.hasOwn(OPS, b.op)) bad('不知道要做什麼。');
    return json({ ok: true, ...(await OPS[b.op](b, req)) });
  } catch (e) { return fail(e); }
}
