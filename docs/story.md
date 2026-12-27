# 末班船還有一席

[開始遊戲](https://lucypigr.github.io/New-prompt-test/) · [四章首領戰 16 秒](story/bosses.mp4) · [世界規則與人物](story-bible.md) · [遊戲版本 671c7e7](https://github.com/Lucypigr/New-prompt-test/commit/671c7e7) · [GitHub Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/52152816189)

在霧渡汀點上方村名下的「✦ 航誌」，接下梅洛的委託。從戰役行圖直接出發也會接取。金色箭頭指向主目標，暫停選「任務航誌」可查進度和支線方向。完成後回村點「回報」，可翻頁重讀。想連打幾關再回報也可以，依通關順序領取。選定謝禮才會記下抉擇。背包放不下物品時可以先整理，或改領餘燼。

![航誌](story/entry844.png)

[直向村莊](story/village390.png) · [橫向村莊](story/village844.png) · [390×844](story/entry390.png) · [568×320](story/entry568.png) · [667×320](story/entry667.png) · [1280×720](story/entry1280.png) · [渡口戰鬥](story/field0.png) · [暫停查路](story/live5.png)

## 任務與成長

|章節|地點與關數|委託|章末|
|---|---|---|---|
|一條空船|霧渡汀 5 關|數清回港的人，查出孩子為何認得船夫|厄燈王|
|白鹿的藥單|鹿蕨寨 6 關|循蹄印和蠟拓找出病號外流的途徑|寄生王|
|欠薪的亡者|赤砧隘 7 關|追回空白班單，打斷運齒的吊鏈|鑄獄王|
|末班船還有一席|弦月臺 8 關|重讀原曆，找出候補者，試走退潮的路|蝕星王|

- 新角色仍從一顆主動和一顆輔助起步。第 1、4、7、11、14、18、21、25 關提供寶石候選，依章節、已持有寶石和技能列篩選。可挑同類主動、另一類主動或相容輔助，沒有合適候選時可選餘燼。[第一份謝禮](story/gift0.png)
- 第 2、5、8、12、16、20、23 關可取裝備。其他回報給餘燼。四次抉擇各另給相應工藝石。前兩章穿插插孔、快捷鍵、刻印、天賦和商人提示。
- 首次異兆沿用原進程。[第 5 關裂隙](story/teach0.png)、[第 8 關祭壇](story/teach1.png)、[第 14 關考掘](story/teach2.png)、[第 20 關培育](story/teach3.png)、[第 24 關契約](story/teach4.png)。通關後由原異境規則抽選。
- 每章一份回信。渡口和礦井要到祭壇祈福，風車場和天階要接受並通過血色試煉。直接取箱不算，日後可以重遊。每份另得 4 餘燼。四份交齊後可在支線或終章展開「燈下的字」。[渡口](story/help0.png) · [風車場試煉](story/site5.png) · [交付種麥](story/help5.png) · [礦井](story/help12.png) · [天階](story/help18.png)

## 以下含抉擇與結局

|決定|一條路|另一條路|
|---|---|---|
|[回潮渡口](story/choice0.png)|[先載人](story/result0.png)，[霏提到遲了一夜的藥](story/brief5.png)|[先送藥](story/medicine.png)，梅洛留下陪人|
|白瀑冰源|[保鹿徑](story/result9.png)，霏背糧|[開明渠](story/channel.png)，病家搬遷|
|[齒輪監牢](story/choice16.png)|[張貼名冊](story/result16.png)，[有人求珂除名](story/brief18.png)|[分戶送還](story/split.png)，信使連夜奔走|
|[蝕月星庭](story/boss25.png)|[輪守](story/result25.png)，誰累誰坐|[拆儀](story/dismantle.png)，四村一起等退潮|

選擇會改變回信、村民對話、工藝石和尾聲。世界後果以文字和獎勵呈現，兩路沿用同一組地圖、敵人及戰鬥條件。沒有另建搬家或護送玩法。終章回報後從[航誌](story/final390.png)進入[異境](story/atlas390.png)，追查鑄日會和遺星庭。保留原有 100 張異境、T20 和追獵規則。[舊版通關檔](story/legacy390.png)保留已解鎖進度，不重發主線報酬，不替玩家編造過往選擇。

## 同關實景前後

|a312b3b|671c7e7|
|---|---|
|![橫向先前](story/prior-map844.png)|![橫向現在](story/map844.png)|
|![直向先前](story/prior-map390.png)|![直向現在](story/map390.png)|

沿用既有 Blender 預渲染四村、人物、場景、祭壇、首領和行圖圖集。任務物件由既有場景互動與文字線索表現。未新增模型或重烘焙地圖。行圖和航誌內容區支援滑動，小尺寸長文需捲動。

## 驗證範圍

- 先以第一關試跑，修正謝禮頁遺漏決定與小視窗返回鍵裁切。再以新建潮星使由 1 級打至 41 級，26 次回報與重載成功，五種異兆教學和結算遮罩皆為 31。每關主動觸發一次陣亡重試，通關後以殘酷模式再測陣亡回村。[逐關紀錄](story/route.json)的關卡索引從 0 起，秒數只計入一般戰鬥迴圈。
- Playwright 在 Chromium 手機視窗用觸控點選委託、事件、抉擇和獎勵。測試程式固定隨機種子，推進 60 Hz 模擬、操作技能和藥水、自動換上部分掉落物，並把角色移至房門和互動點。這沒有覆蓋真人逐步尋路。影片為戰鬥畫布每四次模擬取一幀、每章 60 幀、15 fps 無聲節錄，不作幀率證據。
- 完整一輪走先載人、保鹿徑、張榜、輪守。四條支線與相反選擇分別從新角或各關前的檢查點補測。六職業各跑 26 次狀態與報酬測試，含四信收齊、重複領取、滿包回滾、過期分頁及六種舊進度。五個視窗均測村莊接取、行圖、讀取通關檔、移除新欄位模擬舊檔、異境入口。
- 未經獨立人類劇情評讀、實體 iPhone Safari 或長期經濟平衡試玩。無新增付費 API 或素材費用。

## 同負載量測

Chromium 雲端模擬，兩版本均進入蝕月星庭，維持 40 敵、50 幀預熱、300 幀採樣，記憶體為回收後 JS heap。單次數據受環境及施法次數波動影響。橫向未穩定達 60 fps。進場包含開發伺服器圖集載入，兩版圖集均為 854,658 bytes。[原始量測](story/perf.json)

|視窗|版本|平均 fps|p95 幀時間 ms|JS MiB|進場 ms|
|---|---|---:|---:|---:|---:|
|844×390|前|42.96|33.4|9.67|65.9|
|844×390|後|45.00|33.4|9.82|86.3|
|390×844|前|54.38|33.3|9.66|81.7|
|390×844|後|58.07|16.8|9.65|91.2|

## 重跑

Node 22、Chromium，先執行 npm ci，再於另一終端啟動 npm run dev -- --port 5185。可用 CHROME_BIN 指定執行檔。測試檔存於本機暫存目錄，勿提交角色存檔。

```sh
npm run build
node tests/story.mjs
node tests/campaign.mjs
node tests/inventory.mjs
OUT=/tmp/ship1 STORY=1 node tests/campaign-play.mjs
OUT=/tmp/ship1 node tests/story-ui.mjs
mkdir -p /tmp/side1
OUT=/tmp/side1 STORY=1 SIDE=1 ALT=1 LIMIT=1 node tests/campaign-play.mjs
for i in 5 9 12 16 18 25; do
  cp "/tmp/ship1/save$((i-1)).json" /tmp/side1/
  OUT=/tmp/side1 STORY=1 SIDE=1 ALT=1 RESUME=$i LIMIT=$((i+1)) node tests/campaign-play.mjs
done
# 另將 a312b3b 以 Vite 啟動於 5197
OUT=/tmp/storyperf OLD_URL=http://127.0.0.1:5197 COMPARE_ROAD=1 node tests/campaign-perf.mjs
```
