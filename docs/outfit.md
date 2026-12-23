# 守夜人的動態換裝

[遊戲](https://lucypigr.github.io/New-prompt-test/) ・ [遊戲內實錄 MP4](https://lucypigr.github.io/New-prompt-test/outfit.mp4) ・ [原始影片檔](../public/outfit.mp4)

![上排空手、劍與板甲、杖與板甲、杖與法衣。下排兩種普攻及兩種施法。](outfit/looks.png)

上排依序為[卸下武器](outfit/empty.png)、[長劍與板甲](outfit/knight.png)、[法杖與板甲](outfit/mixed.png)、[法杖與法衣](outfit/mage.png)。下排為[劍擊](outfit/knight-swing.png)、[杖擊](outfit/mage-swing.png)、[持劍施法](outfit/knight-cast.png)、[持杖施法](outfit/mage-cast.png)。以上裁切自 844×390 遊戲截圖。另有[初始裝備](outfit/starter.png)、[持劍閃避](outfit/knight-dash.png)與[持杖閃避](outfit/mage-dash.png)。

影片由 Chromium 畫面逐幀錄製，374 格、30 fps、無聲。使用遊戲的物品生成器準備兩組裝備及寶石，透過背包按鈕卸劍、裝杖及換回長劍，鍵盤跑八方向、進入第一層，用滑鼠普攻、Q 施法和空白鍵閃避。後段另開法衣存檔並重載。每兩個 60 Hz 更新取一幀，選單與造型對照有延長停留。影片不代表裝置的即時幀率。影片不隨遊戲下載。

## 美術與動畫

基準為 2a3526b。原本劍與身體共用一格，普攻和施法共用揮砍姿勢。參考 Notion《Advanced Game Architecture》及模組化像素人物、2D 骨架、3D 轉 2D 三篇技術紀錄。沿用原有像素座標和 Pillow 母版，以關節位置驅動分層精靈，可避免低解析度即時旋轉造成的邊緣變形。專案無對應 3D 模型與動作庫。新增美術為原創，未使用收費素材或 API。

- [繪製腳本](../scripts/wardrobe.py)共用腳底原點 (48,72)、朝向、肩膀、手腕、握柄及動作進度。五個方向配合整體鏡射呈現八向。每段六格，含待機、跑步、預備、普攻、閃避、受傷、死亡與施法。第一輪先在遊戲確認空手、劍、杖和服裝，再補頭部、手及靴。依逐格觀察調整朝上的收招、杖頭與頭冠距離、背面披風長度及側面眼部。
- [執行期合成](../src/wardrobe.ts)直接讀取五個穿戴欄。主手套跟隨握柄，另一手在施法時抬起。朝背面出招時將持械手排到披風與頭盔後面。卸下頭盔可看到白兜帽，卸下武器則空手。初始及舊版底材沿用物品圖示的第一種底材對應。飾品不改人物。物品圖示、整備 UI、v2 存檔及判定未改。
- 普攻和施法在戰鬥狀態中仍為 attack，只在繪製回呼選擇動作。伸展格涵蓋進度 24% 至 50%，對應普攻 32%、重擊 40% 及施法 26% 的原有事件時機，實際事件以固定步進為準。空手及法杖仍使用原本的近戰判定及弧光。技能彈道和射線保留原本的發射座標。
- 新增外觀時依裝備底材順序增加對應的繪製分支與輸出範圍，0 表示卸下。武器需定義握點及各護手的握持格，衣服需同步更新披風。所有部件共用時序。相同裁片只存一次，無須烘焙整套組合。以 Python 3、Pillow 13 執行 `python3 scripts/wardrobe.py` 重建 [PNG](../public/wardrobe.png) 與 [索引](../public/wardrobe.json)。另以 `python3 scripts/actors.py` 重建[敵人圖集](../public/foes.png)。敵人與原圖第 2 至 17 列逐像素一致。

## 驗證與效能

開發站使用 `npm run dev -- --port 5185`。下列紀錄來自雲端 Chromium，未使用實體手機。

- `node tests/wardrobe.mjs` 比對五個部位各三種狀態的 243 張側面待機像素，結果全部不同。空裝與兩套完整穿戴各檢查八方向、八段動作、每段六格，共 1,152 格非空。八方向接觸格的劍刃與杖端最短向前投影均為 30 像素。200 次劍杖交替包含換裝、儲存與一次繪製呼叫，不含螢幕呈現或手指操作。[數據](outfit/check.json)
- `node tests/outfit.mjs` 搭配 FFmpeg 重錄。另通過 motion、cadence、actors-audio、gear、touch、feel、session、combat、inventory、build-review 及四層自動回歸。實際掉落後[選取](outfit/found.png)、[比較](outfit/comparison.png)、[鑲嵌](outfit/linked.png)、[施法](outfit/cast.png)。加速戰役解鎖第五層。
- 舊角色圖集 4032×2016。現行敵人 4032×1536、人物 1024×659 共 981 個獨立裁片。以每像素四位元組估算，圖集解碼由 31.0 降至 26.2 MiB。另有 96×96 單格合成快取及約 113 KiB 的 JSON 索引檔。估算不含瀏覽器、GPU 副本及解析後的物件。舊圖集保留給舊版網頁，現版未引用。
- `node tests/outfit-performance.mjs` 另以 127.0.0.1:5199 啟動 2a3526b。相同種子、844×390、進場長按施法六秒，依舊、新、新、舊順序，分別為 59.5、59.5、59.2、59.3 FPS，P95 為 16.7、16.8、16.8、16.8 ms。[交錯量測](outfit/combat.json)。另一次包含截圖、射線、死亡及重試流程的 session 測試在六秒採樣段為 [52 FPS，P95 33.4 ms](evidence/frames.json)。短測無法確認真機熱降頻、實際觸控延遲或持續幀率。自動畫格檢查也無法保證所有組合在每一幀都無遮擋瑕疵。
