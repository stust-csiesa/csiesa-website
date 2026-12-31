/* 活動的分享網址和行事曆，跑在 Vercel，不用登入也不用環境變數，內容都讀 data/events.js。
     /e/代號        貼到 LINE、Instagram 會顯示那一場的海報和名稱；人點進來就轉到 events.html#代號
     /e/代號.ics    行事曆檔，iPhone 和 Mac 用
     /e/代號.gcal   轉到 Google 日曆的新增畫面 */
globalThis.window ??= globalThis;
await import('../data/events.js');
const SITE = 'https://csiesa-website.vercel.app', NAME = '南臺資工系學會', TZ = 8 * 36e5;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const dot = d => d.replaceAll('-', '.');
const go = to => new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } });

/* 時間欄是給人看的文字，認得出「13:00」或「13:00–16:00」就用，認不出來就當整天 */
export function span(e) {
  const day = d => Date.parse(d + 'T00:00:00Z'), last = e.end || e.start, m = [...String(e.time || '').matchAll(/(\d{1,2})[:：](\d{2})/g)].map(x => (+x[1] * 60 + +x[2]) * 6e4);
  if (!m.length) return { all: true, a: day(e.start), b: day(last) + 864e5 };
  const a = day(e.start) + m[0]; let b = day(last) + (m.length > 1 ? m.at(-1) : m[0] + 36e5);
  if (b <= a) b += 864e5; /* 跨過半夜 */
  return { a: a - TZ, b: b - TZ };
}
const stamp = (t, all) => { const s = new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''); return all ? s.slice(0, 8) : s; };
const about = e => `${e.text}\n\n${SITE}/e/${e.id}`;
/* 一行最多 75 個位元組，中文不能從中間切斷 */
const fold = l => { let r = '', n = 0; for (const c of l) { const k = Buffer.byteLength(c); if (n + k > 73) { r += '\r\n '; n = 1; } r += c; n += k; } return r; };
export function ics(e) {
  const s = span(e), t = v => String(v).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n'), d = s.all ? ';VALUE=DATE' : '';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//STUST CSIE SA//Events//ZH', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:${e.id}@csiesa-website.vercel.app`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART${d}:${stamp(s.a, s.all)}`, `DTEND${d}:${stamp(s.b, s.all)}`, `SUMMARY:${t(e.title)}`, `LOCATION:${t(e.place)}`, `DESCRIPTION:${t(about(e))}`, `URL:${SITE}/e/${e.id}`, 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
export function gcal(e) {
  const s = span(e);
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${stamp(s.a, s.all)}/${stamp(s.b, s.all)}`, details: about(e), location: e.place });
}
function page(e) {
  const t = `${e.title}｜${NAME}`, d = `${dot(e.start)}${e.end ? ' – ' + dot(e.end).slice(5) : ''}${e.time ? ' ' + e.time : ''}，${e.place}。${e.text}`.replace(/\s+/g, ' ').slice(0, 160), u = `${SITE}/e/${e.id}`, to = `/events.html#${e.id}`;
  const img = e.share ? [e.share, '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'] : e.poster && e.poster !== 'img/poster-none.webp' ? [e.poster, ''] : ['img/logo-full.png', ''];
  return `<!doctype html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t)}</title><meta name="description" content="${esc(d)}">
<meta property="og:type" content="website"><meta property="og:locale" content="zh_TW"><meta property="og:site_name" content="${NAME}"><meta property="og:url" content="${esc(u)}">
<meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(d)}">
<meta property="og:image" content="${esc(`${SITE}/${img[0]}`)}">${img[1]}
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#FBF4F1">
<style>body{margin:0;background:#FBF4F1}</style>
<script>{const l=new URLSearchParams(location.search).get('lang');location.replace('/events.html'+(/^[a-z]{2}$/.test(l)?'?lang='+l:'')+'#${e.id}')}</script></head>
<body><noscript><a href="${esc(to)}">${esc(e.title)}</a></noscript></body></html>`;
}
export async function GET(req) {
  const u = new URL(req.url, SITE), [, id, kind] = (u.searchParams.get('id') || u.pathname.split('/').pop()).match(/^([\w-]+)(?:\.(ics|gcal))?$/) || [];
  const e = window.EVENTS.find(x => x.id === id);
  if (!e) return go('/events.html');
  if (kind === 'gcal') return go(gcal(e));
  const h = { 'cache-control': 'public, max-age=0, s-maxage=300', 'x-content-type-options': 'nosniff' };
  if (kind === 'ics') return new Response(ics(e), { headers: { ...h, 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': `inline; filename="${e.id}.ics"` } });
  return new Response(page(e), { headers: { ...h, 'content-type': 'text/html; charset=utf-8' } });
}
/* 有些抓預覽的程式會先只問檔頭 */
export async function HEAD(req) { const r = await GET(req); return new Response(null, { status: r.status, headers: r.headers }); }
