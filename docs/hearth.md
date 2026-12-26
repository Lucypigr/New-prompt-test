# 永墜深淵 · 旅人與四村

[正式遊戲](https://lucypigr.github.io/New-prompt-test/) · [四村移動影片](https://lucypigr.github.io/New-prompt-test/hearth-towns.mp4) · [六職業實戰影片](https://lucypigr.github.io/New-prompt-test/hearth-classes.mp4) · [動作分解](hearth/steps.png) · [Blender 附件母版](../scripts/hearth/Traveller.blend) · [最終發布流程](https://github.com/Lucypigr/New-prompt-test/actions/runs/51923971585)

基準 481cdde。玩家、村民與四村主體於 6635626 更新，外圍水車、古樹祭壇、礦口及月殿於 feea08e 補烘焙。延續[黑曜鑄脈](kiln.md)、[全境美術](realms.md)和[共同開發架構第 13 章](https://app.notion.com/p/43e20ea5ce8b814293bbfe3a899a2c38)的多方向預渲染做法。模型、動作、材質組合為專案自製，沿用庫內的材質和既有像素零件。沒有新增外部圖庫或付費服務。

## 同鏡頭遊戲畫面

**橫向上舊下新，直向左舊右新。** 點圖可以看原尺寸。兩次使用相同職業初始裝備、相同亂數初值及固定步數。Playwright 攔截本機 Vite 的入口模組，定位測試角色，確認主角位置、攝影機、職業和敵人數一致，再用瀏覽器擷取 PNG。正式遊戲不含測試入口。

|地區|廣場|外圍地標|外圍位置|影片起點|
|---|---|---|---|---|
|霧渡汀|[橫](hearth/0-wide.png) · [直](hearth/0-tall.png)|[水車橫](hearth/10-wide.png) · [直](hearth/10-tall.png)|791,372|[0 秒](https://lucypigr.github.io/New-prompt-test/hearth-towns.mp4#t=0)|
|鹿蕨寨|[橫](hearth/1-wide.png) · [直](hearth/1-tall.png)|[古樹橫](hearth/11-wide.png) · [直](hearth/11-tall.png)|805,528|[5 秒](https://lucypigr.github.io/New-prompt-test/hearth-towns.mp4#t=5)|
|赤砧隘|[橫](hearth/2-wide.png) · [直](hearth/2-tall.png)|[礦口橫](hearth/12-wide.png) · [直](hearth/12-tall.png)|746,192|[10 秒](https://lucypigr.github.io/New-prompt-test/hearth-towns.mp4#t=10)|
|弦月臺|[橫](hearth/3-wide.png) · [直](hearth/3-tall.png)|[月殿橫](hearth/13-wide.png) · [直](hearth/13-tall.png)|796,525|[15 秒](https://lucypigr.github.io/New-prompt-test/hearth-towns.mp4#t=15)|

![鹿蕨寨廣場同鏡頭](hearth/1-wide.png)

|職業|初始武器|實戰畫面|影片起點|
|---|---|---|---|
|沉鐘衛|鐵誓重錘|[橫](hearth/4-wide.png) · [直](hearth/4-tall.png)|[0 秒](https://lucypigr.github.io/New-prompt-test/hearth-classes.mp4#t=0)|
|緋影|幽棘匕首|[橫](hearth/5-wide.png) · [直](hearth/5-tall.png)|[3.5 秒](https://lucypigr.github.io/New-prompt-test/hearth-classes.mp4#t=3.5)|
|霧獵手|月杉弓|[橫](hearth/6-wide.png) · [直](hearth/6-tall.png)|[7 秒](https://lucypigr.github.io/New-prompt-test/hearth-classes.mp4#t=7)|
|潮星使|迴聲法杖|[橫](hearth/7-wide.png) · [直](hearth/7-tall.png)|[10.5 秒](https://lucypigr.github.io/New-prompt-test/hearth-classes.mp4#t=10.5)|
|渡魂師|暮鴉鐮|[橫](hearth/8-wide.png) · [直](hearth/8-tall.png)|[14 秒](https://lucypigr.github.io/New-prompt-test/hearth-classes.mp4#t=14)|
|燭誓者|暮鋼長劍|[橫](hearth/9-wide.png) · [直](hearth/9-tall.png)|[17.5 秒](https://lucypigr.github.io/New-prompt-test/hearth-classes.mp4#t=17.5)|

影片取自 6635626 的遊戲 Canvas，四村廣場往返各 5 秒，黑曜鑄脈遭遇戰各 3.5 秒。每三個固定 60 Hz 模擬步取一格，20 fps、844×390、無聲，外層按鈕未錄入。四個外圍地標請看最後一版對照圖。動作分解使用正式合成器，各職業上排為斜前跑步和攻擊，下排為斜後閃避和施法。

## 角色與附件規格

[people.py](../scripts/hearth/people.py) 定義骨架、身體、面孔、髮束、頭帶、布衣、袖口及靴子。頭部與軀幹以關節矩陣定位，肢節連接肩肘腕和髖膝踝。角色間調整下顎、肩寬、重心、髮束和衣襬長度。為維持握柄位置，既有持械側手臂和手掌繼續使用原武器軌，副手與腿部共用標準動作。沒有更改初始物品、技能、數值或存檔。

- [master.py](../scripts/hearth/master.py) 從同一套關節運算輸出可編輯的 15 骨 Armature。庫內保存沉鐘衛參考檔，其他職業用下方指令匯出。骨架以父子變換和逐格關鍵幀定位。每次匯出會比對所有骨頭原點，避免父骨伸縮改變附件的位置。編輯器內的手腳和材質是裝配參考。正式像素使用程式母版重建網格、取樣和著色，直接修改 blend 不會自動回寫程式。
- 以像素為建模單位，+X 向畫面右，+Y 朝觀察者，+Z 向上。正交投影，人物俯角 0.34 弧度。取樣工作格 48×56，2 倍超採樣，腳底 (24,44)。合成格 96×96，腳底 (48,72)。佩戴頭部對 head，胸甲對 chest，披風對胸背，鞋對 foot±1，副手對 hand-1，主手對 hand1。不要逐幀重新置中。
- 方向 d 為 -2、-1、0、1、2，對應北、東北、東、東南、南。朝左的三個方向在合成後鏡像。動作 p 依序為待機、移動、蓄力、普攻、閃避、受擊、死亡、施法，各六格。步行及跑步沿用同一移動狀態和原有節拍。攻擊和施法保留接觸時間窗。死亡時沿用整組裝備共用的傾倒與壓縮，編輯器骨架只顯示傾倒前的姿勢。
- [weave.py](../scripts/hearth/weave.py) 讀法線、深度及材質，生成色階、暗邊和眼部像素，裁透明邊、去重，RGB 每通道保留五位，再用無損 WebP 封裝。每軌以 6 × ((d+2) × 48 + p × 6 + 格號) 取六個整數，依序為來源 x、y、寬、高、合成 x、y。主手取 wardrobe.json 的 grip{武器編號}0 裁格中心，背向先畫武器、前向後畫。下一批武器須同步驗證握柄、攻擊尖端、手套和前後遮擋。
- [wardrobe.ts](../src/wardrobe.ts) 分別判斷頭部及身體的初始物品標記。未選職守夜人以第一套身形顯示原有初始物品，移除頭具顯示髮型，卸甲改穿內衫。普通掉落即使和初始物品同底材，也走原本裝備圖層。穿戴時裝保留原合成順序。舊武器、重甲、傳奇、時裝沒有整批改成 3D。

## 村莊與居民

[architecture.py](../scripts/hearth/architecture.py) 建立海港斜屋、林間山牆、熔爐煙囪、月臺穹頂、地標、傳送門、攤位、工坊、植栽和橋。重看實景後改了鹿蕨寨的屋脊、外圍建築和弦月臺石柱。[district.py](../scripts/hearth/district.py) 以既有地形與材質拼接路面、河岸、林地、投影和局部光源，保留原有手繪零件。依原放置點合成，重複圖塊共用圖集位置。村民使用同一人體生成器、六格待機和六格步態，回收與兌換攤位沿用手繪工作檯、工具和秤盤動作。

四份村莊 JSON 只有 sprites 不同，原有 1,678 個地形碰撞區、服務座標及橋位未改。交易攤另沿用八個動態加入的碰撞區。進村只保留目前村落圖集的程式引用，靜態場景先合成，人物、局部光源、煙霧及前景遮擋在遊戲內更新。56 關圖集、村莊功能與角色資料均未改動。

## 實測

- [逐關節動作抽樣](hearth/steps.png)使用遊戲合成器。六職業、八方向、八個動作和六個步進值共 2,304 次渲染，檢查畫面有內容、上下界和卸裝、換回初始裝備、同底材掉落裝與時裝切換。另跑 [wardrobe 回歸](hearth/check.json)，200 次換裝中位數 0.2 ms，P95 0.4 ms。程式檢查與抽看畫面無法排除所有稀有裝備組合的小範圍穿插。
- [橫向路線](hearth/walk.txt) · [直向路線](hearth/walkT.txt)。跑 paths.mjs，用一般輸入和碰撞走到四村九處服務點，逐一檢查介面開啟與離開。這兩份路線取自 6635626。地標修訂後再次對照所有碰撞區和座標，發布流程另跑 paths.mjs。
- settlement.mjs、trade-live.mjs、combat.mjs、stars.mjs 與 silk.mjs 涵蓋[過橋](hearth/bridge.png)、[倉庫](hearth/vault.png)、[商店](hearth/market.png)、[工坊](hearth/forge.png)、[工藝結果](hearth/stamped.png)、行旅、拆解、兌換、初始技能、舊角色、換裝及重載。另以 568×320 小螢幕跑行旅、服務和橋面。以下 NPC 實景沿用這次路線擷取。

|地區|回收|兌換|
|---|---|---|
|霧渡汀|[商人](hearth/trader0-7.png)|[商人](hearth/trader0-8.png)|
|鹿蕨寨|[商人](hearth/trader1-7.png)|[商人](hearth/trader1-8.png)|
|赤砧隘|[商人](hearth/trader2-7.png)|[商人](hearth/trader2-8.png)|
|弦月臺|[商人](hearth/trader3-7.png)|[商人](hearth/trader3-8.png)|

### 手機視窗與負載

Linux 雲端 CPU、Playwright Chromium 行動觸控模擬，舊 481cdde → 新 feea08e。兩版均為本機 Vite，使用潮星使。每組各一輪，數字會受瀏覽器和主機排程影響。未實測實體 iPhone 的發熱、低電量模式、Safari 記憶體上限或行動網路。

[四村原始資料](hearth/towns.json) · [密集戰鬥原始資料](hearth/perf.json)

村中持續移動，預熱 20 幀，取 150 個 requestAnimationFrame 間隔。黑曜鑄脈用 10 房布局，單房維持 40 敵、連續施法及最多 128 特效，預熱 50 幀後測 300 幀。時間為毫秒，記憶體為 MiB。村莊準備時間包含測試角色初始化、進村及預合成，第一村已在啟動時載入。戰鬥量的是啟動異境到進房。JS 堆及外部緩衝為 CDP 強制回收後讀數，不含完整裝置圖形記憶體。

|地區|畫面|平均 FPS|P95 幀時間|準備時間|JS 堆|外部緩衝|
|---|---|---:|---:|---:|---:|---:|
|霧渡汀|橫|60.0 → 60.0|16.8 → 16.7|19.2 → 12.4|7.7 → 7.6|4.2 → 4.1|
|鹿蕨寨|橫|60.0 → 60.0|16.8 → 16.7|125.5 → 82.9|7.7 → 7.7|4.2 → 4.1|
|赤砧隘|橫|59.2 → 58.8|16.8 → 16.7|69.7 → 116.2|7.5 → 7.8|4.2 → 4.1|
|弦月臺|橫|60.0 → 60.0|16.8 → 16.7|143.3 → 164.6|7.8 → 7.9|4.2 → 4.1|
|霧渡汀|直|60.0 → 60.0|16.7 → 16.7|3.2 → 2.3|7.6 → 8.0|4.2 → 4.1|
|鹿蕨寨|直|58.1 → 60.0|16.8 → 16.8|136.3 → 102.5|7.7 → 7.7|4.2 → 4.1|
|赤砧隘|直|60.0 → 60.0|16.8 → 16.8|86.4 → 224.6|7.4 → 7.8|4.2 → 4.1|
|弦月臺|直|59.2 → 59.2|16.7 → 16.8|101.4 → 147.0|7.9 → 7.9|4.2 → 4.1|
|黑曜鑄脈|橫|59.6 → 59.4|16.7 → 16.7|70.4 → 60.4|9.4 → 9.1|7.5 → 7.2|
|黑曜鑄脈|直|59.4 → 59.6|16.8 → 16.7|55.6 → 60.0|8.7 → 9.1|7.4 → 7.1|

本機首次載入到遊戲可用，橫向 1168 → 1061 ms，直向 955 → 1203 ms。四村正式圖集壓縮後各約 1.1–1.6 MiB，切換部分村莊需要較長時間。角色圖集 1024×1483，約 717 KiB，RGBA 展開約 5.79 MiB。NPC 圖集約 239 KiB，展開約 2.95 MiB。進村另有當前村落圖集、光照貼圖和預合成畫布。推算值未包含瀏覽器額外副本。

## 重建

已從 feea08e 的乾淨工作副本重新執行模型、色階、圖集、地形與照明流程。最後一步需可啟動 Chromium，在同版本 Vite 上另行執行。角色 WebP 及 JSON、NPC PNG、四張村落圖集、四份座標 JSON 和四張光照圖共 15 個檔案，均與提交版本逐位元組一致。編輯用 blend、影片與螢幕截圖不在這項比對內。

Blender 4.3.2 CPU、Python、NumPy、Pillow、SciPy、Node、Playwright、Chromium 與 FFmpeg。在根目錄安裝鎖定依賴，先啟動 5185 本機 Vite。build.sh 最後會讀取這個伺服器來烘焙四張村莊光照圖。腳本會覆寫正式圖集、村莊 JSON 與參考 blend，請將個人編輯檔另存。

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5185 --strictPort
```

另一個終端執行以下指令。單獨匯出時用職業索引 0–5 和希望的輸出路徑，範例為潮星使。

```sh
WORKERS=3 bash scripts/hearth/build.sh
blender -b -t 1 --python-exit-code 1 -P scripts/hearth/master.py -- 3 ../scratch/Tide.blend
npm run build
node tests/travellers.mjs
node tests/paths.mjs
TALL=1 node tests/paths.mjs
```

比較時另開 481cdde 的 Vite 5194。角色與村落擷取使用相同鏡頭。MP4 只取四村中心與六職業戰鬥片段。

```sh
FILM=1 node tests/hearth.mjs
TALL=1 OUT=../scratch/vertical node tests/hearth.mjs
bash scripts/hearth/reel.sh
node tests/hearth-perf.mjs
KILN=1 TRAVELLER=1 OUT=../scratch/timing node tests/campaign-perf.mjs
```

## 發布覆核

[feea08e 的五個工作](https://github.com/Lucypigr/New-prompt-test/actions/runs/51923971585)均已通過，含 Pages 發布、正式網址的 Chromium 與行動 WebKit 驗證，以及正式圖集和影片的逐檔比對。

同一提交的 WebKit 前置測試有兩次失敗。第一次在戰鬥畫面轉向後 110 ms 未讀到閃避冷卻，第二次通過閃避但在六連線測試關閉寶石介面後出現 Target crashed。第三次完整通過，沒有變動程式、斷言或等待條件。本機 Chromium 的 24 次轉向與三次六連線重載施法均通過。工作區下載獨立 WebKit 時收到 403，WebKit 結果來自 GitHub Actions。兩次失敗的根因仍未確認，需留意實體裝置上的轉向與重載。
