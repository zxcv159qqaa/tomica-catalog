# Tomica 收藏目錄

個人 Tomica 收藏管理：記錄每台車的編號、系列、入手資訊與存放位置，並提供可搜尋、篩選的網頁介面，避免重複購買。

## 使用方式

- 收藏資料放在 `data/collection.json`，新增一台車就加一筆物件；也可以在網頁上點「＋ 新增車輛」直接登録（存在瀏覽器本機），再用「匯出」下載 JSON 回存到 repo。
- 用瀏覽器開啟 `index.html`（需透過本機伺服器或 GitHub Pages，`file://` 無法讀取 JSON），或在 repo 設定啟用 GitHub Pages 後直接用手機查詢。
- 頁面提供關鍵字搜尋、系列篩選、排序，以及總台數與總花費統計。

## 資料格式

每筆收藏的欄位（`id` 與 `name` 必填，其餘可省略）：

```json
{
  "id": "No.1",
  "name": "Nissan GT-R",
  "series": "一般系列",
  "scale": "1/62",
  "releaseYear": 2024,
  "purchaseDate": "2026-12-10",
  "purchasePriceTWD": 150,
  "condition": "全新未拆",
  "location": "展示櫃 A-1",
  "photo": "",
  "notes": ""
}
```

欄位說明：

- `id`：Tomica 編號，例如 `No.1`、限定版可寫完整型號。
- `series`：一般系列、Premium、Limited Vintage、Disney、限定版等，篩選選單會自動依資料產生。
- `condition`：全新未拆、已拆封、把玩品等自由填寫。
- `photo`：照片網址或 repo 內相對路徑，留空則顯示佔位圖示。

## 後續可擴充

- 缺號清單（依系列比對編號範圍）
- 照片上傳與縮圖
- 匯出 CSV / 備份
