/* 會費對帳。跟公告後台用同一個登入（系學會的 Google 帳號），每個動作都在這裡檢查權限。 */
import { Fail, NEED, bad, body, env, fail, json, signedIn } from './_auth.mjs';
import { BLANK, dbUrl, settings, sql } from './_fee.mjs';

const DAY = c => `to_char(${c} at time zone 'Asia/Taipei', 'YYYY-MM-DD') as ${c}`;
const COLS = `id, code, term, sid, name, who, plan, size, mates, off, full_price, due, status, receipt, paid, ${DAY('paid_at')}, refund, ${DAY('refund_at')}, note, ${DAY('created_at')}`;
const need = () => [...NEED, ...(dbUrl() ? [] : ['DATABASE_URL'])].filter(k => k === 'DATABASE_URL' || !env(k));
const num = (v, max, what) => { const n = Number(v); if (v === '' || v === null || !Number.isInteger(n) || n < 0 || n > max) bad(`${what}要是 0 到 ${max} 的整數。`); return n; };
const text = (v, max) => { v = String(v ?? '').trim(); if (v.length > max) bad(`最多 ${max} 個字。`); return v; };
const date = v => { if (!/^\d{4}-\d\d-\d\d$/.test(v || '') || isNaN(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v) bad('日期不對。'); return v; };
const one = rows => { if (!rows[0]) throw new Fail(409, 'moved', '這筆剛剛在別的地方被改過，已經重新讀取。'); return { order: rows[0] }; };

const OPS = {
  async list({ term }) {
    const s = await settings(), terms = (await sql(`select distinct term from fee_orders order by term desc`)).map(x => x.term);
    if (!terms.includes(s.term)) terms.unshift(s.term);
    const t = terms.includes(term) ? term : s.term;
    return { settings: s, terms, term: t, orders: await sql(`select ${COLS} from fee_orders where term = $1 order by id desc`, [t]) };
  },
  async pay({ id, amount, proof }) {
    const [o] = await sql(`select off, status from fee_orders where id = $1`, [num(id, 1e12, '編號')]);
    if (!o) return one([]);
    if (o.off !== 0 && proof !== true) bad('先看過減免證明，再確認。');
    const n = num(amount, 20000, '金額');
    /* 收據編號：學期加流水號。號碼另外記，作廢的不會再發給別人 */
    return one(await sql(`with n as (insert into fee_settings (k, v) select 'receipt-' || term, '1'::jsonb from fee_orders where id = $1 and status = 'new'
        on conflict (k) do update set v = to_jsonb(fee_settings.v::int + 1) returning v::int as no)
      update fee_orders set status = 'paid', paid = $2, paid_at = now(), due = coalesce(due, $2), receipt = replace(term, '-', '') || '-' || lpad(n.no::text, 4, '0')
      from n where id = $1 and status = 'new' returning ${COLS}`, [id, n]));
  },
  /* 按錯收款。原本的收據編號作廢，記在備註 */
  async unpay({ id }) { return one(await sql(`update fee_orders set status = 'new', note = left(note || case when note = '' then '' else '；' end || '收據 ' || receipt || ' 作廢', 300), paid = null, paid_at = null, receipt = null where id = $1 and status = 'paid' returning ${COLS}`, [num(id, 1e12, '編號')])); },
  async refund({ id, amount }) {
    const n = num(amount, 20000, '退費'); if (!n) bad('退費要大於 0。');
    return one(await sql(`update fee_orders set status = 'refunded', refund = $2, refund_at = now() where id = $1 and status = 'paid' and paid >= $2 returning ${COLS}`, [num(id, 1e12, '編號'), n]));
  },
  async void({ id }) { return one(await sql(`update fee_orders set status = 'void' where id = $1 and status = 'new' returning ${COLS}`, [num(id, 1e12, '編號')])); },
  async reopen({ id }) { return one(await sql(`update fee_orders set status = 'new' where id = $1 and status = 'void' returning ${COLS}`, [num(id, 1e12, '編號')])); },
  async note({ id, note }) { return one(await sql(`update fee_orders set note = $2 where id = $1 returning ${COLS}`, [num(id, 1e12, '編號'), text(note, 300)])); },
  /* 沒付過錢的整筆刪掉；付過的留金額對帳，只清掉個人資料 */
  async forget({ id }) {
    id = num(id, 1e12, '編號');
    const [gone] = await sql(`delete from fee_orders where id = $1 and status in ('new', 'void') returning id`, [id]);
    if (gone) return { gone: id };
    return one(await sql(`update fee_orders set sid = '-', name = '已刪除', mates = '[]', note = '', code = md5(random()::text), key = md5(random()::text) where id = $1 returning ${COLS}`, [id]));
  },
  async settings({ s }) {
    const v = { ...BLANK };
    if (s?.start || s?.until) { v.start = date(s.start); v.until = date(s.until); if (v.until < v.start) bad('截止日比開始日早。'); }
    if (s?.group) { v.group = num(s.group, 60, '團購人數'); if (v.group < 3) bad('團購至少 3 個人。'); }
    v.cash = text(s?.cash, 120);
    await sql(`insert into fee_settings (k, v) values ('main', $1) on conflict (k) do update set v = excluded.v`, [v]);
    return { settings: await settings() };
  }
};

export async function POST(req) {
  try {
    const missing = need(); if (missing.length) return json({ missing });
    const b = await body(req);
    if (!signedIn(req)) throw new Fail(401, 'login', '請先登入後台。');
    if (!b || !Object.hasOwn(OPS, b.op)) bad('不知道要做什麼。');
    return json({ ok: true, ...(await OPS[b.op](b)) });
  } catch (e) { return fail(e); }
}
