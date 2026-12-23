# 《永墜深淵》獨立觸控與視覺試玩

基準版本 `d1a98eb`。在 Vite 開發伺服器上用 Chromium 模擬手機，透過 Playwright 點擊與 CDP 雙指觸控操作。以固定亂數種子 116 開始，未改寫遊戲角色、敵人或資源。畫面擷取與幀率會影響出招時機及敵人位置。未用實機測試。

## 首發瞄準

[左拖畫面](director-visual/before-small-drag.png) 的虛線指向正左，火球卻飛向左下。[戰鬥紀錄](director-visual/before-events.json) 顯示，手指按住約 75 ms、尚未拖動時，第一發火球就已射出，中心角 2.62 rad。向左拖 45 px 後，第二次連發才對齊 3.14 rad。建議先區分短按與拖曳，放開短按立即自瞄，跨過拖曳門檻便採用指定方向。

## 小螢幕與戰鬥

- 568×320 的[營地](director-visual/before-small-camp.png) 保留中央傳送門、兩側工作台與入場按鈕的辨識度。[裝備](director-visual/before-small-inventory.png)與[輔助寶石](director-visual/before-small-supports.png)三欄可見，但輔助選項每列約 28 px 高，暫停鍵寬約 25 px，誤觸風險偏高。
- [雙指移動並施放](director-visual/before-small-move.png)時，角色由 (312,194) 移至 (384,240)，同時繼續射擊。放開再閃避可正常位移。暫停、調整尺寸至 844×390、繼續作戰均成功。
- [第二波](director-visual/before-fight7.png)的法術紅圈與敵人輪廓清楚。右下按鈕隨敵人靠近一起變淡，冷卻文字也難辨識。[閃避](director-visual/before-fight10.png)曾顯示 0.0，建議剩餘時間向上取到十分之一秒。
- 第二波從 19.05 秒至 24.48 秒皆剩一敵。[最後一幀](director-visual/before-finish.png)看不到敵人，欠缺搜尋方向。可在殘敵離開視野時提供邊緣箭頭。本次走位採固定圓周路線，未主動尋敵，未通過首房。

## 重測

啟動 Vite 開發版後執行 `GAME_URL=http://localhost:5185/ VERSION=review node tests/director-visual.mjs`。需安裝 Playwright，Chromium 路徑可用 `CHROME_BIN` 指定。輸出位於 `docs/director-visual/`，以 VERSION 區分批次。

## 改版後複測

- [左拖連發](director-visual/after-small-drag.png)與[左甩立即放開](director-visual/fixture-small-drag.png)均通過。這輪以 25 ms 等待後向左移動 45 px，兩次拖動前都未扣魔，首發三顆火球角度為 3.00、3.14、3.28 rad。[快速放開的紀錄](director-visual/fixture-events.json)中，角色原先朝向 −0.86 rad。此測試涵蓋快速手勢，超過 105 ms 後才拖動仍可能先觸發自瞄。
- [小螢幕暫停鍵](director-visual/after-small-move.png)已加寬，冷卻末段顯示 0.1。[輔助寶石列](director-visual/after-small-supports.png)高約 36 px，最後一排需要[向上滑動](director-visual/fixture-scrolled.png)，觸控可達。[角色靠近技能區](director-visual/after-fight6.png)時，0.3 和 0.1 尚可辨識，角色仍會與按鈕部分重疊。
- [戰鬥紀錄](director-visual/after-events.json)顯示，未改寫遊戲狀態的雙指操作在遊戲時間 23.33 秒[清完首房兩波](director-visual/after-finish.png)，生命 108。與基準回合的敵人組合、數量及時機不同，無法直接比較通關速度。
- 獨立的顯示測試以 `PROBE=1 VERSION=fixture` 啟用。完成左甩及閃避後，固定角色與單一敵人的位置以檢查箭頭。[敵人在視野外](director-visual/fixture-offscreen.png)時，角色左上有紅色箭頭，箭頭填色共 23 個原色像素。[敵人進入視野](director-visual/fixture-onscreen.png)後降至 0，通過自動斷言。這段定位測試不計入通關結果。
