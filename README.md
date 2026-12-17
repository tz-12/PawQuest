PawQuest 網站程式與隨附 ONNX 模型依 AGPL-3.0 發布，詳見 LICENSE。

# PawQuest 犬種探索家

React + TypeScript + Vite。使用由 Ultralytics YOLO 匯出的 ONNX 模型，在瀏覽器中辨識與建立個人圖鑑。無後端、無 API 金鑰、無雲端資料庫。犬種卡的 透明底手繪風插畫僅供示意。犬種資料依 [FCI 犬種標準](https://www.fci.be/en/nomenclature/) 整理，知識卡附各別來源，體型是本站概略分類。

## 啟動

本機交付版可直接雙擊「啟動 PawQuest.cmd」，在 127.0.0.1 的 4174 埠開啟。執行期間請保持視窗開啟。

使用 Node.js 24，在本資料夾開啟 PowerShell。第一次執行 `npm.cmd ci`，再執行 `npm.cmd run dev`。以瀏覽器開啟顯示的 localhost 網址。正式版執行 `npm.cmd run build`、`npm.cmd run preview`。不要直接雙擊 HTML。測試使用已安裝的 Chrome，先建置再執行 `npm.cmd test`，請留空 4173 連接埠。

## 示範

1. 選「開始辨識」，上傳取得同意的犬隻實拍照。支援 JPG、PNG、WebP，限 12 MB、5000 萬像素，手機可依裝置支援拍照。
2. 比對框線、原始分數，確認犬種或選未知。可補登漏掉的犬隻。106 張知識卡可比較。其中 100 張對應模型並列入圖鑑進度。柴犬、臘腸犬、比熊犬、日本狐狸犬、秋田犬及傑克羅素梗僅能手動登錄。
3. 選擇保留、修正或移除 EXIF 地點。可以直接輸入地名或完整地址，例如「台北市信義區市府路1號」，也能只存文字。按搜尋或 Enter 後，選一筆結果可定位。已有定位時，改名不移動標記。兩張地圖皆可滾輪縮放，亦可點選地圖、拖曳標記或從進階設定輸入座標。寫下筆記並儲存。
4. 在圖鑑選取照片修改，從探索地圖查看地域趨勢與日期篩選，再查看成就或進行測驗。刪除紀錄後會重新計算進度和成就。
5. 在「犬種百科」點開已收藏的犬種，選「更換百科圖示」，點選該犬種的圖鑑照片。可從同一處恢復預設插畫。設定只保存在此瀏覽器。
6. 高分也可能錯誤。當場示範手動修正、無結果處理與位置移除。

## 資料與限制

- 瀏覽器的 IndexedDB 資料庫 pawquest-observations，photos 以 UUID 為鍵，照片重編為長邊至多 1800 像素 JPEG，不保留原始 EXIF。原始框與確認結果分開，地點屬照片層級。未收藏的照片不寫入資料庫。請勿在共用瀏覽器儲存敏感照片。相同來源的網頁可讀到此儲存區，包括相同 GitHub Pages 網域的其他專案。切換網址、連接埠或裝置不會同步，無痕模式結束、清除資料或瀏覽器回收空間都可能導致資料消失。
- 主動搜尋會把輸入文字送往 [Photon](https://github.com/komoot/photon) 的低頻公開示範服務，請勿輸入私人資訊。搜尋偏好台灣，無法連線時可只存地名或手動定位。只有座標完整的紀錄才納入地域分布與定位成就。
- 底圖 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。圖磚需連網，可能透露 IP 和查看範圍。無法載入時仍可使用座標和統計。極區超出 Web Mercator 底圖範圍。地域趨勢只反映個人活動，未定位照片分開統計。
- 台灣依縣市與鄉鎮市區分組，採用[內政部國土測繪中心](https://data.gov.tw/dataset/7441)界線（政府資料開放授權條款第 1 版，經 [Taiwan.TopoJSON](https://github.com/jason2506/Taiwan.TopoJSON) 轉製）。海外依國家與城市分組，優先使用地名搜尋結果，舊紀錄與僅有座標的地點依 [Natural Earth](https://www.naturalearthdata.com/) 簡化國界、[GeoNames](https://www.geonames.org/) cities5000 節錄（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）推估 35 公里內的城市。鄰近邊界或郊區可能有誤差。所有座標比對在本機完成，圖資可用 python tools/regions.py 重建。
- src/detect.ts 將照片等比補邊至 640，RGB 正規化，過濾低於 0.25 的框，跨類別 NMS IoU 0.45，至多 50 框。0.60 以下提示不確定。模型和 WASM 首次載入約 28 MB（未壓縮），舊手機記憶體不足時可改為人工確認。標籤見 src/names.json，Cat 和 Persona 不列為犬種。
- 已附 public/dog.onnx。重新轉檔才需要專案根目錄的可信 best.pt 副本及 Python，使用 `python tools/export.py`。實測 Python 3.14.7、ultralytics 8.4.165、torch 2.15.0、onnx 1.23.2。新模型必須核對輸出形狀、標籤及中文對照，原始訓練資料未隨附。

## 測試紀錄

Windows、AMD Ryzen 9 8940HX、Chrome 無頭模式。預覽伺服器的首張示意圖辨識約 3.1 秒，暖機後約 0.94 秒，含解析與畫面更新，非手機實機數據。測試腳本涵蓋 1366、375、320 像素視窗、損壞檔、空白 PNG、南緯西經和日期、修正與重複犬種、重載、地圖與位置移除、照片 GPS 清除、刪除及比較。本機測試模擬圖磚回應。公開版不附測試照片，可用 PAWQUEST_SAMPLE 指定本機犬隻 PNG 測試框線，未提供時仍測試無預測和人工確認。

以 `python tests/eval.py <測試集目錄>` 讀取具有 images 和 labels 的 YOLO 測試集。使用原始權重 CPU 推論，每組依檔名排序取前 5 張。單犬圖最高分犬種與標註相符張數如下。

| 台灣犬 | 彭布羅克柯基 | 黃金獵犬 | 法國鬥牛犬 | 哈士奇 |
| --- | --- | --- | --- | --- |
| 5/5 | 5/5 | 4/5 | 3/5 | 2/5 |

三張哈士奇判成阿拉斯加雪橇犬，最高 0.87。黃金獵犬縮至長邊 64 像素後僅 2/5。多犬有 3/5 張的標籤及數量完全相符，另有全漏及西施犬誤判瑪爾濟斯。無犬種標註的 5 張未輸出犬種。無獨立的未支援犬種測試集，未量測框的定位精度。本次小樣本不可當作整體準確率，ONNX 瀏覽器版的解碼和縮放也可能造成差異。

## 維護與免費部署

本機企劃異動後執行 `node tools/plan.mjs minor "異動摘要"`，可改用 patch 或 major。工具更新版本、日期、版本表與套件版本。建置檢查檔案雜湊。公開版不含私人企劃書，會略過這項檢查。

建置、測試後可在全新的公開 GitHub 儲存庫（main 分支已有初始提交）使用登入 GitHub CLI 的 `node tools/publish.mjs 帳號/PawQuest`。此指令發布指定來源與 docs 靜態網站並取代同名資產。GitHub Pages 選擇 main 的 /docs。網站不需要付費主機。請確認授權後再公開。Ultralytics 免費開源方案見 [授權說明](https://www.ultralytics.com/license)，AGPL-3.0 全文見 LICENSE。
