/* 比賽。新的加在最上面，過了截止日會自動移到「已截止」。
   id     網址用的英文代號
   title  名稱        org 主辦單位，不確定就不要寫
   close  報名截止日  YYYY-MM-DD，不確定就不要寫
   date   比賽日      YYYY-MM-DD，不確定就不要寫
   tags   類型        程式、AI、硬體、創意
   note   一兩句說明
   url    報名或詳細資訊的網址 */
window.CONTESTS = [
{ id: "ai-auto", title: "第十六屆全國大專院校 AI 智動化設備創作獎", org: "台灣智慧自動化與機器人協會", tags: ["AI", "硬體"], note: "2026 年 12 月公布。報名時間和組別請看系網公告的附件。", url: "https://csie.stust.edu.tw/tc/news/1-97195-n" },
{ id: "edesign", title: "第二十三屆全國電子設計創意競賽", org: "國立高雄科技大學", date: "2027-03-27", tags: ["硬體", "創意"], note: "在高科大建工校區舉行。報名方式請看系網公告的海報。", url: "https://csie.stust.edu.tw/tc/news/1-97078-n" },
{ id: "aspn", title: "ASPN 運動科技青年黑客松", close: "2026-11-16", date: "2026-11-24", tags: ["程式", "創意"], note: "三天，在臺北小巨蛋 TTA 新創基地。", url: "https://csie.stust.edu.tw/tc/news/1-96678-n" },
{ id: "rocket", title: "2027 台灣盃火箭競賽", org: "國家太空中心、屏東縣政府", close: "2026-11-13", tags: ["硬體"], note: "線上報名。", url: "https://csie.stust.edu.tw/tc/news/1-96026-n" },
{ id: "smarttech", title: "嶺東 SmartTech AI 創新應用挑戰賽", org: "嶺東科技大學", close: "2026-11-06", date: "2026-11-20", tags: ["AI", "創意"], note: "先初審，入選後到現場決賽和展示。", url: "https://csie.stust.edu.tw/tc/news/1-96460-n" },
{ id: "satellite", title: "衛星數位應用創新大賽", org: "數位發展部數位產業署", close: "2026-10-30", tags: ["創意"], note: "每隊 2 到 6 人，分創意組和實作組。", url: "https://csie.stust.edu.tw/tc/news/1-96243-n" },
{ id: "codefest", title: "臺北秋季程式設計節：城市通微服大黑客松", close: "2026-10-05", tags: ["程式"], note: "線上報名。", url: "https://csie.stust.edu.tw/tc/news/1-95864-n" },
{ id: "itsa", title: "ITSA 全國大專校院程式設計極客挑戰賽", org: "教育部、成功大學資工系", close: "2026-09-18", date: "2026-10-03", tags: ["程式"], note: "以資訊系統和網頁設計應用為主。第一名獎金 5 萬元。", url: "https://csie.stust.edu.tw/tc/news/1-95097-n" },
{ id: "tupc", title: "全國科技大專校院程式競賽（TUPC）", org: "國立臺北商業大學", close: "2026-06-26", date: "2026-07-15", tags: ["程式"], note: "三人一隊加一位教練，用 C、C++、Java 或 Python 解題，題目是英文。", url: "https://csie.stust.edu.tw/tc/news/1-94880-n" },
];
