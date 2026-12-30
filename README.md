# 南臺資工系學會官網

純靜態網站，不用安裝或編譯。改完檔案推上 `main`，GitHub Pages 就會更新。

## 平常要改的都在 `data/`

| 想做的事 | 改哪個檔 |
| --- | --- |
| 發公告 | `data/news.js`，在最上面加一則 |
| 新增活動、放報名表單 | `data/events.js`，海報放 `img/` |
| 改會費、社群、地址、常用連結、畢業門檻連結 | `data/site.js` |
| 更新法規全文 | `data/laws.js` |

每個檔案開頭都有欄位說明。活動的「報名中／即將舉行／已結束」照日期自動切換，不用手動改。

直接在 GitHub 網頁上改也可以：打開檔案、按鉛筆圖示、改完按 Commit changes。

## 頁面

`index.html` 首頁、`news.html` 公告、`events.html` 活動、`fee.html` 會費、`graduation.html` 畢業門檻、`law.html` 法規閱讀室、`links.html` 常用連結。

頁首、頁尾在 `assets/shell.js`，標誌與標誌動畫在 `assets/logo.js`，樣式在 `assets/style.css`。

## 本機預覽

```
python3 -m http.server 8000
```

打開 http://localhost:8000

## 字型

`assets/fonts/` 是 LINE Seed TW 切片後的版本（SIL Open Font License 1.1，授權文字在同資料夾）。
