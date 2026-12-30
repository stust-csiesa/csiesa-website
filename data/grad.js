/* 畢業盤點的項目。每一項都抄自學校或系上的正式文件（2026-12-31 查），規定改了這裡要一起改。
   k     代號，不可改（同學的勾選記在這個代號下）
   who   適用學制 uni 四技、five 五專；from 從哪一個入學年度開始算
   type  credit 填學分、cert 從證照頁自動算、check 自己打勾
   more  [小標, [一行一點]]，可以展開的說明
   go    站內下一步 [文字, 網址]；src 依據 [文件名稱, 網址] */
window.GRAD = {
  years: [115, 114, 113, 112, 111, 110],
  need: { uni: 128, five: 220 },
  items: [
    { k: "credit", icon: "menu_book", type: "credit", who: ["uni", "five"], t: "學分",
      d: { uni: "學則規定四年制最低 128 學分。必修、選修各要幾學分，看你那一屆的課程時序表。", five: "系網公告五專共 220 學分：通識必修 88、專業必修 91、專業選修 41。實際看你那一屆的課程時序表。" },
      src: { uni: ["學則第十三條", "https://academic.stust.edu.tw/Sysid/academic/data/acadmic/rule1/%E5%8D%97%E8%87%BA%E7%A7%91%E6%8A%80%E5%A4%A7%E5%AD%B8%E5%AD%B8%E5%89%87.pdf"], five: ["系網五專簡介", "https://csie.stust.edu.tw/tc/node/juniorcollege"] } },
    { k: "cert", icon: "workspace_premium", type: "cert", who: ["uni", "five"], t: "專業證照",
      d: { uni: "系上認可的證照累積 2 點。", five: "一張系上認可的證照。" }, go: ["勾選我的證照", "certs.html"], src: ["專業證照規定", "rule"] },
    { k: "lang", icon: "language", type: "check", who: ["uni"], t: "外語能力檢定", d: "下面過一項就可以，成績單要送到雙語教學推動中心登記。",
      more: ["通過標準（107 學年度起入學）", ["多益聽讀 500 分", "全民英檢中級初試", "雅思 3.5", "托福 iBT 47 分", "南臺全球英語測驗 70 分，大三起可考，最多兩次", "修全英語授課的專業課 2 學分，或語言加強課程 6 學分", "報考兩次沒過，可以暑修英文能力課程"]],
      src: ["外語能力畢業門檻實施辦法", "https://lc.stust.edu.tw/tc/node/regulations"] },
    { k: "club", icon: "groups", type: "check", who: ["uni"], t: "社團參與", d: "由學務處課外組認定。到社團系統查自己的紀錄，標準請問課外組。",
      go: ["打開社團系統", "https://portal.stust.edu.tw/studclub"], src: ["教務處公告：畢業門檻變革", "https://academic.stust.edu.tw/tc/news/331-95641-n"] },
    { k: "code", icon: "code", type: "check", who: ["uni"], from: 112, t: "程式設計能力檢定", d: "下面達成一項，再填審核申請表送系上。",
      more: ["可以怎麼過", ["CPE 季賽累計答對 2 題", "APCS 兩科合計 5 級分", "GPE、教育部軟體設計競賽或 ACM，組隊排名前 50%", "ITSA 極客挑戰賽決賽排名前 50%", "系上辦的檢定，基礎和進階各過 1 題"]],
      src: ["程式設計能力檢定實施要點", "https://csie.stust.edu.tw/tc/node/flie4"] },
    { k: "proj", icon: "science", type: "check", who: ["uni", "five"], t: "實務專題", d: "兩學期都要及格。每組最多三人，開學後第 9 週前交指導同意書。",
      go: ["找專題老師", "labs.html"], src: ["實務專題實施要點", "https://csie.stust.edu.tw/tc/node/file2"] },
    { k: "proof", icon: "trophy", type: "check", who: ["uni", "five"], t: "參賽證明", d: "做專題的人都要參加全國性比賽，拿到至少一張參賽或得獎證明，才能申請專題口試。",
      go: ["看現在的比賽", "contests.html"], src: ["實務專題實施要點", "https://csie.stust.edu.tw/tc/node/file2"] },
  ],
};
