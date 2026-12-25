# 永墜深淵 ｜ 四章場景與敵人美術驗收

[開始遊戲](https://lucypigr.github.io/New-prompt-test/) · [重製範圍](https://github.com/Lucypigr/New-prompt-test/compare/bcd1387...52e1e2d) · [最終版本發布檢查](https://github.com/Lucypigr/New-prompt-test/actions/runs/51849425289) · [四章首領實戰 MP4](https://raw.githubusercontent.com/Lucypigr/New-prompt-test/main/docs/court/duel.mp4)

[含觸控介面的四章精英群戰 MP4](https://raw.githubusercontent.com/Lucypigr/New-prompt-test/main/docs/court/packs.mp4) · [104 種敵人總覽](court/cast.webp)

## 同場景比較

每排左側是 `bcd1387`，右側是 `52e1e2d`。點圖表中的連結可看原尺寸。每章由上而下依[主線順序](campaign.md)排列。兩組截圖均保留遊戲介面。

|章節|關卡|普通怪與精英|王座戰|
|---|---|---|---|
|霧渡汀|01–05|[渡口至沉水聖堂](court/rooms1.webp)|[5 場](court/boss1.webp)|
|鹿蕨寨|06–11|[風車場至荊棘水道](court/rooms2.webp)|[6 場](court/boss2.webp)|
|赤砧隘|12–18|[赤砂裂谷至燼鐵熔爐](court/rooms3.webp)|[7 場](court/boss3.webp)|
|弦月臺|19–26|[第四章全境](court/rooms4.webp)|[8 場](court/boss4.webp)|

普通房採 844×390 手機視窗，殘酷難度，以 8481 加關卡索引為亂數種子，從 (312,114) 推進 62 個固定步。兩版逐關核對[角色、敵種、位置與精英旗標](court/positions.json)。王座戰取標準難度同一路線第 99 步。首領影片於四章最後一戰各取 4 秒，每 4 個模擬步讀一次實際戰鬥 Canvas，無 DOM 介面與音軌。15 fps 是採樣率，遊戲維持 60 Hz。

群戰影片另取第 1、8、14、26 關各三秒，40 級角色在殘酷難度進場後自動移動、施法、閃避。以每秒 15 格擷取瀏覽器實際畫面，逐一核對全部 180 格的玩家與敵人位置、血量、種類與精英狀態。左右版本的戰鬥資料完全一致。

[直向 390×844](court/phone390.webp) · [橫向 844×390](court/phone844.webp) · [小螢幕 568×320 第五層](court/phone568.webp) · [直向密集戰鬥](court/stress.webp)

## 敵人圖鑑

每行兩關，每關依序為三種敵人及首領。下圖取自正式 WebP 圖集的待機首格。精英在遊戲中另佩金色翼骷髏與破旗，沿用對應敵人的骨架。[白瀑冰源、燼鐵熔爐與凝星雪庭逐格圖](court/rigs.webp)可檢查肩甲、翼根、腰部和蛇身的接合。

![104 個敵人與首領待機格](court/cast.webp)

## 後續製作規範

依[共同開發架構第 13 章](https://app.notion.com/p/43e20ea5ce8b814293bbfe3a899a2c38)評估素材流程。現有鏡頭下，單位本體只有約 43–62 像素高。保留平面分件骨架和整數像素定位，沿用左右鏡像。這些動作共用姿勢與時序，沒有逐角度建立 3D 模型或為每一格獨立手繪。原創 ImageGen 母版經離線分件、像素縮製、調整關節、材質與暗部。沒有購買素材、使用付費 API 或租用 GPU。重建不需連線生成。

1. **先看遊戲原尺寸。** 以原有主角、村莊和異境為比例、光向及對比基準。先做一座普通房、一組精英和一場首領戰。固定鏡頭對比，縮到手機仍要看得出材質分界、攻擊方向和敵我。只改色相、尺寸、亮度或光圈不可驗收。
2. **環境。** 每關保留自己的門面、牆體及地域物件組合。16 組鋪面交錯使用，鏡射接縫，依材質和距離混合側邊風化，溝槽另鋪材質。24 種物件用於邊緣、角飾和王座徽記。烘焙凹凸與遮蔽後，再用門燈和既有局部光源補光。用實際房間圖和出入口檢查可走區域。裝飾不可偽裝成障礙物，陰影不可掩蓋警示或掉落物。
3. **敵人。** 固定每關三個基礎造型和一個獨立首領。`scripts/masters/faunaN.webp` 每格 160×160，順序對齊 `src/frontier.json` 族群及 `src/riftArt.ts` 索引。先辨認武器、頭肩、足、翅、甲殼與重心再選骨架。按動作檢查蓄力、命中、受擊和倒地，左右均要看。關節補片置於肢體下方。無足長蛇沿頸部連續彎曲，尾盤留在地面。精英標識不能遮住動作。
4. **圖集。** `public/campaign/<key>.webp` 為 1200×1296 無損圖。左 624 欄放場景與光照資料，右側從 x=624 起按 6 欄排 96×96 動作格，腳底錨點 (48,76)。每種占三列。待機 0–1、跑動 2–7、預備 8–10、出招 11–13、受擊 14、倒地 15–17。渲染跟隨既有戰鬥狀態，禁止為美術移動判定或改攻擊時間。發布替換同名資產時同步更新載入版本。
5. **拒收條件。** 單關壓縮檔達 1,100 KiB、少於一像素透明邊、空格、超過 20 像素的脫離區塊、重複首格、18 格少於 12 個不同畫面都應攔下。另放大檢視完整動作，連通檢查無法辨認腰部條紋、穿插、斷肢假接合與腳滑。本輪先修剪碰邊和蜘蛛足端，再於全員首格檢查發現補片覆蓋甲片與龍鱗，修正後重新輸出全 26 關。
6. **回歸。** 測試一般戰、精英群、王座、換房、重試、回村、重新載入及橫直向。精英標誌、血條和預警不可蓋住玩家。同步記錄冷進場、圖集大小、密集戰 P95 和記憶體變化。不要以降低全域畫質或減少敵人達成效能目標。保留舊版與新版本完整結果供追查。

## 可重現的實測

標準難度自動戰鬥兩版各完整通關 26 站，等級 1 → 40，擊殺總數各 7,689。逐站比對除執行耗時外的[通關資料](court/runs.json)，等級、清場、路徑和進度均相同。每站測試死亡重試、回村、重載及進入殘酷。腳本驅動瞄準、移動、施法、翻滾與藥瓶，直接定位到門、任務點和出口，無法替代全程徒步或真人難度評估。另以 v2 存檔在本機正式建置點選地圖、檢查鎖定、進場、暫停和撤回，核對 26 張副本圖及 1 張路線圖的內容。

[最終三輪數據](court/bench.json)使用桌面 Chromium 行動模擬與本機 Vite。測試第四章最後一關，角色 40 級，維持 40 隻高血量敵人，補充角色生命與魔力持續施法，尖峰 100 投射物與 128 個特效。每次先暖機 50 幀，再採 300 個 requestAnimationFrame 間隔。各欄取三輪中位數，毫秒欄以 ms 計。進場從呼叫 start 到切入戰鬥，並非公網下載時間。

|視窗|版本|FPS|平均幀時間|P95|進場|圖集傳輸時間|GC 後 JS 堆 MiB|外部儲存 MiB|
|---|---|---:|---:|---:|---:|---:|---:|---:|
|844×390|舊|59.41|16.83|16.8|34.0|5.8|10.03|7.12|
|844×390|新|58.25|17.17|16.7|59.6|8.6|9.36|7.20|
|390×844|舊|59.41|16.83|16.8|33.5|7.2|9.24|7.12|
|390×844|新|59.02|16.94|16.7|49.2|9.4|9.79|7.30|

最終六輪新版各自的 P95 在 16.7–16.8 ms 之間。關節修正前的[首輪版本數據](court/bench-preview.json)有一輪橫向 55.73 FPS、P95 33.3 ms。兩批的系統負載可能不同，不能將差異歸因於關節修正，也不能保證手機鎖定 60 FPS。

全部主線圖集約 22.2 MiB，按關卡載入。末關 WebP 從 244,312 增至 902,294 bytes。單張按 RGBA 估算由 3.09 增至 5.93 MiB，切圖時新舊圖可短暫並存。兩版各自以同一分頁逐站進出，無重新整理。每次進場強制 GC，再查 HTMLImageElement，兩版每次均只有該關的一個完整圖集物件。新版 JS 堆首站 6.92、末站 7.26、最高 7.53 MiB。[逐站結果](court/retention.json)不含瀏覽器解碼快取、GPU 或系統總記憶體。仍需實體 iPhone 測量行動網路冷載入、長時間發熱、掉幀與背景切回。

## 重建與重跑

在根目錄執行。離線製作環境為 Pillow 13.0.0、NumPy 2.3.5、SciPy 1.17.0。`scripts/masters` 內 58 份母版不進遊戲下載包。引入新母版可參考 `scripts/plates.py` 的透明區域分件和門面切割。修改既有關卡時保持索引和 `road.wins` 對應。

```sh
python3 scripts/campaign.py
python3 scripts/check_court.py
npm ci
npm run build
node tests/campaign.mjs
node tests/campaign-doors.mjs
```

分別於舊版 `bcd1387` 和新版啟動 Vite，使用 5194 和 5185 埠，或設定 `OLD_URL`、`GAME_URL`。設好 `CHROME_BIN`，在新版工作目錄執行。錄影整理另需 ImageMagick 和 FFmpeg。效能測試請避開編碼及其他測試負載。

```sh
OUT=/tmp/scenes node tests/court.mjs
GAME_URL=http://127.0.0.1:5194 OUT=/tmp/old node tests/campaign-play.mjs
GAME_URL=http://127.0.0.1:5185 OUT=/tmp/new node tests/campaign-play.mjs
bash scripts/court-reel.sh /tmp/old /tmp/new /tmp/scenes
OUT=/tmp/packs node docs/court/packs.mjs
ffmpeg -framerate 15 -i /tmp/packs/before/%d.jpg -framerate 15 -i /tmp/packs/after/%d.jpg -filter_complex hstack -pix_fmt yuv420p -c:v libx264 -crf 17 -movflags +faststart /tmp/packs.mp4
node docs/court/retention.mjs > /tmp/retention.json
for i in 1 2 3
do
  COMPARE_ROAD=1 OUT=/tmp/perf$i node tests/campaign-perf.mjs
done
```
