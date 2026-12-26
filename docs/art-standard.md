# 永墜深淵｜永久美術規範與生產流程

[專案指引](../AGENTS.md) · [交接紀錄](handoff.md) · [裝備實景](regalia/lineup.png) · [四村對照](hearth.md) · [56 關對照](realms.md) · [首領預警](kiln/after844-8.png)

手機裝備圖示自 ca44cc6 使用 [獨立 Blender 介面鏡頭與圖集](icon-fit.md)。重建時依該頁流程更新對照表、四張無損 WebP 和靜態圖鑑。另保留世界與角色圖集。檢查橫直向、多孔武器、拖曳和正式建置的圖集網址。

以玩家在實際遊戲比例下看見的效果為準。下列現況核對自 [16e2c91](https://github.com/Lucypigr/New-prompt-test/tree/16e2c91)，包含已驗收的黑曜鑄脈、全境、旅人與鍛造典藏。日後採用通過驗收的較新版本作比較並更新本頁。尺寸與方向數記錄現有讀取規格，允許連同讀取端和驗收資料一起改善。

## 一、先選對母版

| 工作 | 可重建來源與輸出 | 實際使用與對照 |
|---|---|---|
| 主角、職業、村民 | [Hearth](../scripts/hearth/) 的 people.py 建模與驅動，weave.py 整理人物部件與居民。master.py 匯出 Traveller.blend 作裝配參考，手改參考檔不會回寫程式 | [穿戴合成](../src/wardrobe.ts)、[人物規格與動作](hearth.md) |
| 武器、護甲、飾品、時裝 | [Regalia](../scripts/regalia/) 的 catalog.mjs、design.py、cast.py、pack.py 依序處理清單、造型、投影與封裝。同步穿戴、裝備圖示與預覽 | [穿戴規格及重建命令](regalia.md)、[正式映射](../public/regalia.json) |
| 村莊、地標、建築與前景 | [architecture.py](../scripts/hearth/architecture.py)、[district.py](../scripts/hearth/district.py)、[settlements.py](../scripts/settlements.py) 配合既有手繪零件、地形和定位資料 | [場景合成](../src/world.ts)、[四村同鏡頭](hearth.md) |
| 敵群、精英、首領、地磚、牆體與場景物件 | [Kiln 原型](../scripts/kiln/) 提供共用投射與著色。全境走 [Realms](../scripts/realms/) 的 catalog.py、actors.py、monuments.py、paint.py、pack.py，沿用 [材質母版](../scripts/masters/) | [黑曜鑄脈](kiln.md)、[全境目錄與重建](realms.md)、[角色繪製](../src/actors.ts) |
| 光影、粒子、擊殺效果、技能與介面 | [光照烘焙](../scripts/bake-light.mjs)、[即時光影](../src/radiance.ts)、[擊殺序列](../src/echoes.ts)、[寶石試演](../src/folio.ts) | [光影對照](lighting.md)、[實戰特效](regalia.md)、[手機介面](gem-guide.md) |

## 二、從代表樣本到正式素材

1. **固定基準。** 記下提交、地區、種子、房號、相機、人物位置、職業、裝備、敵群、動作幀、畫質及視窗。保存未改版畫面。從既有版本挑近似題材，對照實際顯示尺寸。先試最容易暴露問題的組合，例如長劍板甲與法杖布衣、展翼首領蓄力、跨橋經過有前景遮擋的建築。
2. **造型與材質。** 先讀輪廓，再讀主材，最後補細節。角色以肩寬、重心、衣襬及武器形狀區分，敵人以物種結構、肢節、甲殼和攻擊姿態辨識。金屬用窄亮邊與反射面，皮革靠接縫、磨耗與厚度，布料靠大摺面和暗部。小尺寸仍須能辨認角色朝向、敵我和威脅。保留原創來源及授權紀錄，沿用專案資產或權利清楚的免費素材。
3. **建模與預渲染。** Blender 以網格及父子變換建立形體，按既有動作節拍輸出各視向。共用 [foundry.py](../scripts/kiln/foundry.py) 的 bake 以 CPU 正交射線取樣 Mesh/BVH，把材質索引、法線 XYZ 與深度存到暫存 .npy。[finish.py](../scripts/kiln/finish.py) 的 light 計算遮蔽、明暗、反光及輪廓，再按材質色階收斂。採用同類資產的取樣倍率和調色盤，避免跨管線直接套用同一視角。
4. **光色與可讀性。** 延續暗色奇幻像素風。主光由左上塑形，環境回光和側緣亮度隨場景調整。角色接地陰影要穩，保留暗部材質分界。避免整片純黑、白邊、過曝和高頻閃爍。地表壓低對比，讓通道、出口、危險區、技能範圍及首領預警清楚。光源跟隨世界座標，鏡頭移動時不能貼屏漂移。
5. **像素與封裝。** 用整段動作的聯集決定尺度，按固定錨點裁切並保存偏移。像素精靈使用最近鄰和整像素落點，檢查透明邊、相鄰格滲色與鏡像。柔光可獨立濾波，用完還原繪圖狀態。優先用無損 WebP 或適合透明像素的 PNG，圖集、座標表、版本參數、圖鑑與縮圖一起核對。
6. **先試玩再擴充。** 先在獨立工作副本將樣本接上正式載入和繪製路徑。按下方驗收結果修整，再批次輸出。若嘗試新技術，可自主選擇工具、快取或排序方式，保留可重建來源和同條件比較。未通過的樣本留在工作區，勿覆蓋正式版本。

## 三、不可混用的讀取規格

- **人物。** 以像素為建模單位，+X 向右、+Y 朝觀察者、+Z 向上。俯角 0.34 弧度，48×56 工作格、2 倍取樣、腳底 (24,44)。合成格 96×96、腳底 (48,72)。北、東北、東、東南、南五視向，合成後鏡像補足八向。待機、移動、蓄力、普攻、閃避、受擊、死亡、施法各六格。不可逐幀重新置中。居民依自己的待機與步態序列。
- **附件。** 頭、胸背、左右手和腳跟隨同幀關節。主手沿用 [grip](../scripts/wardrobe.py) 的握持軌，副手獨立。武器以腕為原點，12 個角度配四個直角旋轉形成 48 向，弓弩另校軸。依朝向調整前後遮擋，死亡只對整組套一次倒地變換。檢查攻擊接觸、發射點、換手、卸下、時裝覆蓋和重載。不得把固定武器畫回身體。
- **圖集。** travellers.webp 與 mounted.webp 各配同名 JSON，部件每六數為來源 x、y、寬、高、相對錨點 x、y。mounts.json 另存 5 × 8 × 6 組動作掛點。保留舊 silk 及現有回退。擴充前核對永久 ID、固定偏移、頁容量和共用格，尤其是 design.py 的清單切片與古傳區間。只改所屬圖格，保護其他物品及寶石。
- **怪物。** Realms 常用俯角 0.43 弧度，124×124 工作格、2 倍取樣、錨點高 83。一般及精英輸出 80×80、錨點 (38,55)，首領 96×96、錨點 (44,68)。待機、移動、蓄力、攻擊、受擊、倒地依序 4、8、4、4、2、5 格，按原狀態左右鏡像。黑曜系列保留專用錨點。展翼、長兵、尾部與倒地幀都要留足邊界。
- **地圖。** 舊 Realms 離線索引為異境 0–29、主線 30–55，勿與遊戲地區索引混用。遊戲異境 30–99 對應 scripts/deeps/list.txt 第 1–70 行及 deep0–69，重建方式見[百境規格](deeps.md)。以 rig.py、sites.py 為模型母版，compile.py 合成並寫入 src/deeps.json。新增地區已有烘焙光照，不能以新索引讀取舊地形法線表。保留黑曜鑄脈索引 9 的既有圖集，該關另走 Kiln 流程。一般關卡以 624×416 底圖、右側物件、下方動畫組成 1120×1664 圖集。核對地磚接縫、前後景遮擋、可走邊界、門、橋、服務點及碰撞。村莊更新要同步檢查 town 圖集、定位 JSON 與對應光圖。

## 四、重建操作

以下只在修改對應素材時使用。從獨立工作副本的根目錄執行，保留原有圖集。現有工具為 Blender 4.3.2、Python 3 搭配 NumPy、SciPy、Pillow、Node.js 與 npm ci 安裝的專案依賴。瀏覽器測試使用 Playwright 和 Chromium，按需要設定 CHROME_BIN。錄影轉檔可用 FFmpeg。開發工具不進入遊戲端。

**先隔離輸出。** 每次烘焙用新的 KILN_TMP，避免混入舊中間檔。此變數只管部分中間檔。裝備 catalog.mjs 會先覆寫 public/regalia.json，cast.py 的第零工序即使使用 proof 也會寫 public/mounts.json。不要在共用正式目錄試跑或提交中間清單。完整烘焙也須換用乾淨的暫存目錄。

人物小樣只取各職業五視向的待機首格，用於檢視比例與輪廓。後續仍要驗證動作及配件。people.py 在 proof 模式會跳過居民，但直接執行 weave.py 在輸出小樣後仍會呼叫 residents()。因此只匯入並呼叫 proof()，避免缺少居民中間檔或誤寫居民圖集。

```sh
export KILN_TMP="$(mktemp -d)" OPENBLAS_NUM_THREADS=1
blender -b -t 1 --python-exit-code 1 -P scripts/hearth/people.py -- 0 1 proof
python3 -c 'from scripts.hearth.weave import proof; proof()'
# 查看 "$KILN_TMP/proof.png"
```

裝備小樣取 cast.py 指定的 ID。若新款不在清單，先在測試副本納入該款。核對小樣實際包含待驗物品。

```sh
export KILN_TMP="$(mktemp -d)" OPENBLAS_NUM_THREADS=1
node scripts/regalia/catalog.mjs
blender -b -t 1 --python-exit-code 1 -P scripts/regalia/cast.py -- 0 1 proof
python3 scripts/regalia/pack.py proof
# 查看 "$KILN_TMP/check.png"
```

| 需要完整重建時 | 執行方式與注意事項 |
|---|---|
| 人物、四村 | 先在本版啟動 Vite 5185，再執行 `KILN_TMP="$(mktemp -d)" WORKERS=3 bash scripts/hearth/build.sh`。此流程還會輸出骨架參考、村莊和光圖。只改局部時依 [build.sh](../scripts/hearth/build.sh) 的依賴選步驟 |
| 裝備與時裝 | 依 [Regalia 重建](regalia.md) 先 catalog，再完整 cast，所有工序成功後才 pack。視改動更新擊殺、圖鑑與物品展示。若人物關節或握點改動，同步核對附件掛點 |
| 敵群與副本 | 依 [Kiln](kiln.md) 處理黑曜原型。全境重建使用 `KILN_TMP="$(mktemp -d)" WORKERS=3 bash scripts/realms/build.sh`，會改寫多張正式圖集與航圖。局部任務優先檢查 [各步依賴](../scripts/realms/build.sh)，不要為單關改動重做全部美術 |
| 烘焙光影 | 本版 Vite 運行時，僅四村用 `TOWNS=1 node scripts/bake-light.mjs`，全套用 `node scripts/bake-light.mjs`。核對原版、低、中、高與自動切換，暗區中仍需看見玩家和預警 |

送出前用 Git 差異清單確認只包含相關來源、成品、映射、必要的預覽和紀錄。不要納入 .npy、暫存工作檔、Blender 備份、測試注入程式或不完整的圖集。保留專案需要的可編輯母版。

## 五、手機效能與品質驗收

**載入及記憶體。** 分區載入副本與村莊，切場解除無用引用，檢查快速往返、延遲解碼及舊請求覆蓋。共用骨架、材質和部件，避免每幀重建整頁、同步讀回大量像素或為所有裝備組合常駐圖片。靜態背景優先預合成，粒子和擊殺效果使用有上限的池，低階品質優先減少裝飾，保留預警、命中、拾取與操作回饋。

以 RGBA8 的寬 × 高 × 4 估算單張解碼成本。現有 mounted.webp 為 1024×1529，約 5.97 MiB，travellers.webp 為 1024×1483，約 5.79 MiB，單關約 7.11 MiB。另計切換重疊、Canvas、瀏覽器和 GPU 快取，壓縮檔大小無法代表實際峰值。

**實際檢查。** 按影響範圍選測，基準與新版使用相同種子、時間步、畫質、解析度及負載。雙版本比較腳本通常使用舊版 5194、新版 5185，分別以 `npm run dev -- --port 5194 --strictPort` 和 `npm run dev -- --port 5185 --strictPort` 在各自工作副本啟動。先看腳本的 OUT 與固定寫入位置，例如 wardrobe.mjs 會寫入 docs/regalia/check.json。

| 變更 | 驗收重點 | 可用入口 |
|---|---|---|
| 角色和換裝 | 各方向與動作、腳底穩定、前後遮擋、遠近武器、雙持、卸除、重載。不能有空格、穿模、舊武器殘留或握點漂移 | [travellers](../tests/travellers.mjs)、[wardrobe](../tests/wardrobe.mjs)、[regalia](../tests/regalia.mjs) |
| 村落與場景 | 廣場與外圍、穿越前景、服務點可達、光影隨鏡頭移動。對照原有可行走區 | [hearth](../tests/hearth.mjs)、[paths](../tests/paths.mjs)、[hearth-perf](../tests/hearth-perf.mjs) |
| 副本與敵群 | 先用 `python3 scripts/check_court.py` 檢查圖集及動作格，再看普通房、密集戰鬥、精英與首領蓄力。共用母版變動須涵蓋受影響關卡 | [kiln](../tests/kiln.mjs)、[realms](../tests/realms.mjs)、[campaign-perf](../tests/campaign-perf.mjs) |
| 光影、技能、介面與特效 | 低階模式仍可讀，技能範圍與命中同步，試演不污染戰鬥或存檔，文字與按鈕不遮擋，旋轉後仍可操作 | [light](../tests/light.mjs)、[folio-ui](../tests/folio-ui.mjs)、[turn](../tests/turn.mjs)、[壓力測試](regalia/stress.mjs) |

- 視覺變更優先對照 844×390、390×844，涉及小屏、佈局或觸控時補 667×320、568×320、320×568 和桌面。先看原尺寸，再以最近鄰放大定位問題。動作或特效要看連續播放及極端幀。標明測試配發、固定步進、無 UI 錄影等條件。
- 同一裝置與瀏覽器比較冷啟動、穩態、最密集時及反覆切場。記錄幀時間中位數與 P95、長幀、解碼或換裝耗時、圖集容量及記憶體峰值或估算。60 Hz 模擬與螢幕實際更新率分開報告。發現卡頓、記憶體持續增長、材質模糊或預警被遮時先定位原因，修正後重測。無實機就註明限制。
- 遊戲或正式資產變更執行 `npm run build`，確認 dist 包含正確檔案、大小寫、相對路徑及版本映射。依任務授權沿用 [GitHub Actions](../.github/workflows/pages.yml) 發布，確認 Pages 子路徑與公開版本載入。不得依賴開發機持續運行。
- 交接記錄可直接填寫「基準提交與場景／母版與重建命令／變更圖集及引用端／同鏡頭前後畫面與動作錄影／裝置、負載與量測差異／回歸結果與未驗證項目」。若美術品質、風格一致性或手機效能仍有退步，說明問題並保留已驗收的正式資產。

## 極境裝備增量烘焙

[圖示與實戰對照](summit.md) · [模型及飾件](../scripts/regalia/summit.py) · [六套八方向](summit/directions.png)

沿用鍛造典藏 Blender 4.3.2 環境。重建完整舊版 Regalia 後，再從專案根目錄追加以下步驟。保留舊 529 組掛點，1760–1766 為底材，1767–1773 為傳奇。ancients.png 和 mounted.webp 合計增加 117,126 bytes，掛件圖高由 1529 增至 1620，解碼後約多 0.36 MiB，沿用原請求。

```sh
export KILN_TMP=/tmp/apex-clean
mkdir -p "$KILN_TMP"
blender -b -t 1 --python-exit-code 1 -P scripts/regalia/cast.py -- 8 1 summit
python3 scripts/regalia/pack.py summit
node scripts/oathbook.mjs
```

小樣在隔離副本及空白暫存目錄下替 Blender 參數加 proof，打包參數加 pilot。小樣會寫入該副本 public，不能用於正式部署。完整打包後核對舊掛點和圖素不變，再以 SUMMIT=new 執行 tests/regalia.mjs，直向另加 TALL=1。用 docs/summit/bench.mjs 檢查八方向各動作和單件換裝成本。

## 異兆 · 入口事件

[主線及異境實景](portents.md) · [事件入口橫向](portents/gate0.png) · [直向](portents/gate-tall.png)

d8f909f 沿用當前地區敵群、領主及既有職種動作，選擇面板共用 lands/chart.webp。src/rites.ts 的星環、祭壇與守衛指示是即時戰鬥範圍，和攻擊預警分層。測試時同時檢查賜福訊息、入口按鈕、預警、戰利品和觸控區。後續如增加獨立事件模型，先依同系關卡 Blender 母版在入口驗收再擴充。
