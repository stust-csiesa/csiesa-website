/* 全站共用資料：社群、地址、常用連結、會費、畢業門檻。
   頁首和頁尾也從這裡讀，改一次，每一頁都會更新。 */
window.SITE = {
  address: "710301 臺南市永康區南臺街 1 號",
  office: "C 棟 C103",
  map: "https://www.google.com/maps/search/?api=1&query=%E5%8D%97%E8%87%BA%E7%A7%91%E6%8A%80%E5%A4%A7%E5%AD%B8+C%E6%A3%9F",
  social: [
    { name: "Instagram", note: "活動消息、私訊客服", handle: "@stust_csie_sa", url: "https://www.instagram.com/stust_csie_sa/" },
    { name: "Threads", note: "日常與迷因", handle: "@stust_csie_sa", url: "https://www.threads.com/@stust_csie_sa" },
    { name: "Discord", note: "選課、作業互相問", handle: "資工學生社群", url: "https://discord.gg/Rh7gyw5EEn" },
  ],

  /* 常用連結。kw 是搜尋用的關鍵字 */
  links: [
    { group: "課業", items: [
      ["選課系統", "選課、查成績", "https://course.stust.edu.tw/CourSel/Pages/NextCourse.aspx"],
      ["請假系統", "請假，消除缺曠課", "https://portal.stust.edu.tw/abs_stu/checkin.asp"],
      ["缺曠查詢", "家長也看得到這一頁", "https://portal.stust.edu.tw/family"],
      ["證書一覽表", "查看已登錄的證照", "https://portal.stust.edu.tw/ecert"],
      ["社團系統", "看社團學分", "https://portal.stust.edu.tw/studclub"],
    ] },
    { group: "繳費", items: [
      ["系學會會費", "選方案、登記繳費", "https://csie.zipos.org"],
      ["會費繳費狀態", "查自己繳了沒", "https://csie.zipos.org/query"],
      ["學雜費", "彰化銀行繳費單", "https://ebill.chb.com.tw/eBill/cs/student_login"],
    ] },
    { group: "住宿", items: [
      ["宿舍報修", "燈壞、水管、冷氣", "https://aura.stust.edu.tw/dorm_fix/Login.aspx"],
      ["宿網設定", "宿舍網路怎麼接", "https://dorm-osa.stust.edu.tw/tc/node/NetworkSettings"],
    ] },
    { group: "系上與系學會", items: [
      ["資工系網站", "系辦公告、師資、課程", "https://csie.stust.edu.tw"],
      ["新生開學懶人導航", "時程、校園地圖、開學清單", "https://petertsai67.github.io/freshman-guide/"],
      ["系學會展示館", "一年辦了什麼、怎麼運作", "https://stust-csiesa.github.io/csiesa-showcase/"],
    ] },
  ],

  /* 會費（元）。[個人, 雙人, 團購] */
  fee: {
    pay: "https://csie.zipos.org",
    query: "https://csie.zipos.org/query",
    price: {
      uni:  { term: [300, 500, 1000], year: [500, 800, 1500], life: [2000, 3000, 5000] },
      five: { term: [300, 500, 1000], year: [500, 800, 2000], life: [1500, 2500, 4000] },
    },
  },

  /* 畢業門檻 */
  grad: {
    uni: {
      rule: "https://csie.stust.edu.tw/Sysid/csie/file/file3/(日四技)南臺科技大學資訊工程系專業證照課程實施要點 110入學(1140919).pdf",
      list: "https://csie.stust.edu.tw/Sysid/csie/file/file3/南臺科大資工四技認可證照清單(適用110學年度起入學生)1150804課委會議修訂通過.pdf",
      course: "https://academic.stust.edu.tw/tc/node/csie-course-bachelor",
      years: {
        115: "https://academic.stust.edu.tw/Sysid/academic/files/newstud/114HTML/course/32資工/115/115-4D-資工.xlsx",
        114: "https://academic.stust.edu.tw/Sysid/academic/data/course/class1/114-4/114-4D-資工.xlsx",
        113: "https://academic.stust.edu.tw/Sysid/academic/data/course/class1/113-4/113-4D-資工.xlsx",
        112: "https://academic.stust.edu.tw/Sysid/academic/data/course/class1/112-4/112-4D-資工.xlsx",
        111: "https://academic.stust.edu.tw/Sysid/academic/data/course/class1/111-4/111-4D-資工.xlsx",
      },
    },
    five: {
      rule: "https://csie.stust.edu.tw/Sysid/csie/file/file3/(五專)南臺科技大學資訊工程科 專業證照課程實施要點 107入學(1140919).pdf",
      list: "https://csie.stust.edu.tw/Sysid/csie/file/file3/南臺科大資工五專認可證照清單1130327課委會議修訂通過.pdf",
      course: "https://academic.stust.edu.tw/tc/node/csie-course-5year",
      years: {
        115: "https://academic.stust.edu.tw/Sysid/academic/files/newstud/114HTML/course/32資工/115/115-5D-資工.xlsx",
        114: "https://academic.stust.edu.tw/Sysid/academic/data/course/class6/114-5/114-5D-資工.xlsx",
        113: "https://academic.stust.edu.tw/Sysid/academic/data/course/class6/113-5/113-5D-資工.xlsx",
        112: "https://academic.stust.edu.tw/Sysid/academic/data/course/class6/112-5/112-5D-資工.xlsx",
        111: "https://academic.stust.edu.tw/Sysid/academic/data/course/class6/111-5/111-5D-資工.xlsx",
      },
    },
  },
};
