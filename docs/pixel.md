# 永墜深淵　像素美術 v4（歷史紀錄）

現行版本見 [v6 圖集](weapons/overview.png) 與[驗證方式](weapons.md)。

[遊戲](https://lucypigr.github.io/New-prompt-test/) ・ [全尺寸總覽](pixel/overview.png) ・ [透明 PNG](../public/relics-v4.png) ・ [操作](gear.md)

背包、地面、鑲嵌孔及物品預覽顯示實體晶石。戰鬥技能鍵、配置選單和快捷鍵縮圖顯示施法動作。展開[技能說明](pixel/new-844-effect.png)可同時看到晶石與效果。輔助晶石的[效果圖](pixel/new-844-supports.png)只在說明中出現。

![正式圖集依遊戲名稱排列，每組左側為物品，右側為效果](pixel/overview.png)

## 同存檔實拍　844 × 390

在 2fd9fa8 用固定亂數生成一批裝備，把完整的 abyssfall.gear.v2 載入新版。開關整備後比對全部 JSON 欄位一致。戰鬥房間各自隨機生成。點圖可檢視原尺寸。

| 畫面 | 更新前 | 更新後 |
|---|---|---|
| 行囊 | ![原行囊](pixel/before-bag.png) | ![新行囊](pixel/after-bag.png) |
| 鑲嵌 | ![原孔洞](pixel/before-gems.png) | ![新孔洞](pixel/after-gems.png) |
| 戰鬥 | ![原技能列](pixel/before-hud.png) | ![新技能列](pixel/after-hud.png) |

## 實際操作

以 Playwright 操作 Chromium。前三組模擬手機觸控，桌面使用滑鼠。各尺寸拖曳到末格、換裝再換回、展開說明、改鑲奧術射線、重載、交換與清空快捷鍵、重新指派、施法再重載。檢查配置時未耗魔、施法進入冷卻、圖示索引和儲存結果。另見[詞綴](pixel/new-844-affixes.png)、[比較](pixel/new-844-compare.png)。

| 尺寸 | 行囊 | 主動孔 | 輔助孔 | 配置 | 施法 |
|---|---|---|---|---|---|
| 844×390 | [行囊](pixel/new-844-bag.png) | [連線](pixel/new-844-gems.png) | [相容性](pixel/new-844-supports.png) | [選單](pixel/new-844-configure.png) | [射線](pixel/new-844-cast.png) |
| 667×320 | [行囊](pixel/new-667-bag.png) | [連線](pixel/new-667-gems.png) | [相容性](pixel/new-667-supports.png) | [選單](pixel/new-667-configure.png) | [射線](pixel/new-667-cast.png) |
| 568×320 | [行囊](pixel/new-568-bag.png) | [連線](pixel/new-568-gems.png) | [相容性](pixel/new-568-supports.png) | [選單](pixel/new-568-configure.png) | [射線](pixel/new-568-cast.png) |
| 1280×720 | [行囊](pixel/new-1280-bag.png) | [連線](pixel/new-1280-gems.png) | [相容性](pixel/new-1280-supports.png) | [選單](pixel/new-1280-configure.png) | [射線](pixel/new-1280-cast.png) |

四層自動戰鬥使用加速模擬時間，完成 44 次房間造訪、136 次拾取、727 次施法輸入並解鎖第五層。[拾取後](pixel/found.png) ・ [比較](pixel/comparison.png) ・ [連線](pixel/linked.png) ・ [施法](pixel/cast.png)。手機尺寸與 WebKit 模擬無法驗證實體裝置的螢幕、觸控延遲、發熱及持續幀率。未做實機驗收。

## 製作與重建

- 先在 568×320 驗看劍、頭盔、火焰晶石與施法等代表圖，再完成其餘圖示。調整直向武器在 1×3 背包格的寬度，讓側邊留出孔位。金色晶石另外提高折光亮度，與裝備的金屬色分開。
- [原創像素繪製程式](../scripts/pixel)以整數座標、局部色階和單像素亮邊描繪。未購買素材或呼叫付費 API。Node 22 執行 `node scripts/pixel.mjs` 重建 PNG 與 [SHA-256 清冊](../scripts/pixel/manifest.json)。
- 8×8 圖集每格 32×32，0–19 晶石、20–33 裝備、34–53 效果、54–55 直向武器、56–57 普攻和閃避。外緣一像素透明。CSS 使用 pixelated、Canvas 關閉平滑。舊圖集留給舊版網頁。現行 PNG 共 18,854 bytes，解碼為 RGBA 約 256 KiB。
- `npm run build` 後可用 `npm run dev -- --port 5185` 啟動開發站。另開終端執行 `node tests/atlas.mjs` 驗證來源、內容相異性、透明度、取樣與單次請求，並輸出總覽。用 `node tests/forge-ui.mjs` 重現四種尺寸。要重現對照，另於 127.0.0.1:5198 啟動 2fd9fa8 的 Vite，執行 `node tests/armory-compare.mjs`。
- 保留現有 Vite、Canvas 2D、60 Hz 更新與 v2。遊戲從頁面網址解析圖集後將完整網址傳給 CSS，避免外部樣式表從 assets 子目錄讀到不存在的圖。GitHub Actions 在建置版與 Pages 檢查實際 CSS 網址、圖檔解碼、尺寸及像素取樣。
