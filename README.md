# 南臺資工系學會官網

純靜態網站，加上一支後台用的伺服器程式，不用安裝或編譯。改完檔案推上 `main`，Vercel 就會自動更新正式網址 https://csiesa-website.vercel.app/ 。

## 後台

https://csiesa-website.vercel.app/admin 用系學會的 Google 帳號登入，可以新增、修改、刪除、置頂公告和活動，上傳海報與照片。按下發布約一分鐘後上線。

- 草稿存在打字的那台裝置上，發布前別人看不到。
- 刪掉的內容在「回收區」救回，最多留 50 則（`data/trash.json`）。
- 發布等於在 `main` 加一筆 commit，改的是 `data/news.js`、`data/events.js` 和 `img/up/`。手動改這兩個檔也可以，推送前先同步 `main`。
- 只改公告和活動。其他內容照下面的表改檔案。

畫面在 `admin.html`、`assets/admin.js`、`assets/admin.css`，權限檢查和寫檔在 `api/admin.mjs`。要在 Vercel 設三個環境變數（只勾 Production，不要寫進這個公開的 repo），改完要 Redeploy：

| 名稱 | 內容 |
| --- | --- |
| `ADMIN_EMAIL` | 唯一可以登入的 Google 帳號 |
| `GOOGLE_CLIENT_ID` | Google 登入的用戶端編號，已授權的來源填 `https://csiesa-website.vercel.app` |
| `GITHUB_TOKEN` | fine-grained 權杖，只選這個 repo，Contents 讀寫 |

換掉 `GITHUB_TOKEN`，所有已登入的裝置都會被登出。

## 會費

學生在 `fee.html` 選身分和方案、線上登記，拿現金到 C103 繳。財務部在 https://csiesa-website.vercel.app/admin-fee 收款、核對減免、退費、匯出 CSV，用同一個後台帳號登入。

- 開學日、最後一天、收款時間在 `/admin-fee` 的「設定」改，每學期開學前要更新一次。沒設定或不在期間內，學生不能登記。
- 金額和減免比例在 `data/fee.js`，網頁和伺服器讀同一份。
- 登記資料存在 Neon Postgres，不會進這個公開的 repo。在 Vercel 的 Storage 開一個 Neon 並連到這個專案，會自動有 `DATABASE_URL`，再 Redeploy 一次。資料表第一次使用時自動建立。
- 減免證明現場看，不上傳；資料庫只記減多少，不記原因。
- 伺服器程式：`api/fee.mjs` 給學生，`api/fee-admin.mjs` 給財務部，`api/_fee.mjs` 是資料庫，`api/_auth.mjs` 是登入（和公告後台共用）。

## 平常要改的都在 `data/`

| 想做的事 | 改哪個檔 |
| --- | --- |
| 發公告 | 用後台，或改 `data/news.js`，在最上面加一則 |
| 新增活動、放報名表單 | 用後台，或改 `data/events.js`，海報放 `img/` |
| 改會費金額、減免比例、團購人數 | `data/fee.js` |
| 改社群、地址、常用連結、畢業門檻連結 | `data/site.js` |
| 新增比賽 | `data/contests.js`，過了截止日會自動移到「已截止」 |
| 系上改證照清單 | `data/certs.js` |
| 老師或實驗室異動 | `data/labs.js` |
| 每月更新財報 | `data/finance.js` |
| 換屆改部門與幹部名單、開放招募表單 | `data/about.js` |
| 新增球隊 | `data/teams.js` |
| 畢業規定變動 | `data/grad.js`，各入學年度的門檻都在裡面 |
| 更新法規全文 | `data/laws.js` |

每場活動的分享網址是 `https://csiesa-website.vercel.app/e/代號`，貼到 LINE 或 Instagram 會顯示那一場的海報，點進去就是活動頁。後面加 `.ics` 是行事曆檔，加 `.gcal` 會開 Google 日曆。程式在 `api/event.mjs`，不用設定任何東西。分享用的橫式圖後台會自動做；手動加活動沒放 `share` 就直接用海報。

每個檔案開頭都有欄位說明。活動的「報名中／即將舉行／已結束」照日期自動切換，不用手動改。

直接在 GitHub 網頁上改也可以：打開檔案、按鉛筆圖示、改完按 Commit changes。

## 語言

頁首的地球圖示可以切換八種語言。網頁和 `data/` 只寫中文，外語放在 `i18n/`，一種語言一個檔，每行左邊是中文原句、右邊是翻譯。

- 新公告沒有翻譯也能發：外語版會先顯示中文，並註明這一則還沒翻譯。
- 要補翻譯，在 `i18n/en.js` 等檔案加一行 `"中文原句": "translation",`，左邊要和網站上的中文一模一樣。
- 改了網站上的中文句子，`i18n/` 裡對應的左邊也要一起改。
- 法規譯文在 `i18n/law/<語言>.js`，一條一行；中文條文改了，七種語言要一起改。讀者可以切換看中文原文，效力以中文為準。
- 想直接給某個語言的連結，網址後面加 `?lang=en`（`ja`、`ko`、`vi`、`th`、`id`、`es`）。

## 圖示

圖示都用 Google Material Symbols Outlined 填滿款，集中在 `assets/icons.js`。分頁上的小圖示是 `img/icon.svg`，深色模式純白、淺色模式純黑。

## 頁面

`index.html` 首頁、`news.html` 公告、`events.html` 活動、`fee.html` 會費、`graduation.html` 畢業盤點、`finance.html` 財報、`about.html` 關於我們（團隊、加入）、`teams.html` 系上球隊、`goods.html` 小物、`law.html` 法規閱讀室、`labs.html` 實驗室、`certs.html` 證照、`contests.html` 比賽、`links.html` 常用連結、`start.html` 從這裡開始。

首頁的問句清單在 `assets/home.js` 最上面的 `Q`，樣式在 `assets/home.css`。 中央的大圖示在 `assets/marks.js`，照標誌的弧帶畫；全站小圖示仍用 `assets/icons.js`。公告的未讀圓點只記在訪客自己的裝置。進站開場在 `assets/home.js` 最下面的 `opens`，播不播由 `index.html` 開頭那段決定；拿掉那段就沒有開場。

主選單（檔案裡的 `NAV`）、頁首、頁尾在 `assets/shell.js`，卡片傾斜在 `assets/tilt.js`，標誌與標誌動畫在 `assets/logo.js`，樣式在 `assets/style.css`。

點站內連結時，`assets/shell.js` 只換中間的內容（`visit`），不重新載入整頁；每頁仍是獨立檔案，直接開網址也正常。

## 本機預覽

```
python3 -m http.server 8000
```

打開 http://localhost:8000

## 字型

`assets/fonts/` 是 LINE Seed TW 切片後的版本（SIL Open Font License 1.1，授權文字在同資料夾）。日文、韓文、泰文用同系列的 LINE Seed，越南文用 Be Vietnam Pro，都在 `assets/fonts/i18n/`，只收了翻譯用到的字；之後新增的字會改用裝置內建字型。

小物頁的圖片是 Blender 渲染的示意圖（`img/shirt-air.webp`、`img/badge-pair.webp`），有實品照就直接換掉。徽章的 3D 轉動在 `assets/badge3d.js`，兩款模型是 `assets/pin-gold.bin`、`assets/pin-black.bin`，點了按鈕才下載；自己寫的 WebGL，沒有用外部函式庫。
