# 永墜深淵 · 交接

## 視覺基準與授權

[五案](concepts.png) 包含沉水聖堂、骸骨藏書庫、綠蝕水道、熔火工坊、星象觀測臺。首選聖堂的藍灰石面、青色側光、燭火、白兜帽與藍綠披風。為了八方向手感，實際遊戲用水平與垂直橋道取代概念圖的斜向透視。對照 [房間圖](decor-preview.png)、[戰鬥](evidence/desktop.png) 與 [交叉審查](review.md)。修訂包括地毯、殘頁、地面積水、王座專屬背景、減弱近身爆破、控制面板遇敵淡出、缺能提示、門口導航。

概念圖以及 public 下的 chapel.png、throne.png、props.png 是本案以內建圖片工具生成的原創背景與道具圖集。動態光源、火星、遮擋、戰鬥、技能動畫與樓層配置在執行時繪製。自繪角色和裝飾、CC0 音效及原創音樂見 [角色與音訊](actors.md)。圖示來源、改作與 CC BY 3.0 署名見 [授權清單](../public/runes/CREDITS.txt)，遊戲暫停選單可開啟清單。無執行期第三方付費服務。

## 系統分工

- Vite 與 TypeScript。評估了 Phaser 3.90 搭配 WebGL、Shader 與原生 Canvas 2D。這一版每次只需顯示一座固定尺寸房間，使用快取地板、圖集裁切、加色光斑及粒子便能完成。選用 Canvas 2D，免去 WebGL 上下文與著色器管理，也能逐像素檢查碰撞。實測見下，沒有對兩種引擎做跑分比較。
- src/main.ts 管理營地、房間切換、戰役結算、觸控與鍵鼠、HUD 和固定 60 Hz 更新。長幀最多追趕 100 ms。視窗失焦暫停，縱向畫面暫停模擬。src/world.ts 以種子產生九室相連的地圖，各房出口、障礙、寶箱與敵群不同，共用聖堂結構，以橋道切換場景。src/decor.ts 按房號快取單層地飾。
- src/combat.ts 管理技能資料、相容規則、命中事件、敵人與王的狀態機。64 像素分格查詢、投射物回收、src/combatFx.ts 的 128 效果槽與 260 粒子槽有助控制密集施法的分配。src/actors.ts 切換圖集。src/audio.ts 使用 Web Audio。
- src/gear.ts 管理七部位、四種稀有度、詞綴、寶石與存檔 abyssfall.gear.v1。主動技能與輔助索引有存檔意義，擴充時應新增在尾端或遷移舊存檔。輔助每顆增加 16% 基礎能耗，單技能不可重複裝同一輔助。過量吸血受回復額度限制。

## 實際遊玩與驗收範圍

開發站在 5185，測試用 Linux Chromium。以下腳本從專案根目錄執行。測試截圖來自遊戲執行或標明的模組場景，不是概念圖。

| 測試 | 結果 |
|---|---|
| node tests/run.mjs | [四層連跑](evidence/run-4.json)，種子 627，實際瀏覽器以合成鍵盤與指標操作，靜音並加速遊戲時鐘。成功各層 140.8、143.7、147.5、179.6 秒，合計 611.6 秒、759 次擊殺，不計第四層首次陣亡的那輪。包含重試共記錄 136 次拾取操作、33 次換裝操作、等級 19，重載解鎖第五層。選裝由腳本立即完成，不能推定真人通關時間。 |
| node tests/build-review.mjs | [構築交叉測試](build-review.md)，含連鎖、正面投射、異常與裝備搭配。 |
| node tests/feel.mjs | 844×390 雙指移動與向上甩射。首輪三發的中心角由 [−0.35](director/before.json) 修正為 [−1.57](director/after.json) 弧度。時間欄包含測試觸控派送與瀏覽器排程。另見[小螢幕審查](director-visual.md)。 |
| node tests/motion.mjs | [八方向出劍與步態](motion.md)。 |
| node tests/combat.mjs | 8 顆主動與 12 顆輔助之間的相容配對抽測、各怪攻擊、群體戰和首領。並未窮舉所有排列。 |
| node tests/touch.mjs | 844×390 雙指搖桿、施法、閃避、暫停、寶石。[實際畫面](evidence/cast.png) |
| node tests/session.mjs | 更換射線、重載、實際施法、死亡後重試。[6 秒取樣](evidence/frames.json) 平均 58.8 FPS，幀間隔第 95 百分位約 16.8 ms。僅代表這次雲端 Chromium 短測。 |
| node tests/desktop.mjs | 實際鍵鼠、暫停，另在場景放入三件測試用掉落物，以檢查拾取、換裝、重載。[裝備](evidence/inventory.png) |
| node tests/gear.mjs http://localhost:5185 | 獨立模組，以測試物品確認滿背包、窄幅捲動、換裝、寶石互斥與保存。 |
| node tests/actors-audio.mjs | 動畫格、音效解碼、觸控解鎖及靜音。 |
| node tests/decor.mjs | 輸出房間畫面對照。 |
| GAME_URL=http://localhost:5185 node tests/combatVisual.mjs | 獨立戰場檢查技能光效與角色。 |

尚待真機核對 iOS Safari 的安全區、音效切換、持續運行熱降頻及手指遮擋。地圖為同一遺跡的隨機組合，四層後沿用同一首領並提高難度。存檔限同瀏覽器同來源，清除網站資料後無雲端復原。
