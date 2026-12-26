# 裝備圖示精修｜手機背包與穿戴欄

[遊戲](https://lucypigr.github.io/New-prompt-test/) · [傳奇圖鑑](https://lucypigr.github.io/New-prompt-test/oaths.html) · [程式變更](https://github.com/Lucypigr/New-prompt-test/compare/da5e061...ca44cc6) · [部署與回歸](https://github.com/Lucypigr/New-prompt-test/actions/runs/52004910929)

同一個測試角色、等級 35、背包 47/56 格。用遊戲本身的生成器固定亂數，放入八件武器、六件其他裝備和六顆寶石，再用 Chromium 觸控模擬擷取遊戲畫面。下圖按 CSS 像素呈現。可開啟原始 3 倍密度截圖看刃口、護手與孔洞。

| 方向 | 修正前 da5e061 | 修正後 ca44cc6 |
|---|---|---|
| 直向 | [![直向舊版](icon-fit/before/390-bag.png)](icon-fit/before/390-bag-3x.png) | [![直向新版](icon-fit/after/390-bag.png)](icon-fit/after/390-bag-3x.png) |
| 橫向 | [![橫向舊版](icon-fit/before/844-bag.png)](icon-fit/before/844-bag-3x.png) | [![橫向新版](icon-fit/after/844-bag.png)](icon-fit/after/844-bag-3x.png) |

## 比例與取樣

舊版用格子高度放大方形武器圖，窄格左右超出後被裁掉。新版用容器寬高共同限制等比尺寸。依孔列位置預留空間，超窄武器格採用另一個投影角度。以下取同一件主手武器的背包圖示框，單位為 CSS 像素，四捨五入。越界統計涵蓋各尺寸的 29 個穿戴與背包圖示框，包含空欄提示。這是框線檢查，另以截圖檢視實際輪廓。

| 視窗 | 舊版 | 新版 | 越界框數 |
|---|---|---|---|
| 390×844 | [98×98](icon-fit/before/390-bag.png) | [41×98](icon-fit/after/390-bag.png) | 9 → 0 |
| 844×390 | [78×78](icon-fit/before/844-bag.png) | [65×65](icon-fit/after/844-bag.png) | 8 → 0 |
| 667×320 | [63×63](icon-fit/before/667-bag.png) | [51×51](icon-fit/after/667-bag.png) | 8 → 0 |
| 568×320 | [63×63](icon-fit/before/568-bag.png) | [42×42](icon-fit/after/568-bag.png) | 8 → 0 |
| 1280×720 | [160×160](icon-fit/before/1280-bag.png) | [62×148](icon-fit/after/1280-bag.png) | 8 → 0 |

[舊版逐格量測](icon-fit/before/audit.json) · [新版逐格量測](icon-fit/after/audit.json)。每筆依序為圖示 ID、寬、高、左上右下間距。商店與圖鑑檢查圖片解碼及實景，未納入越界框數。

| 其他遊戲畫面 | 舊版 | 新版 |
|---|---|---|
| 橫向倉庫 | [修正前](icon-fit/before/844-store.png) | [修正後](icon-fit/after/844-store.png) |
| 直向倉庫 | [修正前](icon-fit/before/390-store.png) | [修正後](icon-fit/after/390-store.png) |
| 存入三把武器（橫向） | [修正前](icon-fit/before/844-warehouse.png) | [修正後](icon-fit/after/844-warehouse.png) |
| 存入三把武器（直向） | [修正前](icon-fit/before/390-warehouse.png) | [修正後](icon-fit/after/390-warehouse.png) |
| 武器詞綴與連孔（橫向） | [修正前](icon-fit/before/844-weapon.png) | [修正後](icon-fit/after/844-weapon.png) |
| 武器詞綴與連孔（直向） | [修正前](icon-fit/before/390-weapon.png) | [修正後](icon-fit/after/390-weapon.png) |
| 寶石詳情 | [修正前](icon-fit/before/844-detail.png) | [修正後](icon-fit/after/844-detail.png) |
| 商店 | [修正前](icon-fit/before/844-shop.png) | [修正後](icon-fit/after/844-shop.png) |
| 傳奇圖鑑 | [修正前](icon-fit/before/844-archive.png) | [修正後](icon-fit/after/844-archive.png) |
| 全部底材 | [修正前](icon-fit/before/844-bases.png) | [修正後](icon-fit/after/844-bases.png) |

## 製程與重建

保留原裝備模型、材質及磨損。Blender 4.3.2 先依投影頂點計算取景中心與等比縮放，使用 2 倍取樣。先試作 27 張方形和 9 張直立圖，再產出 460 張 96×96 方形圖及 113 張 80×192 直立武器。打包前檢查每張圖的透明邊界和中心偏差。重新解碼四張 WebP，確認 573 格的四邊各至少留有 4 像素透明空間。保留原寶石像素圖與 pixelated 取樣。原世界掉落、人物穿戴、戰鬥按鈕沿用原圖集。占格、稀有度、插孔、連線與 v2 資料規則未變更。

在專案根目錄使用原有模型來源、Blender 與 Python 製圖環境。先執行下列步驟，再用 Vite 開發伺服器的 5185 連接埠執行 `OUT=/tmp/icon-check node tests/icon-fit.mjs`。正式建置另跑 `tests/touch.mjs`，確保打包後網址仍指向遊戲目錄。

```sh
export KILN_TMP=/tmp/abyss-icons
mkdir -p "$KILN_TMP"
blender -b -t 2 --python-exit-code 1 -P scripts/regalia/cast.py -- 0 1 icons
python3 scripts/regalia/pack.py icons
node scripts/oathbook.mjs
npm run build
```

正式建置的靜態圖鑑已檢查 222 件傳奇，歷史展示頁另檢查 213 件傳奇、59 件底材、174 件變體和 16 枚紋章。兩頁保留各自原有的收錄範圍。

## 效能與限制

四張無損 WebP 合計 2.28 MiB。844×390 測試背包只請求 gear-0.webp，約 358 KiB，解碼為單份 RGBA 約 3.38 MiB。若全部四張同時解碼，單份 RGBA 約 23.91 MiB，未計瀏覽器快取或 GPU 複本。

[幀間隔與記憶體原始紀錄](icon-fit/frames.jsonl)。本機 Chromium、844×390、DPR 3，使用相同背包，依舊、新、新、舊順序各開一個新頁面。5187 為舊版，5185 為新版。每輪背包開啟及關閉回村各等待 500 ms，取 90 個 requestAnimationFrame 間隔。

| 觀測項目 | 舊版 | 新版 |
|---|---|---|
| 背包中位數／兩輪中較高的 P95 | 16.7／16.8 ms | 16.7／16.8 ms |
| 村落中位數／最長單幀 | 16.7／66.7 ms | 16.7／100 ms |
| 背包垃圾回收後 JS 堆積用量 | 7.36–7.39 MiB | 7.57–7.62 MiB |

短樣本中回村偶有長幀，尚無法確定成因。測量未涵蓋冷啟動解碼延遲、裝置總記憶體或實體 iPhone 的持續遊玩。WebKit 自動測試與實機 Safari 需分別看待。額外費用 NT$0。
