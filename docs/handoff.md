# 永墜深淵 · 交接

[開發代理指引](../AGENTS.md) · [永久美術規範與素材生產流程](../docs/art-standard.md)

## 末班船還有一席 · 671c7e7

[操作、五種視窗、前後對照與驗收](story.md) · [設定與伏筆](story-bible.md) · [戰鬥節錄](story/bosses.mp4)

主線沿用 campaignWins。src/tale.ts 以關卡 key 管理分支、對話與回報，src/logbook.ts 負責顯示。新增章節要一併調整 offsets、航誌末頁、禮物表和舊檔邊界。既有 key、選項 ID 及工藝石索引不可重排。舊 v2 沒有 tale 時，以已通關數作為免重交界線。支線及抉擇寫回同一角色，通關後的追獵仍讀原 atlas。改動後重跑 tests/story.mjs，完整瀏覽器與存檔重現指令見驗收。真人劇情評讀與實體 iPhone Safari 待驗。

## 裝備詞綴優先 · 379d36c

[橫直向畫面與檢查](affixes.md)。背包、倉庫和商店共用比較卡，先對齊兩件裝備的詞綴，再顯示孔洞、失效提醒和技能傷害。tests/first-kit.mjs 檢查第一行詞綴在可視範圍內。

## 一鍵換裝比較 · b1a03aa

[操作、對照和測試](compare.md)。背包、倉庫與商店共用 src/compare.ts。連續切換只重建比較卡。新增屬性或變更技能公式時同步核對 tests/compare.mjs 的實裝結果與 tests/compare-ui.mjs 的五種視窗，注意雙持和預留。實機 Safari 仍待測。

## 手機裝備圖示 · ca44cc6

[實景前後對照、圖集重建與效能紀錄](icon-fit.md)。介面使用 public/iconPages.json 和四張 gear-*.webp。新增武器要同步產生方形與直立視角。保留戰鬥用的舊圖集。真機 Safari 仍待驗證。

## 五種異兆 · 遊戲 d8f909f

[玩法、量測與截圖](portents.md) · [實戰](portents/five.mp4) · [Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/52000546293)

src/portents.ts 定義主線索引、地區偏好與星途對應。事件順序對應角色 v2 的 road.learned 與 road.offerings 位元，舊檔預設零。src/rites.ts 共用現有 Blender 正式圖集與 Combat。入口清場後才開放事件，事件擊殺及結算不能重新走一般房間掉寶。離開與重新開始時丟棄暫態事件。教學與主線領獎各自存檔，寫入失敗回滾。

tests/rifts.mjs 包含規則與存檔回歸。主線及終局瀏覽器操作另見 tests/campaign-play.mjs 與 tests/portent-play.mjs。未做實體 iPhone Safari 長時間實測，優先檢查裂隙開戰的首幀成本及終局刷入口的收益。

## 極境追獵 · 遊戲 dfe64cb

[七池、工藝、實戰與限制](summit.md) · [錄影](summit/field.mp4) · [Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/51996501295)

保留 src/summit.ts 的表格順序，對應 v2 每角色 atlas.drought 和 1760–1773 美術編號。T15 起在航圖結算時擲骰，掉落即重計。調整來源或機率時同步確認圖匣預告、戰鬥結算及 tests/summit.mjs。遊戲內有 66 種底材及 222 件傳奇，更新後以 node scripts/oathbook.mjs 同步公開圖鑑。鍛造典藏保留原版展示。

批次生成五件及密集戰鬥有幀時間長尾。下輪優先用實體 iPhone Safari 追蹤多輪首領與直向換裝，另觀察自然養成和同池保底的長期成本。

## 百境與 T20 · 遊戲 045672d

[實戰、掉圖與量測](deeps.md) · [戰鬥錄影](deeps/hunts.mp4) · [Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/51983715698)

從 b03e860 延續。保留 0–29，追加 30–99。src/frontier.ts 依序拼接原 22 筆與新 70 筆，前八境在 src/rifts.ts。Blender 管線見 scripts/deeps，重建舊預覽後須補 gallery 70。不要改變序列化索引。src/charts.ts 處理升階、五張傳奇與勢力計數，src/inventory.ts 處理舊 v2、消耗及收納。專屬獎品不進一般掉落池。

測試先跑 node tests/rifts.mjs 與 node docs/deeps/audit.mjs。滿袋領獎與舊檔測試在 tests/biomes.mjs。群怪 P95 改善，首領與長幀未穩定，優先實測 iPhone Safari、完整程序記憶體與不同流派斷圖率。額外費用 NT$0。

## 異境航圖與星途 · 遊戲 3e5f248

[規則、實戰與效能](charts.md) · [錄影](charts/expeditions.mp4) · [Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/51976088898)

沿用 30 境正式素材及免費勘探。圖匣獨立存於每位角色的 v2 atlas，舊檔預設 T1。新增八階、十種詞綴、三種傳奇挑戰及六路星途。保留索引順序，先讀 src/charts.ts。場景成功載入後由 Inventory.consumeChart 扣圖，complete 以同一張出征憑證完成帳本與續圖交易，死亡或重讀不退圖。不要把消耗圖接回一般勘探的直接重試。

橫直向 Chromium 自動試玩兩條天賦路線均通過 T8。終局配裝由測試建立，非新手流程。尚需實體 iPhone Safari、長時間記憶體與多流派經濟觀察。額外費用 NT$0。

## 寶石威力與配裝 · 遊戲 5c8fccd

[手機畫面、新舊對照、公式與回歸紀錄](gem-guide.md) · [操作錄影](https://lucypigr.github.io/New-prompt-test/gem-guide.mp4) · [GitHub Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/51969528807)

後續新增技能時，請檢查 src/lens.ts 的傷害類型、計時與建議，再用 tests/lens.mjs 對照實際穿戴和鑲嵌。保留 src/folio.ts 的 Combat 循環試演。試算只建立副本，未寫入角色。

## 鍛造典藏 · 遊戲 2ff62b4

[永久美術規範與重建流程](regalia.md) · [動態圖鑑](https://lucypigr.github.io/New-prompt-test/regalia.html) · [換裝影片](https://lucypigr.github.io/New-prompt-test/regalia-wear.mp4) · [擊殺影片](https://lucypigr.github.io/New-prompt-test/regalia-combat.mp4)

維護優先讀 scripts/regalia、src/wardrobe.ts 與 tests/regalia.mjs。裝備和新時裝共用 mounted.webp，掛點源自 Hearth 骨架和原握點，死亡改成整幀倒地。舊 wardrobe、inlay、oathwear 保留作歷史資料，請勿以這些圖集覆寫現役映射。新增底材及傳奇須保留 artId、檢查造型差異、同步烘焙圖示和穿戴件，檢視八方向、雙持、副手遞補、飾品放大與跨角色存檔。擊殺只從原死亡回呼取得事件，不改戰鬥 RNG。衣裝及擊殺各自存放於本機收藏。手機實機驗收尚待補足。

## 旅人與四村 · 遊戲 feea08e

[角色母版、附件規格、實景比較及效能](hearth.md) · [六職業實戰](https://lucypigr.github.io/New-prompt-test/hearth-classes.mp4) · [四村移動](https://lucypigr.github.io/New-prompt-test/hearth-towns.mp4)

新裝備先核對 scripts/hearth/people.py 及 Traveller.blend 的關節與服裝外形。既有握柄及死亡投影仍依 scripts/wardrobe.py。職業初始服裝以物品標記辨識，不動存檔或裝備定義。要重建村莊請走 scripts/hearth/build.sh，單跑 settlements.py 需要先備妥中間檔。

## 全境美術 · 遊戲 e025441

[逐關橫直向比較、製作流程、錄影及量測](realms.md) · [動態圖鑑](https://lucypigr.github.io/New-prompt-test/bestiary.html) · [Pages](https://github.com/Lucypigr/New-prompt-test/actions/runs/51914961247)

黑曜鑄脈已獲玩家認可。26 座主線與 30 座異境現統一採用 1120×1664 圖集。維護時先讀 scripts/realms，再參考下方原型紀錄。黑曜圖集保留作基準，修改後須同步檢查同家族主線及圖鑑。

## 黑曜鑄脈 · 混合像素素材管線（原型紀錄）

基準 fb6f3cf，遊戲 4eea4cb。[新舊實戰截圖、錄影、效能與烘焙流程](kiln.md) · [Pages](https://github.com/Lucypigr/New-prompt-test/actions/runs/51899722118)

只重製異境索引 9。scripts/kiln 以 Blender CPU 取樣原創網格，離線輸出無損 WebP。重烘焙先看 proof，檢查 189 格邊界、矛尖、爐心與落錘，按 docs/kiln.md 做同種子實戰回歸。區分共用航圖從第 9 座開始的列號和全域異境編號。主線可能使用相同 family，新增效果時須排除主線 artwork。其他 29 座暫不量產，等待美術與真機驗收。

## 新角色、黃裝與詞綴直讀

e210d6b → 1a061a7 → 896e116 → 2232226。[驗收、章節產量、手機實機待測項目](loot.md) · [Pages 與公開站](https://github.com/Lucypigr/New-prompt-test/actions/runs/51895690581)

新角色首次寫入才檢查相容寶石兩顆及僅 Q 綁定。守夜人走預設組合。原角選職不重發或刪除，v1 舊進度僅由原始槽遷移。tests/trade-live.mjs 會在獨立瀏覽器情境呼叫 tests/first-kit.mjs，覆蓋所有新職、舊角色和背包。公開站驗證不可預先灌入舊檔再測新建。

基礎掉落由 src/items.ts 的 dropRarity 決定，按一般、精英、首領分別為 9%、27%、50% 黃裝，異境改格另計。保留原 socketRoll 與 makeSockets。背包主詞綴直接展開，只有換裝比較保留折疊。後續請用 tests/loot-audit.mjs 和完整戰役的 baseDrops 測量，勿將舊版七房估算當成新版 26 關產量。

## 主線場景與敵人重製

bcd1387 → 6252843 → 52e1e2d。[美術規範、全關對照、兩段實戰與量測](court.md) · [Pages 驗證](https://github.com/Lucypigr/New-prompt-test/actions/runs/51849425289)

主線圖集已改為 1200×1296，與舊異境的 624×1296 分開。保留 scripts/masters，使用 scripts/campaign.py 重建，scripts/check_court.py 檢查 104 組共 1,872 格。新增敵人要先看原尺寸與分件動作，特別注意補片層次、蛇尾、翼根及武器碰邊。調整圖集請更新快取版本，維持角色錨點、預警與戰鬥時序。後續應補實體 iPhone 的行動網路載入、長時間 GPU 記憶體與熱降頻檢查。

## 四章戰役與漸進探索

b0a9f4c → 5458aa2 → 4b9fb16。[26 關對照、四章錄影、實測與重跑](campaign.md) · [Pages 與線上驗證](https://github.com/Lucypigr/New-prompt-test/actions/runs/51836328797)

主線順序由 `scripts/campaign.py` 的 spec 產出到 `src/campaign.json`，`src/campaign.ts` 分章、生成與尋路。勿直接重排已發布的關卡索引。未來若在章內插入關卡，須遷移 v2 的 `road.wins` 連續通關數。保留 `depth` 作為經濟與村莊解鎖階段，5 以上沿用深層循環。王座仍為房間 8，其他房間可超過 8。房間的 region 決定視覺，副本的 region 決定異境資格，兩者不能混用。

三輪遊戲驗收涵蓋標準逐關回村、直向殘酷全程、標準連續進第五層。更新地形後重跑 `node tests/campaign.mjs` 及 `node tests/campaign-doors.mjs`，改戰鬥後重跑 `tests/campaign-play.mjs`。瀏覽器觸控模擬與 WebKit 不等同實體 iPhone。後續要補真機長時表現與不同流派的完整難度曲線。

## 新角色初始寶石

bc4a556 → 68e8018，倉庫測試修正 70db2c1，戰役測試修正 39d6aee。[六職選職、戰鬥、存檔與重跑](starters.md) · [Pages](https://github.com/Lucypigr/New-prompt-test/actions/runs/51825144893)

新建職業使用 src/stars.ts 的 starter 二元組。Inventory.initiate 只在新建時將一對寶石裝到武器並綁定 Q。守夜人另有火焰彈與延遲爆炸。原角選職不得重發，讀檔不可回填目錄。往後需要指定寶石的獎勵可共用 Inventory.awardGem，領取紀錄由來源負責。需要舊有三技能及散裝寶石的回歸測試使用 tests/legacy.mjs，勿在正式流程恢復免費寶石。

## 刷寶、孔連與成長

81da0ff → de59674。[平衡表、實戰、舊檔與重跑方式](balance.md) · [公開站雙瀏覽器通過](https://github.com/Lucypigr/New-prompt-test/actions/runs/51819738203)

src/items.ts 的 historicalCap 僅供舊檔驗證，勿改用新掉落上限。調整孔連時同步看 forgeCost、engrave、market 與 trade。經驗小數存在 v2 選填 xpCarry。換入淵核需三座不同異境勝利，所有換入路徑至少折耗一半估值。追蹤第四階四連底材集中投入六連的實際趟數、火焰與觸發流派的首領時間差。尚缺 iPhone 真機長時間數據。

## 回收商與兌換商

68489c6 → 4c27115 新增兩種攤位及交易，efa2bc7 修正工藝台關閉後立即移動。[畫面、經濟、存檔、回歸與量測](trade.md) · [Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/51814041397)

交易規則在 src/trade.ts，通貨依 materials 的固定順序索引。增添材料時同步調整 worth、gate 與兌換測試。v2 選填 trade 保存交易流水號、已消耗改格石與手記進度。改格石不可換入，讀檔及異境升級都須扣除已消耗量。已鎖定、穿戴中及含寶石的物品禁止回收。以 tests/trade.mjs、trade-ui.mjs、trade-live.mjs 及 paths.mjs 檢查交易與四村操作。

## 永久倉庫與村莊通貨

基準 1054019，倉庫 ba78910，返回移動修正 d1334e2。[玩家操作、存檔格式、畫面與量測](warehouse.md) · [正式站](https://lucypigr.github.io/New-prompt-test/) · [Pages 與公開站驗證](https://github.com/Lucypigr/New-prompt-test/actions/runs/51810187117)。

四村共用同一角色的 4 至 30 頁，12×12 格，庫存通貨獨立計數。新收入進隨身，村內扣款用 Inventory.available 與 charge，失敗呼叫還原函式。改格石沿用異境帳本。請保留 forge.seals 順序。大型 v2 存檔依 pageRefs 讀取對應的 .page. 資料，匯出時需一併保存。倉頁內物品或鑲嵌內容變更時使用 PackedPages.changed 清除該頁快取。

已比對舊版實際產生的 628 件、30 頁滿倉 4,320 件、寫入失敗回復及四村跨頁操作。Chromium 與行動 WebKit 為模擬，未經 iPhone 真機驗收。

## GM Mode · 本機角色測試

由 ffe734a 延續至 dd7d1ec。[發放、樣本、存檔與實測截圖](gm.md) · [Pages 部署及驗收](https://github.com/Lucypigr/New-prompt-test/actions/runs/51806105928)。五項工作通過，含正式站 Chrome 和行動 WebKit 的隱藏入口及錯誤密碼檢查。正確解鎖、領取、穿戴、鑲嵌、淬質及重載以本機建置版驗證，尚未實機測試。此為本機便利鎖，僅操作目前角色，關閉不會回收物品。v2 存檔相容。

## 異境航圖 · 30 座

由 7257851 延續至 4c71fa2。[重建、通關測試與效能限制](frontier.md) · [遊戲圖鑑](https://lucypigr.github.io/New-prompt-test/atlas.html) · [發布紀錄](https://github.com/Lucypigr/New-prompt-test/actions/runs/51784869594)。

新增區域資料見 src/frontier.json。地區順序、字串 id 和事件房號是相容性契約。擴充時同步測試配方、分支、獎勵、航圖、boss 預警及資產解碼。從遊戲進入會先等待 loadLand，開發測試若直接啟動新區也需要等候它。遊戲只持有當區地圖，勿在主頁預載整份圖鑑。

## 裝備系統 2.3

基準 44105e8，遊戲 6712d1c。[工藝圖鑑、實物紀錄、八組戰鬥與效能](furnace.md)。src/deep.ts 的淬質 temper、附魔 chant、侵蝕 abyss 是 v2 選填欄位。兩個效果索引只能往後追加。索引 0 也是有效狀態，務必用 abyss !== undefined 判斷封存。屬性由 items.calculate 派生，絕不寫入 mods。新錢包索引 16 爐晶、17 淵核，讀取相容舊 7 與 16 格。清房獎勵使用獨立亂數，沿用 claimed 去重。調整掉率請同步更新材料說明、圖鑑與測試。

src/furnace.ts 產生合法配方與提交時的重新驗證。保護當次有效，永久凝固固定首條。侵蝕不碰孔洞與快捷鍵，封存攔截一般通貨、刻印、聖孔及高階工藝。合成只用無寶石的行囊副材。失敗回滾須刪除首次新增的欄位並還原原物件參照。介面在 workbench.ts，圖鑑以 node scripts/furnace.mjs 重建，錄影見 scripts/furnace-reel.sh。測試入口 tests/furnace*.mjs、journey.mjs、hordes.mjs、dawn.mjs、touch.mjs。實體 iPhone 的手感、熱降頻與長時間記憶體仍待驗證。

## 裝備系統 2.2

基準 d9c97eb，遊戲 a689f0d。[圖鑑、實戰、效能與測試重現](oaths.md)。保留原 45 件，新增 168 件。src/myths.ts 的 index 對應 v2 seal、圖示 1280 + index、穿戴層和來源，勿改已發佈的索引。src/regalia.ts 的 archive 收錄新舊印記，seals 保留原本掉落池。調整 discover 時同步更新來源、測試及圖鑑。擴充後重跑 scripts/oathbook.mjs。

技能共鳴從 items.imbue 合流，勿重複添加同源輔助。條件效果須沿用同次施放的使用紀錄，禁止衍生命中遞迴。轉換在屬性結算中去重，保留每件代價。回歸入口 tests/oaths*.mjs、tests/dawn.mjs、tests/hordes.mjs、tests/touch.mjs。追蹤緋影尾端幀時間與極端投射量，待實機確認 Safari 記憶體、長時間熱降頻。

## 裝備系統 2.1

基準 0e10814，程式 dce5b71。[刷取路線、五組實戰、原始幀時間與驗收](astral.md)。src/astral.ts 定義互斥的 sky、專屬 orbits 與星鑄 inlays。星蝕共用 orbit 組，不可加入 inscriptions.ts 的普通工藝清單。凝固的第一詞有 pin 簽名，移除、重洗、調值、工藝預覽與讀檔要保留同一條，保護鎖與凝固分開。星鑄依原底材取額外固有，勿再寫入 mods。請保持原底材分類順序。v2 無 sky 視為普通裝備。

Inventory.special 使用副本種子衍生的獨立亂數，擊殺才抽。調整機率後同步調整 lexicon.ts 刷取路線及 tests/astral.mjs。換裝預演和屬性來源共用 previewStats，常駐技能依實際孔位重算。新增測試見 tests/astral*.mjs，觸發上限另見 tests/dawn.mjs，正式站入口見 tests/touch.mjs。

## 裝備系統 2.0

從 d850726 延續至 89375c4。[防禦與雙持規則、實戰、效能及重跑](aegis.md)。src/items.ts 的 slots 仍是七種底材，places 是九個穿戴位置。請用 fitsPlace 和 locationOf 驗證目標，勿以物品 slot 推定其所在位置。第二戒在 7，副手在 8。Inventory 載入七格 v2 時補空格，卸主手會提升副手。新詞綴加在 inscriptions.ts 最後，工藝 ID 依陣列位置產生，勿重排。注意副手內建輔助要在快捷鍵、常駐、觸發和預覽取相同來源，普攻取 nextHand，技能仍用主手。Combat.hurt 的 hazard 參數標示場地與爆炸，換房時保留護盾及剩餘延遲。新增驗收 tests/aegis.mjs、tests/aegis-ui.mjs、tests/aegis-play.mjs。

## 混合光影

基準 165935e2。[畫面、測試和重建](lighting.md)。光影由 src/radiance.ts 管理。world.ts 快取一份同章共用地表和目前房間，village.ts 在合成建築前投射陰影。修改村落圖集、建築座標、chapel、throne 或 regions 時，於 Vite 開啟後執行 node scripts/bake-light.mjs 重建七張 light-*.webp。角色法線依 wardrobe.ts 的完整合成鍵生成，換裝資料更新時必須保留鍵值完整性。測試切換原版要同步驗證村落、地城與裝備介面。光影偏好獨立於 v2。

## 272 種寶石與晶石工坊

基準 69e7738b，遊戲 8f1896c。[養成、工藝、戰鬥、測試與錄影](zenith.md) · [272 種品質及滿階效果](zenith/stones.md)。變異 ID 800–839、覺醒 900–919、聖潔新增 512–523。資料與協同在 src/zenith.ts，工坊在 src/lapidary.ts。持久化使用個體 quality，舊 v2 缺值視為零。技能索引 99 已分給變異，內部普攻改用 999。擴充需同步驗證同源排除、圖鑑試演、常駐與戰鬥結算。下方依時間保留歷史版本。

## 200 種寶石與常駐戰備

基準 a60cd4c2，遊戲 ec0b396。[配置、六職測試、效能、圖示與重跑方式](eclipse.md)。保留舊 142 種順序，新增 600–629、700–727。聖潔僅 500–511，新增輔助的戰鬥索引從 82 開始。擴充時一併檢查 codex、eclipse、scaling、實際結算與圖鑑。v2 的 wishes 記錄個體 ID，souls 記錄六種怪物，從有效穿戴連線重算保留。以下章節依版本保留。

## 六職核心與怪群

基準 690f3713，遊戲 a8c03fb。[戰鬥前後數據、圖紋、錄影及重測方式](cores.md)。調整天賦時同步檢查 stars、corePreview、combat、weapons 和 folio，並重跑 keystones 與 core-ui。怪群位置與難度曲線在 encounters，波次及組成在 main。

## 四村擴建與藥水充能

基準 14f83ea2，遊戲 8a832e0。[實錄、可達範圍、充能數字與重跑方式](expansion.md)。外區座標可為負數，沿用 312、214 出生點。設施與碰撞由 settlements.py 統一產生。開關背包不改變所在場景，只有村誌手動整備才能補滿既有藥水。

## 章節村落與刻印工藝台

基準 main 0f49942f。[畫面、實錄、回歸與重建](villages.md)。村落地表、深度圖集、碰撞與居民由 scripts/settlements.py 同步產生，入口座標與章節循環見 src/village.ts 和 src/main.ts。v2 的 road 屬每角色。新增詞綴沿用 inscriptions 或 brews 的階級表，檢查 engrave 的分類、裝備及藥水合法性和圖鑑，再執行 tests/engrave.mjs。CI 另跑村落 WebKit 流程及 Pages 素材比對。

## 珠砂、織法與煉金藥囊

基準 main bdb4d8aa。[內容、實測、遷移與重建](dawn.md)。新增寶石時保留 codex.ts 的既有索引，聯動 dawn.ts、scaling.ts、combat.ts、folio.ts 與 scripts/dawn.mjs。藥水由 brews.ts 結算，遊戲與背包共用 phials.ts。充能隨單瓶存檔，藥效依紅藍通道計時。

## 最新更新 · 技能傷害與選裝

基準 bcca37b。[結算、平衡與舊存檔驗證](scaling.md)。新增技能時同步維護 scaling.ts 的來源與標籤、combat.ts 的基底與倍率、folio.ts 的條件及數值。spell 保留全技能語義，法術專屬使用 magic。武器專精不寫入舊物品 mods。請執行 tests/scaling.mjs 和 tests/scaling-ui.mjs，再確認各來源的首擊與冷卻。

## 大廳與寶石連線

基準 main 4af5d2a。[前後瀏覽器畫面、操作錄影、連線數值及測試方法](links.md)。只改入口、連線結算與寶石管理。保留 v2，未改寶石 ID。新增輔助時同步檢查 compatible、mismatch、命中來源和圖鑑數值。移轉須走 Inventory.plan 與 insert，避免分兩次存檔。測試用 tests/visit.mjs 操作新入口，觸控裝置須以手指點傳送門，避免殘留滑鼠瞄準。

## 潮市與核心傳奇

基準 main 219e5b8。[流派、來源、素材重建與交易驗收](treasury.md)。新增底材與傳奇時保留 src/regalia.ts 的 code、seal 及圖集順序。同步更新戰鬥、預演與 tests/treasury.mjs，並重新產生 treasury、inlay 圖集。市場批次依實際通關計算。舊 legend 編號、寶石及時裝保持相容。

## 首領時裝與製裝

基準 main 164a5cda。[機制、資料遷移、測試與錄影](silk.md)。保留 src/silk.ts 的時裝 ID、src/forge.ts 的舊七個錢包索引及 src/inventory.ts 的逐欄備份。變更圖集或孔洞請重跑 tests/silk.mjs、silk-views.mjs、silk-ui.mjs 與直橫向回歸。

## 異境航圖

基準 main 99562754。[異境內容、實錄、機率及相容性](rifts.md)。src/rifts.ts 定義主題、抽選、賜福及改造上限。存檔只保存各角色的 rifts 勝場與投入，ID 不可改名。圖集順序對應 regions，pack 首次出現的三種敵人依序佔三列，第四列為首領。新增時同步更新 scripts/rifts.py、戰鬥規則、預警與 tests/rifts.mjs。執行 node tests/rift-ui.mjs 和 REGION=0 ROLE=0 FLOORS=1 SHOTS=/tmp/ node tests/run.mjs，逐一替換索引重跑。保留戰役、直橫向及六職業回歸。

## 前版 · 星契與六職業

基準 main 23125fe。[人物、天賦、存檔及驗收紀錄](stars.md)。職業與天賦定義見 src/stars.ts。職業順序同外觀軌，分支與節點序號構成存檔 ID，後續只能追加或明確遷移。保留原 v2 位置與首次備份。修改後執行 tests/stars.mjs、star-slice.mjs、star-ui.mjs、wardrobe.mjs 及六條 ROLE 路線。

## 前版 · 手機直向與橫向

基準 main 59f31699。[版面、操作錄影、回歸與限制](turn.md)。src/layout.ts 管理偏好與輸入中斷，src/display.ts 以實際畫布同步相機。變更 HUD 或彈窗後請跑 tests/turn.mjs、turn-safe.mjs，並以 TALL=1 跑 vault、hall 與 folio-ui。Actions 在部署前另跑 WebKit 轉向。

## 前版 · 上下行囊與技能試演

基準 main 3cb8951。[實際畫面、錄影、效能與驗證](folio.md)。沿用 v2 與角色外觀。新增技能需同步檢查 src/folio.ts 的案例、目標、條件及數值，並執行 tests/folio.mjs、folio-ui.mjs、folio-small.mjs 及 vault.mjs。不要從展示場呼叫正式戰鬥、音效、掉落或存檔。背包格子寬高各自量測。

## 前版 · 守夜人整備

基準 21cb135。[前後畫面、操作說明與可重現驗收](vault.md)。整備使用 src/gear.ts、gear.css 與 vault.css。保留 v2，測試需先啟動 Vite 5185。

## 前版 · 傳奇武器與打造

基準 6ddb0f6。[武器與通貨規則、遊戲實錄、測試與素材管線](arsenal.md)。保留 v2，新增選用的 wallet。武器需同步更新底材、角色軌、攻擊資料、圖集及傳奇索引。先執行 `node tests/forge.mjs`。

## 前版 · 武器普攻與三頁整備

基準 e671722。見[試打影片、介面截圖、實作與驗證](weapons.md)。武器普攻來自底材，更新角色姿勢時同步提交 wardrobe.png、wardrobe.json 和 staffTips.ts。沿用 v2 存檔。

## 前版 · 潮汐會館與地城構築

基準 9cdfedd。見[玩法、圖集、存檔和回歸紀錄](guild.md)。新增寶石須保留 codex.ts 的永久 ID 和戰鬥索引，並更新圖集、技能行為與測試。執行 node tests/guild.mjs 驗證舊檔與每顆石頭的連線及重載。

## 前版 · 守夜人分層換裝

基準 2a3526b。主角由 scripts/wardrobe.py 產生，src/wardrobe.ts 合成穿戴外觀。scripts/actors.py 現在只重建敵人。見[實錄、擴充方法與效能](outfit.md)。物品與存檔無須遷移。

## 前版 · 像素美術 v4

核對 main 2fd9fa8 後沿用 v2 存檔及既有裝備規則。新增 32 像素晶石、裝備及獨立技能效果圖。先讀[圖集重建、畫面對照、回歸與限制](pixel.md)。保留 main.ts 以圖集絕對網址設定 CSS 的修正，避免 Pages 巢狀路徑造成物品空白。

## 前版 · 裝備與技能配置

以 0cad4ba 為基準，存檔沿用 v2。src/loadout.ts 和 src/loadout.css 負責戰鬥技能列配置，src/art.ts 提供 HUD、掉落物及整備共用的圖集映射。見[來源、重建方法、同存檔對照、四種尺寸與驗收限制](armory.md)。

## 視覺基準與授權

[五案](concepts.png) 包含沉水聖堂、骸骨藏書庫、綠蝕水道、熔火工坊、星象觀測臺。首選聖堂的藍灰石面、青色側光、燭火、白兜帽與藍綠披風。為了八方向手感，實際遊戲用水平與垂直橋道取代概念圖的斜向透視。對照 [房間圖](decor-preview.png)、[戰鬥](evidence/desktop.png) 與 [交叉審查](review.md)。修訂包括地毯、殘頁、地面積水、王座專屬背景、減弱近身爆破、控制面板遇敵淡出、缺能提示、門口導航。

概念圖以及 public 下的 chapel.png、throne.png、props.png 是本案以內建圖片工具生成的原創背景與道具圖集。動態光源、火星、遮擋、戰鬥、技能動畫與樓層配置在執行時繪製。自繪角色和裝飾、CC0 音效及原創音樂見 [角色與音訊](actors.md)。圖示來源、改作與 CC BY 3.0 署名見 [授權清單](../public/runes/CREDITS.txt)，遊戲暫停選單可開啟清單。無執行期第三方付費服務。

## 系統分工

- Vite 與 TypeScript。評估了 Phaser 3.90 搭配 WebGL、Shader 與原生 Canvas 2D。這一版每次只需顯示一座固定尺寸房間，使用快取地板、圖集裁切、加色光斑及粒子便能完成。選用 Canvas 2D，免去 WebGL 上下文與著色器管理，也能逐像素檢查碰撞。實測見下，沒有對兩種引擎做跑分比較。
- src/main.ts 管理營地、房間切換、戰役結算、觸控與鍵鼠、HUD 和固定 60 Hz 更新。長幀最多追趕 100 ms。視窗失焦暫停，縱向畫面暫停模擬。src/world.ts 以種子產生九室相連的地圖，各房出口、障礙、寶箱與敵群不同，共用聖堂結構，以橋道切換場景。src/decor.ts 按房號快取單層地飾。
- src/combat.ts 管理技能資料、相容規則、命中事件、敵人與王的狀態機。64 像素分格查詢、投射物回收、src/combatFx.ts 的 128 效果槽與 260 粒子槽有助控制密集施法的分配。src/actors.ts 切換圖集。src/audio.ts 使用 Web Audio。
- 裝備 v2 基於 3d91822。src/items.ts 管理物品與詞綴，src/inventory.ts 管理格線及 abyssfall.gear.v1 → v2 遷移，src/gear.ts 管理面板。[更新內容、存檔、授權及畫面證據](gear.md)。主動技能與輔助索引有存檔意義，擴充時應新增在尾端或遷移舊存檔。輔助每顆增加 16% 基礎能耗，單技能不可重複裝同一輔助。過量吸血受回復額度限制。

## 實際遊玩與驗收範圍

開發站在 5185，測試用 Linux Chromium。以下腳本從專案根目錄執行。測試截圖來自遊戲執行或標明的模組場景，不是概念圖。

| 測試 | 結果 |
|---|---|
| node tests/run.mjs | [種子 627](evidence/run-4.json) 四層 125.9、119.6、148.7、154.3 秒，共 548.5 秒，649 次擊殺，136 次拾取、14 次換裝。 |
| 舊版基準 SEED=918 node tests/run.mjs | [種子 918](realms/seed-918.json) 四層 116.2、106.3、124.4、163.9 秒，共 510.8 秒，605 次擊殺，104 次拾取操作、24 次換裝操作。 |
| node tests/realms-mobile.mjs | 1,000 張地圖雙向通路與王座連接檢查、v1 舊格式樣本讀寫、844×390 四層入場與觸控、568×320 [祈福](realms/shrine.png)、[試煉](realms/trial.png)、[穿戴](realms/relic.png)、重載。以指定存檔進入各層，事件排版測試另置已清場房間。 |
| node tests/build-review.mjs | [構築交叉測試](build-review.md)，含連鎖、正面投射、異常與裝備搭配。 |
| node tests/feel.mjs | 844×390 雙指移動與向上甩射。首輪三發的中心角由 [−0.35](director/before.json) 修正為 [−1.57](director/after.json) 弧度。時間欄包含測試觸控派送與瀏覽器排程。另見[小螢幕審查](director-visual.md)。 |
| node tests/motion.mjs | [八方向出劍與步態](motion.md)。 |
| node tests/combat.mjs | 8 顆主動與 12 顆輔助之間的相容配對抽測、各怪攻擊、群體戰和首領。並未窮舉所有排列。 |
| node tests/touch.mjs | 844×390 雙指搖桿、施法、閃避、暫停、寶石。[實際畫面](evidence/cast.png) |
| node tests/session.mjs | 更換射線、重載、實際施法、死亡後重試。[6 秒取樣](evidence/frames.json) 平均 59.7 FPS，幀間隔第 95 百分位約 16.8 ms。僅代表這次雲端 Chromium 短測。 |
| node tests/desktop.mjs | 實際鍵鼠、暫停，另在場景放入三件測試用掉落物，以檢查拾取、換裝、重載。[裝備](evidence/inventory.png) |
| node tests/inventory.mjs、node tests/forge-ui.mjs | 詞綴抽樣、存檔、連線實傷及四種尺寸，詳見[裝備驗收](gear.md)。 |
| node tests/gear.mjs http://localhost:5185 | 開發站以測試物品確認滿背包、窄幅捲動、換裝、寶石互斥與保存。 |
| node tests/actors-audio.mjs | 動畫格、音效解碼、觸控解鎖及靜音。 |
| node tests/decor.mjs | 輸出房間畫面對照。 |
| GAME_URL=http://localhost:5185 node tests/combatVisual.mjs | 獨立戰場檢查技能光效與角色。 |

尚待真機核對 iOS Safari 的安全區、音效切換、持續運行熱降頻及手指遮擋。地圖為同一遺跡的隨機組合，四層後依序循環四套遭遇並提高難度。存檔限同瀏覽器同來源，清除網站資料後無雲端復原。

## 戰役重測

兩輪都從等級一出發，以靜音、加速遊戲時鐘及合成鍵盤與指標輸入在 Chromium 中進行。腳本每層先找兩處事件，選擇祝福並接受試煉，之後依指引前往王座，通關時皆為等級 15，零死亡。刷新後皆保留第五層解鎖。分層合計不含結算切換，JSON 的 elapsed 包含切換。裝備選擇和路徑計算由腳本完成，不能視為真人遊玩時間或通關率。

首輪試作的星庭曾出現單間清理約 40 秒的情況。縮短部分房間的波次，加入懸賞優先擊殺，並修正測試腳本缺少放開滑鼠事件的問題。後續觀察到鑄獄王的重擊反攻期太短，增加可被凍緩削弱的護甲，將破綻延長至 1.85 秒。兩項改動之間的通關時間差也受腳本和隨機裝備影響。

[聖堂](realms/boss-1.png) · [水道](realms/boss-2.png) · [熔爐](realms/boss-3.png) · [星庭](realms/boss-4.png) 為戰役轉階時的畫布截圖。四層使用既有角色與聖堂圖集，新增裝飾由 src/decor.ts 以像素繪製並快取，動態光效和漣漪由 src/world.ts 繪製。沒有外部素材下載或新增服務。src/realms.ts 定義樓層、危險落點與波數。祝福僅在本層有效，遺物存於裝備的可選 relic 欄位。
