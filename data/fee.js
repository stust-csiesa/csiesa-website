/* 會費。網頁和伺服器都讀這一份，金額只要改這裡。
   price  [個人, 雙人, 團購]，單位元；團購是整團的價格
   group  團購最少、最多幾個人，照舊繳費系統的規則
   cuts   減免，依財務管理辦法第十三條。off 是減幾成（100 = 免繳），null = 由財務部個別核定
   全部收現金。截止日、收款時間在後台的「會費」頁設定，不寫在這裡 */
globalThis.FEE = {
  price: {
    uni:  { term: [300, 500, 1000], year: [500, 800, 1500], life: [2000, 3000, 5000] },
    five: { term: [300, 500, 1000], year: [500, 800, 2000], life: [1500, 2500, 4000] },
  },
  group: [3, 5],
  cuts: [
    ["low", "低收入戶", 100, "home"],
    ["severe", "重度身心障礙", 100, "accessible"],
    ["mid", "中低收入戶", 50, "home"],
    ["moderate", "中度身心障礙", 50, "accessible"],
    ["mild", "輕度身心障礙", 25, "accessible"],
    ["grant", "一年內領過弱勢助學金", 100, "savings"],
    ["aid", "一年內領過急難慰助金", 100, "volunteer_activism"],
    ["other", "家裡或自己遇到困難", null, "handshake"],
  ],
  /* 減免一次只算當學期，所以固定是一學期、個人 */
  quote(who, plan, size, off) {
    const full = this.price[who]?.[plan]?.[size];
    if (!full) return null;
    if (off === null) return { full, due: null };
    if (off && (plan !== "term" || size)) return null;
    return { full, due: Math.ceil(full * (100 - off) / 100) };
  },
};
