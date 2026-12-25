# 永墜深淵 · 異境航圖

[遊戲](https://lucypigr.github.io/New-prompt-test/) · [全境圖鑑與 60 張實戰圖](https://lucypigr.github.io/New-prompt-test/atlas.html) · [實戰錄影](https://lucypigr.github.io/New-prompt-test/voyages.mp4) · [逐境結果](frontier/voyages.json) · [效能原始數值](frontier/bench.json)

從村落傳送門選「異境」。直向橫滑地名，橫向上下捲動。選取後可看首領提示、地區寶石和共用裝備來源。原有八座保留九室、原美術與 6 室開鎖。新增 22 座以首領以外的房間數乘 65% 向上取整解鎖。金色箭頭在達標後指向王座。額外奇遇在小地圖以地區色菱形標記，清場後站到中央即可選擇，稍後決定可返回。若中央有掉落物，可先離開中心再拾取。

## 視覺基準

| 原版混合光影 | 新版遊戲畫面 |
| --- | --- |
| ![螢瘴濕地](rifts/3-pack.jpg) | ![月角原林](../public/voyages/8-pack.jpg) |
| ![本輪保留的皇宮](../public/voyages/1-pack.jpg) | ![鏡蝕宮](../public/voyages/15-pack.jpg) |
| ![本輪保留的礦坑](../public/voyages/4-boss.jpg) | ![墜星台](../public/voyages/18-boss.jpg) |

第一列左圖為舊版存檔截圖，其餘取自本次試玩。比較場景語彙、粒子與明暗辨識度，圖中角色和戰鬥進度不固定。航圖截圖有 [320×568](frontier/rift320.png)、[390×844](frontier/rift390.png)、[568×320](frontier/rift568.png)、[844×390](frontier/rift844.png)。

## 生成與擴充

- 基準 7257851，程式 4c71fa2。`src/rifts.ts` 的八座順序不變。`src/frontier.json` 採穩定字串 id，依序追加地區。主題、地形、難度、首領、循環、彈道、敵群、賜福、事件、素材和獎池各自配置。存檔 ledger 沿用 id，各自累積勝場及四分支階級。kin 只對應原有同源裝備、外觀、星器等來源。未啟用新地圖物品、稀有度、詞綴或進度樹。
- `src/frontier.ts` 以種子生長 10–16 室，在可延伸的遠端接前庭和唯一王座。林地偏向分岔，橋帶沿主軸延伸，街區增加鄰接，曲廊偏向連續路徑，分流鼓勵支線，環道提高閉合機率。房間仍採共用視窗和四向門，六種規則改變房間拓撲與內部可行走範圍。並非無縫開放世界。保留入口、祈福、懸賞、試煉、前庭、王座的事件編號，另抽一間奇遇。分支改造仍只抽四次。
- 岸壁、斷橋、街廓等以相同的 cuts 資料驅動畫面、步行、視線和彈體碰撞。中央和四條通道保持暢通。每房建立一次通行網格，玩家跨格才重算阻擋敵人共用的距離場。碰撞以平方距離比較，視線判斷重用結果。高密度生成會補足合法敵位。
- `scripts/lands.py` 用 Python、Pillow、NumPy 離線繪製原創像素圖，從地表亮度梯度烘焙凹凸與遮蔽。每境一張 624×1296 無損 WebP，含靜態背景、4 列 × 7 姿勢、岸壁、景物和光照，最大 346,530 bytes，解碼成 RGBA 約 3.09 MiB。另有航圖縮圖與首領條。場景按進入載入，回村釋放程式持有的參考。瀏覽器影像快取另計。既有動態光源、法線快取與陰影保持開啟。
- 依 Notion《Advanced Game Architecture》和《AI遊戲開發Prompt攻略本》的模組化、分區載入、圖集與驗收思路，採共用像素動作、地形邊緣拼接和靜態光照。未使用付費 API、外部遊戲素材、GPU 租用或即時 3D。普通敵人可跨區共用原型，圖鑑列出各地三種配置，總計 90 個地區席位。每個新增首領有自己的圖像、循環、彈幕與地面危險區。共用衝鋒、定點攻擊和近身爆發，部分首領有牽引、治療、跳躍轉位或援軍。預警與彈道共用 salvo。移動四幀，蓄力、出擊、受傷各一姿勢，死亡沿用遊戲的倒地旋轉與淡出。

## 實測與限制

- 本機建置與工作流中 23 組 Node 回歸通過。96,000 組地圖驗證連通、雙向門、危險區、事件、王座、改造機率與獎勵，另對每座 24 個種子做 25 敵生成，新區再由祭壇做格點洪泛檢查。測試涵蓋首領兩次轉階、重入、舊存檔與重複發獎防護。撞擊停格時在第一個恢復模擬的 tick 驗證轉階。
- 跨版本存檔測試使用記憶體 Storage，由 7257851 的 Inventory 寫入八座舊境勝場，4c71fa2 讀取後用正式完賽方法加入 22 境。每境各花一顆改格石，重新建立 Inventory 後核對 30 個勝場、分支階級與餘額 0。這項測試不涉及個人存檔。
- Chromium 844×390 觸控模擬，以預配後期召喚角色分三批，每批十境，避免測試背包裝滿。使用遊戲航圖點選和入場，測試腳本以虛擬搖桿向量走門、角色自動施放、選擇賜福、透過背包 take 收取實際首領掉落，核對勝場、結算、回村與寫入狀態。共 290 間不同房間、4,748 次擊殺、22 個新增事件，30 座首領各擊敗一次。最佳化後再跑一輪，同種子的路線、擊殺、獎勵紀錄一致。未逐項試遍每個事件分支或全部流派。舊八座的地形與光照保留。
- 390×844 直向另跑鐵血鬥場、白骨花園、夢海盡頭，三座均通關回村。[通關結果](frontier/portrait.json) · [白骨花園入口](frontier/portrait-pack.jpg) · [獨立首領測試](frontier/portrait-boss.png)。直向視野較窄，遠端首領可能在畫面外，方向提示沿用原有設計。
- 新境本機從點選到進場的 22 次樣本為 62–172 ms，中位 91.5 ms，包含自動化操作與輪詢，未測行動網路。獨立測試最末一境的觸控、直橫向、陣亡、重試、回村及返回主線。另檢查建置版圖鑑 60 張截圖與 23 張角色圖集解碼、五種寬度的水平溢出。
- 錄影為遊戲實際逐幀擷取，每三個 60 Hz 模擬 tick 取一幀，20 fps、19.7 秒、無音軌，依序為黑曜鑄脈、絹縛深井、夢海盡頭。錄影用獨立高壓配裝直接進入指定房間。連續探索驗收另見逐境紀錄。

| 雲端 Chromium 844×390 高光影 | FPS | P95 ms | JS 堆 MiB | 峰值敵人 / 召喚 / 彈體 |
| --- | ---: | ---: | ---: | ---: |
| 7257851 熔火戰墟 | 59.3 | 17.9 | 8.78 | 24 / 9 / 14 |
| 4c71fa2 熔火戰墟 | 59.9 | 17.3 | 9.13 | 24 / 9 / 14 |
| 黑曜鑄脈 | 59.9 | 17.2 | 9.32 | 19 / 9 / 125 |
| 夢海盡頭首領 | 59.1 | 18.1 | 9.41 | 4 / 9 / 138 |
| 7257851 主線彈幕 | 52.3 | 27.9 | 9.36 | 24 / 0 / 609 |
| 4c71fa2 主線彈幕 | 52.9 | 28.7 | 9.67 | 24 / 0 / 609 |
| 絹縛深井 | 56.3 | 24.5 | 9.48 | 19 / 0 / 480 |
| 墜星台首領 | 58.6 | 19.8 | 9.28 | 3 / 0 / 25 |

同種子測試，每個 requestAnimationFrame 執行一個固定步與繪製，前 60 幀不計入幀間隔，最多 420 幀或清場停止。JS 堆為 CDP 結束時 usedSize，未量到 GPU、瀏覽器總記憶體或實體裝置耗電。609 彈體壓力測試第一輪 48.4 FPS、P95 32.7 ms，最佳化後如表。單次取樣有波動，仍未穩定達到 60 FPS。未使用實體 iPhone，WebKit 模擬不能取代真機驗收。Vite 提示主 JS 約 558 kB，gzip 約 231 kB。

## 重跑

安裝套件後以 `npm run build` 建置。開發伺服器使用 `node_modules/.bin/vite --host 127.0.0.1 --port 5185`。測試使用 Playwright 的 Chromium，必要時指定 CHROME_BIN。

```sh
node tests/rifts.mjs
node tests/rift-ui.mjs
node tests/atlas-live.mjs
for i in 0 10 20; do
  FRONTIER=1 FROM=$i TO=$((i+10)) VISUAL=1 ZEN=1 OATHS=1 ROLE=4 LEGION=1 LIGHT=3 OUT=/tmp/map$i node tests/hordes.mjs
done
HEAP=1 VISUAL=1 ZEN=1 OATHS=1 ROLE=4 LEGION=1 LIGHT=3 RIFT=29 KING=1 OUT=/tmp/king node tests/hordes.mjs
HEAP=1 VISUAL=1 ZEN=1 OATHS=1 ROLE=3 LIGHT=3 RIFT=25 OUT=/tmp/web node tests/hordes.mjs
```

重畫圖集時從根目錄執行 `python3 scripts/lands.py`。更新遊戲畫面時，把每批 JPG 存入 public/voyages，合併三批 voyages.json 至 docs/frontier/voyages.json，再執行 `node scripts/atlas.mjs`。圖鑑與影片不在遊戲啟動時下載。

## 發布驗證

[GitHub Actions 51784869594](https://github.com/Lucypigr/New-prompt-test/actions/runs/51784869594) 五個工作全數成功。build、vault 通過後部署 4c71fa2，verify 與 webkit 直接測試 GitHub Pages，包括最後一座異境的航圖觸控、按區載入與入場。verify 另逐檔比對公開站的 24 張地區資產、60 張遊戲截圖、圖鑑 HTML 和影片。工作流仍有上游 Actions 的 Node 20 棄用提醒。
