/* 畢業盤點的項目。每一項都抄自學校或系上的正式文件（2026-12-31 查），規定改了這裡要一起改。
   k     代號，不可改（同學的勾選記在這個代號下）
   who   適用學制 uni 四技、five 五專；from、to 從哪一個入學年度算到哪一個
   type  credit 填學分、cert 從證照頁自動算、check 自己打勾
   more  [小標, [一行一點]]，可以展開的說明
   go    站內下一步 [文字, 網址]；src 依據 [文件名稱, 網址] */
window.GRAD = {
  years: [115, 114, 113, 112, 111, 110],
  need: { uni: 128, five: 220 },
  /* 各屆要修的學分，抄自教務處課程時序表的備註。沒有列的學年度用 0 那一組 */
  part: {
    uni: { 115: [["通識必修", 25], ["專業必修", 66], ["專業選修", 37]], 0: [["通識必修", 31], ["院專業必修", 10], ["系專業必修", 54], ["專業選修", 33]] },
    five: { 0: [["通識必修", 88], ["專業必修", 62], ["專業選修", 70]] }
  },
  items: [
    { k: "credit", icon: "menu_book", type: "credit", who: ["uni", "five"], t: "學分",
      d: { uni: "四技最低 128 學分，外系選修最多承認 15 學分。", five: "五專最低 220 學分，外系選修最多承認 15 學分。" },
      by: { five110: "五專最低 220 學分，外系選修最多承認 12 學分。" },
      src: ["教務處課程時序表", "course"] },
    { k: "cross", icon: "hub", type: "check", who: ["uni"], from: 112, t: "跨領域學分學程", d: "完成一個跨領域學分學程，或選修兩門以上外系課程。", src: ["教務處課程時序表", "course"] },
    { k: "track", icon: "account_tree", type: "check", who: ["uni"], to: 111, t: "專業選修學程", d: "兩個應用學程選一個，修滿裡面的 18 學分，每一門課都列在時序表裡。",
      more: ["可以選哪兩個", ["人工智慧與多媒體應用學程", "行動與雲端網路應用學程"]], src: ["教務處課程時序表", "course"] },
    { k: "cert", icon: "workspace_premium", type: "cert", who: ["uni", "five"], t: "專業證照",
      d: { uni: "系上認可的證照累積 2 點。", five: "一張系上認可的證照。" }, go: ["勾選我的證照", "certs.html"], src: ["專業證照規定", "rule"] },
    { k: "lang", icon: "language", type: "check", who: ["uni"], t: "外語能力檢定", d: "下面過一項就可以，成績單要送到雙語教學推動中心登記。",
      more: ["通過標準（107 學年度起入學）", ["多益聽讀 500 分", "全民英檢中級初試", "雅思 3.5", "托福 iBT 47 分", "南臺全球英語測驗 70 分，大三起可考，最多兩次", "修全英語授課的專業課 2 學分，或語言加強課程 6 學分", "報考兩次沒過，可以暑修英文能力課程"]],
      src: ["外語能力畢業門檻實施辦法", "https://lc.stust.edu.tw/tc/node/regulations"] },
    { k: "code", icon: "code", type: "check", who: ["uni"], t: "程式設計能力檢定", d: "下面達成一項，再填審核申請表送系上。",
      more: ["可以怎麼過", ["CPE 季賽累計答對 2 題", "APCS 兩科合計 5 級分", "GPE、教育部軟體設計競賽或 ACM，組隊排名前 50%", "ITSA 極客挑戰賽決賽排名前 50%", "系上辦的檢定，基礎和進階各過 1 題"]],
      src: ["程式設計能力檢定實施要點", "https://csie.stust.edu.tw/tc/node/flie4"] },
    { k: "proj", icon: "science", type: "check", who: ["uni", "five"], t: "實務專題", d: "兩學期都要及格。每組最多三人，開學後第 9 週前交指導同意書。",
      go: ["找專題老師", "labs.html"], src: ["實務專題實施要點", "https://csie.stust.edu.tw/tc/node/file2"] },
    { k: "proof", icon: "trophy", type: "check", who: ["uni", "five"], t: "參賽證明", d: "做專題的人都要參加全國性比賽，拿到至少一張參賽或得獎證明，才能申請專題口試。",
      go: ["看現在的比賽", "contests.html"], src: ["實務專題實施要點", "https://csie.stust.edu.tw/tc/node/file2"] },
  ],
};
