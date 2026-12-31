/* 活動。新的一場加在最上面。
   id        網址用的英文代號，不可重複，例如 events.html#breeze
   start     開始日期 YYYY-MM-DD；end 結束日期，只有一天可以不寫
   time      時間文字，可以不寫
   place     地點
   map       Google 地圖連結，可以不寫。校內會帶到學校那一棟，校外會用地點的名稱去找
   fee       費用文字，例如「免費」「社員 50 元，非社員 100 元」，可以不寫
   quota     名額，只寫數字，可以不寫
   flow      流程，每一項是 [時間, 內容]，可以不寫
   contact   聯絡人，寫 @帳號 會連到 Instagram，寫信箱會變成寄信，不寫就是系學會的 Instagram
   poster    海報圖檔，放在 img/ 裡
   share     貼到 LINE 時顯示的橫式圖（1200×630 的 jpg），後台會自動做
   photos    活動照片，可以不寫
   form      報名表單網址。填了，活動頁就會出現報名按鈕
   formClose 報名截止日 YYYY-MM-DD，不寫就到活動當天
   按鈕和「報名中／即將舉行／已結束」會照今天的日期自動切換，不用手動改。 */
window.EVENTS = [
{
  id: "breeze", title: "七茶的微風", start: "2026-10-14", time: "13:00–22:00", place: "M 棟集賢廳 4 樓",
  photos: ["img/breeze_p1.webp", "img/breeze_p2.webp", "img/breeze_p4.webp", "img/breeze_p3.webp", "img/breeze_p5.webp"],
  poster: "img/breeze.webp", share: "img/share/breeze.jpg", form: "https://forms.gle/UFPvty2RX5LLM4Rf7", host: "七系聯合",
  text: "七個系，一場茶會。資管、行流、電機、工管資、電子、資工、高福一起為新生辦的跨系交流。"
},
{
  id: "banana", title: "香蕉週", start: "2026-06-17", place: "G 棟天圓地方前", poster: "img/ban2.webp", share: "img/share/banana.jpg", host: "系學會主辦",
  photos: ["img/photo_b1.webp", "img/photo_b3.webp", "img/photo_b5.webp"],
  text: "自己試做、自己擺攤。現做香蕉牛奶和煎餅，搭配闖關小遊戲，從早上九點擺到下午四點半，52 位師生參加。"
},
{
  id: "tassel", title: "撥穗典禮", start: "2026-06-13", time: "13:00–15:00", place: "C105", poster: "img/grad2.webp", share: "img/share/tassel.jpg", host: "系學會主辦",
  photos: ["img/grad_p6.webp", "img/grad_p1.webp", "img/grad_p5.webp", "img/grad_p4.webp", "img/grad_p3.webp"],
  text: "青春、撥穗、畢業，三張連作。替學長姐辦一場有儀式感的告別。"
},
{
  id: "winter", title: "冬日交換所", start: "2025-12-24", place: "圖書館自主學習區", poster: "img/winter.webp", share: "img/share/winter.jpg", host: "系學會主辦",
  photos: ["img/winter_p2.webp", "img/winter_p1.webp", "img/winter_p4.webp"],
  text: "聖誕夜前的交換禮物與卡片傳情，讓不同年級在期末前認識彼此。規模不大，到場的人全數填「非常滿意」。"
},
{
  id: "meet", title: "系咧學啥 Me", start: "2025-11-27", end: "2025-11-30", place: "小琉球", poster: "img/meet.webp", share: "img/share/meet.jpg", host: "跨系合辦",
  photos: ["img/meet_p3.webp", "img/meet_p4.webp", "img/meet_p2.webp"],
  text: "跟學生會和五個系一起，把迎新辦到小琉球。四天三夜，一百多人。"
},
{
  id: "tea", title: "茶聚三章", start: "2025-10-08", time: "13:00–16:00", place: "M 棟地下室", poster: "img/tea.webp", share: "img/share/tea.jpg", host: "四系聯合",
  text: "四個系一起辦的新生茶會。系會出合辦金，也出人力帶活動。"
},
{
  id: "love", title: "月老請上班", start: "2025-09-24", end: "2025-10-03", place: "圖書館一樓大廳", poster: "img/love.webp", share: "img/share/love.jpg", host: "學生會主辦，系學會協辦",
  photos: ["img/love_p1.webp", "img/love_p3.webp"],
  text: "和學生會、宮廟、陣頭一起辦的愛情展，與社團博覽會同步。十天展期，2,177 人次參與。"
},
];
