# 快門下的我們

婚紗照回憶相簿。純靜態網站（HTML／CSS／JS），照片不在 repo 裡，直接從 Google Drive 縮圖服務載入。

## 改內容

所有文字和標記都在 `content.js`：序言、章名與章節分組、註解、週年文案、隱藏留言，以及分享圖、封面候選、隱藏照片。改完存檔、重新整理頁面就會生效，不用改其他程式。

- 照片用檔名指（例如 `DSC07530`），檔名與 Drive ID 對照在 `photos.js`。
- 換分享圖時，`index.html` 的 `og:image` 也要換成同一張（`node --test` 會檢查）。
- 照片依賴 Drive「精挑細選40張」的連結分享，不能關閉分享、刪除或移動照片。

## 本機預覽

ES module 需要網址，不能直接開檔案：`python3 -m http.server`，再開 http://localhost:8000。

## 測試

`node --test`（Node 內建，不用安裝套件）。
