# 永墜深淵　物品美術與技能配置

> 本頁保留 v3 開發紀錄。現行圖集、測試指令及遊戲實拍見[像素美術 v4](pixel.md)。

基準為 main `0cad4ba`。本次更新美術與操作，沿用 `abyssfall.gear.v2`、8×7 背包、既有技能與戰鬥計算。圖集版本號與存檔版本各自獨立。

![34 張正式圖示，由瀏覽器以遊戲內的圖集和索引輸出](armory/overview.png)

## 同一份存檔的前後比較

| 844×390 | 0cad4ba | 新版 |
|---|---|---|
| 裝備 | ![原背包](armory/before-bag.png) | ![新背包](armory/after-bag.png) |
| 寶石 | ![原寶石](armory/before-gems.png) | ![新寶石](armory/after-gems.png) |

舊版以獨立的 34 個 SVG 顯示物品。新版使用透明點陣圖集，長兵器在背包中轉至直向，格子底色與下緣標示稀有度。整備右欄可收合[詞綴](armory/new-844-affixes.png)、[換裝比較](armory/new-844-compare.png)和技能說明。青色圓孔、金色方孔、紫色斜角孔區分主動、輔助與通用。金線代表同組，未生效的輔助以灰色及文字標記。

### 技能配置

在戰鬥或營地點技能列旁的雙滑桿圖示 → 點一格或按 Q、E、R → 選已穿戴的主動寶石。選單顯示部位、連線組、能耗和原快捷鍵。同技能的不同實體寶石可按來源辨別。已指派的寶石可交換，空格可接手其他格，清空只移除指派。按空白處或 Esc 取消。進入與離開配置都會清除按住、瞄準和緩衝輸入，期間暫停模擬並隔離其他操作。寶石頁保留小型快捷標記。

![在戰鬥中配置](armory/new-844-configure.png)

## 正式素材管線

參考 Notion《Advanced Game Architecture V1.0》的來源清冊、版本化、圖集壓縮與實機畫面審查原則。此處採用 Vite、Canvas 2D 和現有 60 Hz 模擬。原始透明 PNG 僅存放在 [assets/armory](../assets/armory)，不隨遊戲下載。

- 本專案使用內建 ImageGen 產出原創物品，未購買素材或串接付費 API。無引入其他遊戲的角色或圖示。原有其他介面使用的 Game-icons 素材仍依 [CC BY 3.0](../public/runes/CREDITS.txt) 署名。
- 美術方向為左上光、冷色反光、做舊鍍金、雕刻金屬和切面晶體。先以 pilot 的長劍、板甲、火焰彈和重複施放檢查 32px 縮圖，再分批產出 armor、powers、aids。以輪廓、晶體內圖案和元素區分，保留四份原始輸出供重建。
- 使用 ImageMagick 7.1.1-43 與 Node 執行 `node scripts/armory.mjs`。按每份來源的實際分界切圖，去除透明邊、等比例縮到 180×180 內，置中留邊至 192×192。以 WebP 品質 94、method 6 打包 6×6，餘兩格透明。最後輸出 [1152×1152 圖集](../public/armory-v3.webp)，471,672 bytes，解碼成 RGBA 約 5.06 MiB。原圖與成品的 SHA-256 和切圖矩形見 [manifest](../assets/armory/manifest.json)。
- src/art.ts 共用位置映射。0–7 主動、8–19 輔助、20–33 為七部位各兩款。HUD、整備與彈窗使用 CSS，同一 URL 由 Canvas 載入並裁繪掉落物。更動圖集時同步改資產檔名、索引與測試，避免快取混版。

## 驗收與限制

開發站以 `npm run dev -- --port 5185` 啟動。圖示總覽由 tests/atlas.mjs 以實際圖集和遊戲名稱輸出，另驗證檔案雜湊、34 格有效內容、透明外緣及瀏覽器單次請求。以下截圖取自 Chromium 遊戲畫面。背包使用同一批遊戲生成器測試物品，戰鬥使用實際操作。

| 視窗 | 背包 | 鑲嵌 | 輔助 | 配置 | 戰鬥 |
|---|---|---|---|---|---|
| 844×390 | [行囊](armory/new-844-bag.png) | [連線](armory/new-844-gems.png) | [相容性](armory/new-844-supports.png) | [選單](armory/new-844-configure.png) | [射線](armory/new-844-cast.png) |
| 667×320 | [行囊](armory/new-667-bag.png) | [連線](armory/new-667-gems.png) | [相容性](armory/new-667-supports.png) | [選單](armory/new-667-configure.png) | [射線](armory/new-667-cast.png) |
| 568×320 | [行囊](armory/new-568-bag.png) | [連線](armory/new-568-gems.png) | [相容性](armory/new-568-supports.png) | [選單](armory/new-568-configure.png) | [射線](armory/new-568-cast.png) |
| 1280×720 | [行囊](armory/new-1280-bag.png) | [連線](armory/new-1280-gems.png) | [相容性](armory/new-1280-supports.png) | [選單](armory/new-1280-configure.png) | [射線](armory/new-1280-cast.png) |

- tests/armory-compare.mjs 將 0cad4ba 另行以 Vite 供應在 127.0.0.1:5197，在該版本建立 v2 存檔，再在新版開啟與儲存，對比完整 JSON。
- tests/forge-ui.mjs 逐尺寸操作拖曳、穿脫、查看詞綴及比較、鑲嵌、交換、清空、重新指派、施法與重載。tests/gear.mjs 另測滿包、錯位復原、物品保護與重開。
- tests/run.mjs 的 627 種子四層測試採加速時鐘與合成輸入。[拾取](armory/found.png)、[拖放比較](armory/comparison.png)、[護手鑲嵌](armory/linked.png)、[施放](armory/cast.png) 均使用遊戲內掉落。共 136 次拾取、14 次換裝，通關後重載解鎖第 5 層。[完整紀錄](evidence/run-4.json)
- TAG=armory node tests/feel.mjs 驗證[移動同時向上甩射](director/armory-flick.png)和[持續按住](director/armory-battle.png)。tests/session.mjs 驗證換石、重載、施放、死亡重試，[6 秒樣本](evidence/frames.json)平均 59.7 FPS、p95 16.8 ms。另執行 npm run build，以及 combat、inventory、build-review、desktop、realms-mobile、touch 測試。
- GitHub Actions 先測編譯產物，再發布 Pages，Chromium 在正式網址交換技能，WebKit 清空再指派、換石、施放。這些是瀏覽器模擬。未使用實體 iPhone 或 Android，瀏海安全區、手指遮擋及長時間發熱仍需真機確認。

## Pages 圖示路徑修正

7bc0ffd 的獨立 CSS 會把相對網址解析到 assets/，造成圖示與背景 404。改用網頁基準網址產生完整路徑。[子目錄正式建置截圖](armory/pages-inventory.png)。tests/artwork.mjs 驗證 Chromium 寶石欄及 WebKit 背包的實際 CSS 網址、解碼及顯示尺寸。
