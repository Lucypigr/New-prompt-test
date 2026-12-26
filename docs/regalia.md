# 永墜深淵 · 鍛造典藏

[正式遊戲](https://lucypigr.github.io/New-prompt-test/) · [動態圖鑑](https://lucypigr.github.io/New-prompt-test/regalia.html) · [全部裝備映射](../public/regalia.json) · [發布流程](https://github.com/Lucypigr/New-prompt-test/actions/runs/51943612210)

以 dc41121 為基準，遊戲提交 2ff62b4。承接[旅人與四村](hearth.md)、[56 座關卡](realms.md)與[共同開發架構第 13 章](https://app.notion.com/p/43e20ea5ce8b814293bbfe3a899a2c38)。Blender 4.3.2 使用 CPU 離線取樣，無外購、付費 API 或租用 GPU。遊戲仍使用 Vite、Canvas 2D 和固定 60 Hz。

## 實景

霧渡汀同位置的實際畫面截取，按最近鄰放大。從左至右為[布衣徒手](regalia/town4.png)、[長劍及匕首](regalia/town0.png)、[法杖及法衣](regalia/town1.png)、[傳奇劍與短刺](regalia/town2.png)、[戰斧及長鋒](regalia/town3.png)。[同一套傳奇的更新前後對照，上舊下新](regalia/compare.png)。

![五套裝備](regalia/lineup.png)

- [18 秒村莊走動與換裝](https://lucypigr.github.io/New-prompt-test/regalia-wear.mp4)從徒手開始，每 1.8 秒換一組，後半依序試穿幽冥、龍焰、煎蛋、長耳和卸下。前後版本與影片中的裝備透過開發測試直接配發，方便固定構圖與時間。一般玩家的裝備操作另外走 Inventory.take、equip、remove、commit 及重載。
- [14.4 秒黑曜鑄脈戰鬥](https://lucypigr.github.io/New-prompt-test/regalia-combat.mp4)依照遊戲排列每 1.8 秒切換一種擊殺效果。開發測試每段補出 20 名敵人，分兩批調低目標血量，從 Combat.hit 送入一般、召喚來源與持續傷害，重複命中同一敵人後核對擊殺計數。這是可重現的壓力場景，沒有測自然刷寶效率。兩段均錄自遊戲 Canvas，每三次更新取一張，20 fps，無音訊。
- [獄火](regalia/combat22.png) · [落雷](regalia/combat94.png) · [幽魂](regalia/combat130.png) · [氣球](regalia/combat238.png) · [骷髏](regalia/combat274.png)

## 衣裝典藏

村莊 → 背包 → 時裝。秘境、戰甲、趣味與擊殺分頁可預覽未取得項目。點動作切換待機、奔跑、攻擊、閃避、施法，角色自動轉向。現裝頁隱藏時裝，選任一部位看大圖。預覽不寫入穿戴狀態。擊殺分頁的示範動畫供試看，戰場播放依獨立品質開關決定。

[844×390 戰甲](regalia/salon1-844.png) · [390×844 趣味](regalia/salon2-390.png) · [568×320 擊殺](regalia/salon3-568.png) · [667×320 第二枚戒指](regalia/salon4-667.png) · [直向現裝](regalia/salon4-390.png)

![遊戲角色合成畫布的待機與攻擊](regalia/outfits.png)

|系列|依遊戲順序|需要通關次數|
|---|---|---|
|戰甲|幽冥收割者、龍焰近衛、星環使徒、霆光劍客、荊棘夜后、霜羽槍衛|0、3、6、9、12、15|
|趣味|煎蛋大師、荷塘領主、番茄勇者、蘿蔔急送、鐵桶骷髏、蜂蜜巡官|0、4、7、10、13、16|
|擊殺|獄火飛散、碎星流雨、雙雷落印、幽魂升空、霜晶崩裂、慶典紙花、飛天氣球、血翼骷髏|0、2、4、6、8、10、12、14|

本機跨角色累計，更新後成功結算的主線及異境通關才計入，上限 16。舊八套保留原機率、永久 ID、披帛與冠飾圖層。既有穿戴鍵與發現紀錄不變。新增 wins、finish.<角色槽>、detail 沿用 abyssfall.silk.v1. 前綴，時裝和擊殺分別選用，粒子和擊殺各有關、低、全三段。未啟用擊殺時不下載該圖集。未修改裝備 v2 序列化、戰鬥規則、技能及掉落表。

## 永久美術規範

1. [catalog.mjs](../scripts/regalia/catalog.mjs)以 gmData 的 frames 及 uniques 為準。59 底材包含 17 武器與六類各 7 件，213 傳奇包含 13 古傳、32 首領與 168 誓約。前三種古傳用長劍作主展示，再保留另 174 個底材組合，含非自然掉落相容形態。共 446 個裝備圖示和穿戴映射。星器 3、侵蝕 9、戰役遺物 4 使用額外紋章，可疊加。主副手共用武器 ID，兩戒共用戒指 ID。舊存檔未命名底材回退該槽首款，守夜與六職業的初始頭身維持原職業髮帶和外衣，卸除還原髮型和布衣。
2. [design.py](../scripts/regalia/design.py)的造型符號、琺瑯與切型依永久清單排列。新增先核對每個 ID 和名字，再增補對應工坊輪廓、裝飾與發光設定。不要重排舊 ID。擴充底材時必須同步維護古傳的固定編號區間、頁容量與映射測試，保留舊偏移。驗收不能只數模型，需檢閱縮圖和遊戲比例下的輪廓。相同詞綴的隨機數值共用造型。
3. [cast.py](../scripts/regalia/cast.py)以 Blender Mesh 和 BVH 建立幾何、深度、材質及法線。模型由程式重建，沒有為每件另存 .blend。頭胸腳用五個方向及最終畫布鏡像。武器以腕為原點，12 個角度與四分之一圈正交旋轉生成 48 向。弓弩橫軸另校準。頭、腳、空手取自 Hearth 共同 rig，原動作握點只讀取 wardrobe.py 的 grip。角色以足底 (48,72) 合成 96×96，死亡對整體套用一次倒地變換。主副手各有武器、手套、戒指。切勿再以截短裝備陣列代替副手攻擊。小型首飾在場景僅約 5–7 像素，辨識細節以現裝放大圖為準。
4. [pack.py](../scripts/regalia/pack.py)把共用零件裁切成單張 1024×1529 無損 WebP，解碼約 5.97 MiB，取代舊 wardrobe 和 inlay 兩張合計 10.71 MiB，亦不再按需載入 oathwear。每筆六數為來源 x、y、寬、高、相對掛點 x、y。mounted.json 含 446 件裝備、60 件時裝組件、7 組背飾和 16 枚紋章。舊版八套保有 silk.png。圖示只覆寫 relics-v7、treasury、oaths 的裝備格，古傳使用 ancients。地面傳奇圖示頁按需載入，未為整套組合另烘動畫。舊 PNG 保留供歷史頁和回歸參考。
5. [echoes.py](../scripts/regalia/echoes.py)製作像素擊殺圖集。唯一生產者為既有敵人首次死亡回呼，沒有新傷害路徑或隨機抽取。一般、精英、首領大小遞增，預先配置 14 格，低檔只用 5 格，滿額優先高階。換房清池。倒地 0.2 秒後才顯示，24 fps 共 16 幀，戰鬥預警仍繪在上方。
6. 製作中先查看長劍板甲及法杖法衣。首批發現下斬超界、弓弩軸向及共用傳奇形態重複，已增加腕部邊界、調整軸向與斧面、袖口、靴、裙甲等幾何。第二次補上肩背動作，改為正面選單縮圖。上線前重跑正反面和動態驗收，注意中心線、握點、短暫遮擋及低階機成本。

## 重建與驗收

從專案根目錄執行。完整烘焙前先在獨立工作目錄驗收 proof。catalog 會寫入中間清單，必須完成 pack 才能發布。既有圖集須保留，以便沿用非裝備格。

```sh
export KILN_TMP=/tmp/abyss-regalia OPENBLAS_NUM_THREADS=1
node scripts/regalia/catalog.mjs
blender -b -t 1 --python-exit-code 1 -P scripts/regalia/cast.py -- 0 1
python3 scripts/regalia/pack.py
python3 scripts/regalia/echoes.py
node scripts/oathbook.mjs
# 啟動本版 Vite 5185、基準版 Vite 5194 後
node scripts/regalia/gallery.mjs
OUT=../scratch/check FILM=1 node tests/regalia.mjs
OUT=../scratch/check bash scripts/regalia/reel.sh
node tests/wardrobe.mjs
OUT=../scratch/perfG KILN=1 TRAVELLER=1 node tests/campaign-perf.mjs
OUT=../scratch/stressG KILN=1 TRAVELLER=1 node docs/regalia/stress.mjs
npm run build
```

單工 0 1 可改用三個工序 0 3、1 3、2 3，全部結束才執行 pack。小樣在 cast.py 參數末加 proof，pack.py 也要加 proof，先看暫存 check.png，避免發布殘缺圖集。

[穿戴回歸](regalia/check.json)涵蓋 243 套對照、6,912 張方向動作抽樣及六職業 41,472 張畫面，200 次實際換裝與合成中位數 0.2 ms、P95 0.6 ms。另有[六職業雙持](regalia/swap.json)檢查穿脫九部位、卸主手時副手遞補、重新載入、20 套覆蓋還原、獨立收藏及按鍵。這些測試可抓空格、邊界及狀態錯誤，不代表每件物品在所有方向和動作均已人工逐格驗收。


## 壓力測試

雲端 Chromium 行動視窗，黑曜鑄脈、40 名敵人、戰鬥特效峰值 128，預熱 50 幀後取 300 幀。普通場景採用[原有測試](../tests/campaign-perf.mjs)。另以[裝飾負載腳本](regalia/stress.mjs)做低檔與全開各三輪，各欄取該三輪的中位數。以 LOW=1 選低檔，省略時使用全開。舊版使用職業初裝，新版在相同場景加星環使徒與每次畫面更新一次的氣球特效請求，持續觸及播放上限。額外注入只用於量測，未更改正式遊戲。表格依序列出舊版 → 新版。

|情境|視窗|FPS|幀 P95 ms|JS 堆 MiB|後備儲存 MiB|冷啟動 ms|進關 ms|
|---|---|---|---|---|---|---|---|
|普通|844×390|58.44 → 58.25|16.8 → 16.8|9.64 → 8.35|7.04 → 7.06|—|57.7 → 47.6|
|普通|390×844|52.63 → 56.96|33.3 → 16.8|8.94 → 8.48|7.0 → 6.89|—|55.5 → 54.9|
|低檔|844×390|56.96 → 59.02|16.8 → 16.8|8.9 → 8.44|6.96 → 7.75|1317 → 1126|57.2 → 50.6|
|低檔|390×844|55.39 → 59.02|16.8 → 16.8|10.29 → 9.74|7.21 → 7.75|1176 → 1241|54.6 → 61.5|
|全開|844×390|56.43 → 50.85|16.8 → 33.3|8.94 → 8.43|6.94 → 7.76|1220 → 1191|62.2 → 51.5|
|全開|390×844|57.33 → 56.78|16.8 → 16.8|9.47 → 8.5|7.2 → 7.88|1216 → 1219|63.3 → 55.9|

[普通](regalia/perf.json) · 低檔 [1](regalia/low1.json) [2](regalia/low2.json) [3](regalia/low3.json) · 全開 [1](regalia/full1.json) [2](regalia/full2.json) [3](regalia/full3.json)

冷啟動為新瀏覽器頁面走本機 Vite 到 loading 消失，受伺服器、解碼及機器負載影響。記憶體以 CDP 強制 GC 後的 Runtime.getHeapUsage 為準，不包含完整 GPU、影像解碼及系統記憶體。全開且持續滿載時橫向有可量測的幀時間退化，最低一輪約 48.5 FPS。遊戲預設兩項皆低，擊殺初始不選用。以上是雲端量測，沒有實體 iPhone 的 FPS、發熱、耗電或長時間遊玩證據。不能推論每台手機均穩定 60 FPS。

[傳奇全圖](regalia/legends.png) · [圖鑑與發布檔案比對腳本](regalia/inspect.mjs)。在根目錄執行 GAME_URL=https://lucypigr.github.io/New-prompt-test/ node docs/regalia/inspect.mjs 可驗證正式版。

## 發布紀錄

2ff62b4 的 [GitHub Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/51943612210) 五項工作皆成功。build 包含本次裝備映射、穿脫、時裝、收藏存取與圖鑑檢查。vault 驗證 WebKit 背包與轉向，deploy 發布 GitHub Pages，verify 和 webkit 以正式站執行瀏覽器回歸。WebKit 測試改以實際手腕外側的非透明像素驗證長劍卸下與裝回，避開對舊版特定青色的依賴。

本機 Vite preview 已核對 213 個傳奇圖示位置、四個篩選項目，以及 11 個新圖集、映射與影片檔案的位元組。這個工作區直連正式 Pages 的 HTTPS 代理傳回 403，未獨立核對線上的 11 個檔案。正式站的瀏覽器驗證由 GitHub 執行，並未涵蓋這 11 筆逐檔比較。驗收照片與影片均取自本次本機遊戲版本。
