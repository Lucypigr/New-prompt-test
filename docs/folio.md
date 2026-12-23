# 永墜深淵 · 上下行囊與技能試演

基準為 main `3cb8951b`。[進入遊戲](https://lucypigr.github.io/New-prompt-test/) · [橫向操作錄影](https://lucypigr.github.io/New-prompt-test/folio.mp4)

## 實際遊戲畫面

測試用同一個種子產生物品，填滿 56 格。截圖取自 Vite 開發版 Chromium，前三組模擬橫向觸控，最後一組使用滑鼠。

| 視窗 | 行囊 | 寶石 | 雙生示範 |
|---|---|---|---|
| 568×320 | [前](folio/before568-pack.png) → [後](folio/after568-pack.png) | [前](folio/before568-gems.png) → [後](folio/after568-gems.png) | [試演](folio/after568-book.png) |
| 667×320 | [前](folio/before667-pack.png) → [後](folio/after667-pack.png) | [前](folio/before667-gems.png) → [後](folio/after667-gems.png) | [試演](folio/after667-book.png) |
| 844×390 | [前](folio/before844-pack.png) → [後](folio/after844-pack.png) | [前](folio/before844-gems.png) → [後](folio/after844-gems.png) | [試演](folio/after844-book.png) |
| 1280×720 | [前](folio/before1280-pack.png) → [後](folio/after1280-pack.png) | [前](folio/before1280-gems.png) → [後](folio/after1280-gems.png) | [試演](folio/after1280-book.png) |

![上方裝備與下方背包](folio/after844-pack.png)

上半部沿人體位置放七個真實部位，左邊同步顯示穿戴外觀，右邊可查看通貨。下半部保留多格實物、稀有度、保護與篩選。橫向小螢幕採長方形格子，拖曳分別按行高與欄寬定位。568 寬時一格約 48×22 CSS 像素，較大的裝備跨多格。點按或長按開啟詳情，卡片停在選取物的另一側。按「移位」會收起卡片，讓所有空格都能點到。

[物品](folio/after844-item.png) · [比較](folio/after568-compare.png) · [打造](folio/after844-forge.png) · [角色屬性](folio/after844-stats.png) · [傳奇與連線](folio/after844-linked.png) · [快捷配置](folio/after844-choose.png)

## 試演如何運作

![雙生輔助與相容技能](folio/after844-book.png)

1. 點裝備及孔洞或待鑲寶石，試看同組實際連線。從行囊進入時套用試穿屬性。圖鑑收錄 30 種主動與 40 種輔助，可搜尋未持有的寶石。圖鑑不會配發物品。
2. 主動「原始」採一級空裝無連線。「構築」套用等級、詞綴、同組相容輔助、傳奇、印記與契約。圖鑑其他主動技能會假設置於這組，僅保留相容連線。輔助比較在孔組中使用相容的實際主動，在圖鑑中用預選的示範技能。兩側分別重算內建與實體輔助，避免重複計費。若已由傳奇提供，拿掉同名寶石可能只改變能耗。
3. 滑動右欄查看數值。單擊基準由正式戰鬥的 directDamage 計算，條件倍率、暴擊與敵人狀態會影響跳出的實際傷害。冷卻與動作鎖分別列出，固定步進會影響實際連發間隔。生命、能量與冷卻顯示的是展示角色的即時狀態。展示使用指定敵人位置與觸發條件，包括必暴擊、瀕死、冰緩、燃燒或先召喚。試演循環只截取一段動作，完整持續時間以表格為準。
4. 每次只建立一個隔離 Combat，沿用 60 Hz 更新、角色圖集與 Combat.draw。每兩步繪製一次 240×100 畫布。獨立序號與亂數來源同時涵蓋敵人和特效，無掉落、無音效。切換時取消前一個動畫回呼，離開時釋放試演參照。展示沒有影片下載，操作錄影只在開啟連結時載入。未增加付費素材、API 或存檔欄位。

[早期實際試播取樣](folio/pilot.png) 由上到下為火焰彈、延遲爆炸、再加多重投射。每列依次取起手、飛行、碰撞及後續畫面。最小尺寸另測[六孔同屏](folio/six.png)、[單塔](folio/single.png)、[雙塔](folio/twins.png)、[雷鳴織網](folio/ray.png)和[鏡面折返](folio/mirror.png)。

## 測試與限制

- 執行 `npm ci`、`npm run build`。執行 `node tests/folio.mjs` 跑 70 組雙側模擬，禁止使用全域亂數，檢查相容、數值、命中、條件效果及傳奇同名處理。鏡面刻意朝牆射擊，加入前應無命中。另跑 combat、weapons、guild、inventory、forge、build-review。
- 啟動 `npm run dev -- --port 5185`，以 Node 執行 tests 下的 vault.mjs、folio-ui.mjs、folio-small.mjs、gear.mjs、forge-ui.mjs、armory.mjs、smith.mjs、touch.mjs、hall.mjs、vault-legacy.mjs。更新截圖可設定 `OUT=docs/folio/`。涵蓋滿格交換與失敗回復、實際拖曳、保護整理、打造消耗、倉庫、舊檔溢出取回、寶石裝卸與技能配置、屬性、重載。六孔壓力測試用臨時孔組，檢查未捲動前所有按鈕都在欄內，再逐孔點按。
- [第一層遊玩報告](folio/run.json) 以 `FORGE=1 SEED=731 FLOORS=1 SHOTS=/tmp/ node tests/run.mjs` 執行。模擬鍵鼠與時鐘，第一層 111 擊殺、零死亡、30 次拾取，完成傳奇打造、重載與重新入場傷害檢查。未以完整玩家路線重跑全部樓層。
- 影片由 `node tests/folio-film.mjs` 擷取 844×390 Chromium 真實合成畫面，以時間戳和 ffmpeg 編碼。使用測試角色與遊戲生成的裝備，操作包含拖曳、比較、換裝、主動與輔助切換、搜尋及實際鑲嵌。沒有實體手機量測，無法據此保證真機的耗電、記憶體或長時間幀率。

### 雲端 Chromium 效能

844×390 觸控模擬，逐一點選 70 顆圖鑑寶石。計時從觸發選取至讀取版面尺寸完成，包含同步排版，未含送往顯示器的時間。最早整份清單重建時 P95 為 85 ms，改為只換右欄後三次測得 18.1、21.9、16.2 ms。最後一次雷鳴織網連續約三秒，瀏覽器回呼約 60 Hz，試演以 30 Hz 為繪圖上限。181 次試演回呼的 JavaScript 耗時 P95 為 1.1 ms，最大 3.8 ms。此數字包含不用重繪的回呼，不含 GPU 合成。切頁與關閉後回呼數停止增加，測試期間正式英雄、敵人、遊玩時間、技能、通貨和儲存內容前後一致，未呼叫全域亂數。
