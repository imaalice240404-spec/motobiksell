# SPEED RIDER｜狂飆機車販賣

以原生 HTML5、CSS3 與 JavaScript ES Modules 建置的繁體中文機車零售網站，包含共用導覽、響應式版面、車款瀏覽與比較、客製選車及購車預算試算。

## 頁面

- `index.html`：品牌首頁
- `motorcycles.html`：所有車款
- `motorcycle-detail.html`：車款詳細介紹
- `comparison.html`：車款比較
- `configurator.html`：線上客製選車
- `calculator.html`：購車預算試算
- `test-ride.html`：預約試乘
- `about.html`：品牌資訊與 RIDER GARAGE 知識中心

## 第五階段功能

- 客製選車：共用車款資料、依車款限制配件相容性、分類篩選、車色選擇及即時估價。
- 預算試算：購車費用、可用預算、頭期款及本息平均攤還估算，支援複製與列印。
- 客製頁以 URL 中的車款、車色及配件識別碼將配置帶入預算頁；預算頁會重新驗證並依目前示範資料計價。

## 第六階段功能

- RIDER GARAGE 文章資料集中於 `js/garage-data.js`，目前包含五大分類的 18 篇編輯示範文章。
- `js/garage.js` 負責精選／最新文章、關鍵字搜尋、分類與標籤組合篩選及排序；多標籤使用符合任一標籤（OR）邏輯。
- `js/garage-detail.js` 依 `about.html?article=<文章 ID>` 顯示文章、章節目錄、相關推薦、字體調整與分享／複製功能。
- 知識文章封面目前沿用 `images/knowledge/knowledge-placeholder.svg`；所有內容均為 SPEED RIDER 編輯部示範資料，安全與保養資訊請以車主手冊及所在地規範為準。

## JavaScript 模組

- `js/main.js`：全站 ES Module 初始化入口。
- `js/data.js`、`js/configurator-data.js`：共用車款與客製配件資料。
- `js/motorcycle-list.js`、`js/motorcycle-detail.js`、`js/comparison.js`、`js/comparison-store.js`：車款瀏覽、詳細資訊及跨頁比較清單。
- `js/configurator.js`、`js/calculator.js`：客製選車及購車預算試算。
- `js/test-ride.js`：試乘表單前端格式檢查；目前未連接後端，資料不會送出或保存。
- `js/contact-form.js`：聯絡表單前端格式檢查；目前未連接寄送服務，資料不會送出或保存。
- `js/garage-data.js`、`js/garage.js`、`js/garage-detail.js`：RIDER GARAGE 文章資料、搜尋篩選及閱讀功能。
- `js/navigation.js`、`js/animations.js`、`js/utils.js`：共用導覽、動畫及工具函式。

## 本機啟動

在專案根目錄執行 Python 3 內建 HTTP 伺服器：

```powershell
py -m http.server 8000
```

若 `py` 命令不可用，可改用：

```powershell
python -m http.server 8000
```

接著瀏覽 `http://localhost:8000/`。需使用 HTTP 伺服器開啟網站，避免瀏覽器以 `file://` 載入 ES Modules。專案沒有外部框架或建置步驟。

`images/` 內目前提供 SVG 佔位素材，正式車款、品牌及知識圖片請於後續替換。車款價格、規格、配件、費用及貸款利率均為示範估算，不代表官方資料或金融機構承諾；上線前請確認並更新。預算試算不會建立訂單或處理付款。
