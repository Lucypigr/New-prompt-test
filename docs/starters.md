# 新角色首組技能

> 此頁保存舊版紀錄。最新初始寶石、黃裝權重、戰役產量與背包驗收請見[新版紀錄](loot.md)。

[遊戲](https://lucypigr.github.io/New-prompt-test/) · [程式變更](https://github.com/Lucypigr/New-prompt-test/compare/bc4a556...68e8018) · [GitHub Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/51824377318)

## 第一次冒險

新角色的武器已連好一主一輔。點第一格或按 Q 施放，可長按或拖曳瞄準。普攻、閃避、藥水和職業被動一樣能用。頭盔、護甲和武器多出的孔留空，方便接上新掉落。取得新主動寶石後，在寶石頁鑲入空主孔，再用技能列旁的滑桿配置 E、R。村落商人也能用 3 餘燼買一顆一般寶石。

職業 | 主動 | 輔助 | 入門打法 | 選職畫面
---|---|---|---|---
沉鐘衛 | 旋風斬 | 範圍擴展 | 移動繞敵，擴大近身覆蓋 | [橫](starters/wide-0.png) · [直](starters/tall-0.png)
緋影 | 毒液投射 | 多重投射 | 展開毒液，邊移動邊施毒 | [橫](starters/wide-1.png) · [直](starters/tall-1.png)
霧獵手 | 霰刃扇 | 穿透 | 拉開距離，讓冰刃穿過前排 | [橫](starters/wide-2.png) · [直](starters/tall-2.png)
潮星使 | 雷擊 | 連鎖 | 點按鎖敵，讓電弧跳向後排 | [橫](starters/wide-3.png) · [直](starters/tall-3.png)
渡魂師 | 幽魂召喚 | 持續時間 | 多次召喚維持追擊，空檔普攻 | [橫](starters/wide-4.png) · [直](starters/tall-4.png)
燭誓者 | 裂日審判 | 重複施放 | 鎖敵引爆聖火，長劍補刀 | [橫](starters/wide-5.png) · [直](starters/tall-5.png)

未選職的守夜人以火焰彈和延遲爆炸開始。「建立新角色」才會配發職業裝備及技能。「原角選職」僅綁定職業並保留原角色的裝備、寶石與自訂快捷鍵，避免選職重複領取或覆寫舊技能。

## 第一層實測

先試回敬盾擊加範圍擴展，沉鐘衛清過六房後在首領戰第 42.87 秒倒下。燭誓者用日輪護身搭配範圍擴展也倒在首領，改持續時間則在第二房倒下。這幾次試跑的控制策略偏向自動選敵，容易低估需要抓時機或精準貼身的技能。改用上表搭配，保留所有原技能數值。

[橫向資料](starters/wide.json) · [直向資料](starters/tall.json)。各方向每職建立一名等級 1 角色。使用 Vite 版遊戲和 Chromium 觸控視窗，點選職業建立角色。戰鬥以腳本推進 60 Hz 遊戲迴圈、追敵、普攻、施放、閃避與飲用藥水，直接進入第 0、1、2、4、5、6、8 房，跳過房間間走路。每房結束用背包的 take 取得實際掉落寶石，未追加配裝、技能、等級、天賦或通貨。存讀後切回守夜人、再切回原職，逐一比對物品 ID、快捷鍵和等級。

職業 | 七房合計秒（橫／直） | 首領秒（橫／直） | 拾取寶石（橫／直）
---|---:|---:|---:
沉鐘衛 |154.2／136.2|29.43／23.40|3／4
緋影 |110.0／125.7|20.83／20.63|4／3
霧獵手 |105.2／105.9|19.58／20.25|3／4
潮星使 |80.8／74.6|11.17／11.78|4／6
渡魂師 |95.7／98.4|15.60／15.37|5／5
燭誓者 |111.3／114.8|13.57／13.75|5／5

兩方向合計 84 場均清場，結束時皆等級 6，沒有重刷或復活。每個視窗僅一趟，隨機事件與戰鬥位置有差異，不能以此推論全職業強度排行。原始 rooms 每列依序是房號、戰鬥秒數、清場、等級、剩餘生命。casts 記錄首格冷卻開始次數。

## 存檔及後續擴充

- `src/stars.ts` 每職固定一對技能及輔助索引。`Inventory.initiate` 透過 activeIds、supportIds 換成永久圖鑑 ID，驗證相容才建立實例，只綁主動實例 ID。沒有額外目錄或登入補發。
- 舊 v1 匯入只還原保存的三組技能，v2 依原存檔讀取。用 [bc4a556 原生存檔](../tests/bc4a556.json)驗證原本有 20 顆、三個快捷鍵和背包物品的舊檔測試情境。依賴舊物品做換裝、拖曳或倉庫驗證的測試明確載入該樣本，正式遊戲不載入測試樣本。
- `Inventory.awardGem` 由獎勵來源傳永久 ID 和品質，沿用既有背包與暫存路徑，現由高階掉落及聖潔兌換使用。未來指定獎勵可在同一存檔交易中紀錄已領狀態，並處理失敗回滾。這次沒有新增任務、劇情或可重複領取介面。
- [職業測試](../tests/stars.mjs)逐職驗證相容性、兩顆總數、空背包與倉庫、切角、重入、重複建立及選職拒絕、商人購買。另保留 272 顆圖鑑、養成、技能連線與綁定測試。

## 觸控及效能

另以 [Playwright 手機腳本](starters/mobile.mjs)操作遊戲頁面，未替換遊戲時鐘。六職各由按鈕建角，檢查 HUD 兩個空格，從商人購買一顆主動寶石，重載、進入第一層、點第一格，確認魔力消耗，再點閃避並重載比對物品 ID 和快捷鍵。三職轉為直向進場，其餘橫向進場。

[沉鐘衛](starters/cast-0.png) · [緋影](starters/cast-1.png) · [霧獵手](starters/cast-2.png) · [潮星使](starters/cast-3.png) · [渡魂師](starters/cast-4.png) · [燭誓者](starters/cast-5.png)

[本次三輪數據](starters/timing.json)與[上一版基準](balance/performance.json)使用 Debian 13 雲端 Chromium 156.0.8078.79，測量守夜人第一層起始房。每輪 420 個動畫幀，略過前 60 幀後計算 FPS 與幀間隔第 95 百分位，表格取三輪中位數。前後守夜人的起始技能配置不同，戰鬥負載也有差異。非 iPhone 真機或長時間熱機測試。

觸控視窗 | FPS 上版 → 本版 | p95 幀間隔 ms 上版 → 本版
---|---:|---:
844×390 | 59.8 → 59.8 | 18.0 → 17.2
390×844 | 60.0 → 59.3 | 17.8 → 17.1

## 重跑

安裝鎖檔依賴後以 Vite 服務 127.0.0.1:5185，瀏覽器腳本需 Playwright、Chromium。戰鬥樣本的隨機序列會受 UI 與事件影響。

```sh
npm run build
node tests/stars.mjs
node tests/inventory.mjs
node tests/guild.mjs
STARTERS=1 OUT=/tmp/start-wide node tests/hordes.mjs
TALL=1 STARTERS=1 OUT=/tmp/start-tall node tests/hordes.mjs
OUT=/tmp/start-wide node docs/starters/mobile.mjs
TIMING=1 OUT=/tmp/time-wide node tests/hordes.mjs
TIMING=1 TALL=1 OUT=/tmp/time-tall node tests/hordes.mjs
```


## 發布紀錄

本機 TypeScript、Vite 建置與 27 組測試通過。[首次 Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/51823797266) 通過 WebKit 驗收，在 Chromium 倉庫測試被擋下。舊腳本依賴免費寶石占位，提前存入要稍後點選的掉落物。[70db2c1](https://github.com/Lucypigr/New-prompt-test/commit/70db2c1) 讓測試明確準備奧術射線並依名稱存入，四村頁面、存取、搜尋、回收交易與工藝重測通過，未變更遊戲發放邏輯。

[70db2c1 公開站](https://github.com/Lucypigr/New-prompt-test/actions/runs/51824377318) 全部五項工作成功。兩種瀏覽器都在公開站檢查守夜人兩顆相連寶石、只綁 Q、背包倉庫無額外物品，並測試購買、回收、兌換、旋轉及重載。本工作區另行直連 Pages 的 Playwright 受代理伺服器阻擋，六職逐一觸控試玩使用本機 Vite 及[本機正式建置](starters/compiled.txt)。戰鬥截圖取自正式建置。

[39d6aee](https://github.com/Lucypigr/New-prompt-test/commit/39d6aee) 同步修正完整戰役測試，跳過未配置的 E、R，回村檢查同一種輔助與單一連線。原本自動演示的裝備循環需要兩種特定寶石，改成有對應掉落才演示。指定 EXPECT_DEMO=1 可要求這項演示必須成功。

### 完整走圖補測

潮星使以 Chromium 960×540、種子 627 走完整第一層，合成鍵盤與指標操作，每畫面推進 83.33 毫秒遊戲時間。126.2 秒擊殺 134，零死亡，拾取 35 件含 8 顆寶石，角色、雷擊與連鎖均升至 6 級。回村鍛造、拆下輔助、裝回連鎖（永久 ID 10）、重置天賦及重載後，核對扣款、技能和存檔。初跑時舊斷言誤判需要兩顆輔助，修正後從頭重測通過。

[實測資料](starters/classic-run-1.json) · [通關](starters/classic-clear-1.png) · [回村鍛造](starters/classic-smith.png) · [最終 Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/51825144893)

```sh
mkdir -p /tmp/tide
ROLE=3 FLOORS=1 SHOTS=/tmp/tide/ node tests/run.mjs
```

最終版 39d6aee 的 build、vault、deploy、verify、webkit 全部通過，兩個公開站工作均記錄 Fresh starter 檢查成功。
