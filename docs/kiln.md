# 黑曜鑄脈 · 像素場景與怪物驗收

[試玩](https://lucypigr.github.io/New-prompt-test/) · [怪群 6 秒](https://raw.githubusercontent.com/Lucypigr/New-prompt-test/main/docs/kiln/room-3.mp4) · [吞爐巨靈 9 秒](https://raw.githubusercontent.com/Lucypigr/New-prompt-test/main/docs/kiln/room-8.mp4) · [七套造型的動作拆解](kiln/cast.png) · [部署紀錄](https://github.com/Lucypigr/New-prompt-test/actions/runs/51899722118)

進村點中央傳送門，選「異境」→ 第 10 座「黑曜鑄脈」→「進入黑曜鑄脈」。隨機房間依存檔及種子而異。試玩時請留意熔溝與可走地板的界線、精英持盾的輪廓，以及首領舉錘時腳下的預警。這一版只處理一座，另外 29 座等美術驗收後再決定。

## 同鏡頭比較

以下為 Chromium 行動版視窗中的遊戲畫面。左為 fb6f3cf，右為 4eea4cb。兩次使用相同種子 1263582973、30 級測試角色、同一入口與固定步數。測試核對房間、角色位置、每個敵人的種類、精英狀態、座標與動作。可點圖看原尺寸。

| 舊版 | 新版 |
| --- | --- |
| ![北門與爐壁](kiln/before844-1.png) | ![雙爐像、鎖鏈拱門與熔溝](kiln/after844-1.png) |
| ![懸賞房](kiln/before844-3.png) | ![鑄鎖與持盾精英](kiln/after844-3.png) |
| ![吞爐巨靈蓄力](kiln/before844-8.png) | ![爐印與落錘預警](kiln/after844-8.png) |
| ![直向懸賞](kiln/before390-3.png) | ![直向懸賞](kiln/after390-3.png) |

直向另見北門 [舊](kiln/before390-1.png) / [新](kiln/after390-1.png) 與首領 [舊](kiln/before390-8.png) / [新](kiln/after390-8.png)。

錄影以測試腳本進房，移動並按住技能，每兩個 60 Hz 模擬步擷取一張實際戰鬥 Canvas，無音訊、無 HTML 控制層，輸出 844×390、30 fps。為觀察連續招式，錄影期間維持角色生命。正常通關另用專案的終局配裝自動操作，從航圖進場，沿可走路徑換房。種子 2503053246 的 [橫向](kiln/wide.json) 與 [直向](kiln/tall.json) 都觸發未冷星鐵、沸血與鋼羽，擊殺 143，取得炬鋒突襲，勝場加一並結算回村。這兩套腳本只用於測試，沒有發行到遊戲。

## 由模型到實際像素

參考 [共同開發架構第 13 章](https://app.notion.com/p/43e20ea5ce8b814293bbfe3a899a2c38)。本次新增的模型、動作、色階、紋理和場景零件均為專案自製，無第三方模型、圖庫或生成式原畫。製作使用本機 Blender 4.3.2、Python、NumPy 2.3.5、SciPy 1.17、Pillow 13，無租用 GPU 或付費 API。GitHub Actions 沿用現有建置與 Pages 發行，玩家只下載編譯好的 2D 素材。

1. [模型與動作](../scripts/kiln/foundry.py) 以局部座標組合甲片、手甲、頭冠、武器及翼骨。爐甲巨像有雙煙囪和寬肩重拳，熔矛衛以長羽盔和矛尖指示衝刺，噴火蜥有下顎、骨翼及延遲擺尾。精英增加塔盾、肩刺或角冠，首領有獨立大錘、爐焰與披掛。保留既有左右鏡像，未新增八向怪物圖集。
2. 用 Blender 網格 BVH 正交射線取樣，單位為遊戲像素。每格 112×112、三倍取樣，保留面材質、法線、深度。[光照與收邊](../scripts/kiln/finish.py) 依材質色階、反光、遮蔽、熱光反射與覆蓋率處理，保護眼睛和爐口亮點。離線中間資料留在暫存目錄。遊戲沿用既有法線近似與光照快取，新增熔溝光源、火星與預警暗邊。
3. [建築](../scripts/kiln/architecture.py) 和 [地形](../scripts/kiln/tiles.py) 組合拱門、鏈條、立柱、熔爐、護欄、石板、黃銅嵌線、地鎖、深槽與地面爐印。沿用原有房間圖及碰撞資料，按房型與地形分組選擇爐溝、飛輪、鎖條或首領爐印。74 像素寬的熔溝分開繪製底邊，適應 54～72 像素深度。場景在進房時合成，沒有引進全地圖自動鋪磚引擎。
4. [打包](../scripts/kiln/pack.py) 將七組各 27 格放入 1120×1664 無損 WebP。待機 0–3、移動 4–11、蓄力 12–15、攻擊 16–19、受擊 20–21、倒地 22–26。普通與精英格為 80×80，首領 96×96。以腳下原點裁格，矛衛與首領向前多留武器空間。按需載入，另輸出圖鑑專用小圖。共用縮圖依 frontier.json 的 id 更新，已逐格比對其餘 21 列。
5. 原尺寸檢查曾發現近側巨錘遮住臉、矛尖藏在肩甲內及落錘超出格界。已調整持握側、轉體、前伸與裁切原點。手機視窗截圖中，熔溝與地印搶走預警對比，已壓低亮度並移除重複的首領提示。密集疊怪仍有相互遮擋，怪物和主角的相對尺寸、材質是否合意留待試玩判斷。

## 重建及驗收

在專案根目錄執行。預設暫存目錄 /tmp/kiln，可指定 KILN_TMP。先做 proof 並審視 sample.png，再執行全量烘焙。Blender 的 casting.blend 可檢查七個休息姿態，動作母版由 Python 維護。

```sh
blender -b -t 3 --python-exit-code 1 -P scripts/kiln/foundry.py -- proof
python3 scripts/kiln/finish.py
blender -b -t 3 --python-exit-code 1 -P scripts/kiln/foundry.py
blender -b -t 3 --python-exit-code 1 -P scripts/kiln/architecture.py
python3 scripts/kiln/pack.py
npm run build
node tests/combat.mjs
node tests/rifts.mjs
node tests/campaign.mjs
```

驗收時將舊版及新版 Vite 分別開在 5194、5185，或設定 OLD_URL、GAME_URL。需要 Playwright 與 Chromium。錄影及壓測分開跑。

```sh
MOVIE=1 OUT=/tmp/forgeQA node tests/kiln.mjs
for id in 3 8; do
  ffmpeg -framerate 30 -i /tmp/forgeQA/$id-%03d.webp -pix_fmt yuv420p -c:v libx264 -crf 16 -movflags +faststart /tmp/forgeQA/room-$id.mp4
done
KILN=1 OUT=/tmp/forgeQA node tests/campaign-perf.mjs
RIFT=9 FRONTIER=1 FROM=9 TO=10 VISUAL=1 ZEN=1 OATHS=1 ROLE=4 LEGION=1 LIGHT=3 OUT=/tmp/ktour node tests/hordes.mjs
# 直向通關另加 TALL=1
node tests/atlas-live.mjs
```

## 量測與限制

[原始資料](kiln/perf.json) · [橫向壓測畫面](kiln/final844.png) · [直向壓測畫面](kiln/final390.png)

以本機 Chromium 同種子 10 室地圖、40 名敵人及技能連發，暖機 50 幀，取 300 個 requestAnimationFrame 間隔。四組特效峰值均為 128，投射物峰值 96～101。進場從請求圖集到啟動房間，包含解碼。記憶體為 CDP 回收後 JS heap 與 backing storage，兩者不代表 GPU 或整機峰值。

| 視窗與版本 | FPS | P95 ms | 進場 ms | JS MiB | Backing MiB |
| --- | ---: | ---: | ---: | ---: | ---: |
| 844×390 舊 | 59.80 | 16.7 | 28.5 | 8.56 | 5.74 |
| 844×390 新 | 58.44 | 16.8 | 50.2 | 8.83 | 7.22 |
| 390×844 舊 | 59.80 | 16.8 | 25.1 | 8.60 | 5.66 |
| 390×844 新 | 59.80 | 16.8 | 45.7 | 9.49 | 7.26 |

圖集由 238,640 增至 799,906 bytes，單張 RGBA 展開估計由 3.08 增至 7.11 MiB。這輪測試 P95 變動在 0.1 ms 內，橫向平均少 1.36 FPS，進場多約 21 ms。僅為單次本機對照，網路下載、長時間發熱、低記憶體及真機 iPhone Safari 仍待驗證。
