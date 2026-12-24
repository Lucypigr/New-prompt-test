# 永墜深淵｜四村外區與擊殺充能

[進入遊戲](https://lucypigr.github.io/New-prompt-test/) · [四村觸控移動錄影，43.6 秒](https://lucypigr.github.io/New-prompt-test/expansion.mp4) · [工藝配方與原村落紀錄](villages.md)

在村裡點「村誌」或按 M。箭頭指向設施，◆ 表示已在附近。點名稱就能直接使用服務。「行旅圖」保留章節解鎖限制，倉庫和工藝台沿用同一角色的資料。

## 從廣場走到外區

| 村落 | 廣場 | 外區實景 | 探索路線 |
| --- | --- | --- | --- |
| 霧渡汀 | ![霧渡](expansion/square0.png) | ![水磨](expansion/land0.png) | 向西過橋到倉庫，東側工藝台往南是水磨與木棧道。[直向](expansion/tall0.png) |
| 鹿蕨寨 | ![林寨](expansion/square1.png) | ![巨木](expansion/land1.png) | 西側有藥商，往南可到倉庫，跨東橋到試煉區和巨木。[直向](expansion/tall1.png) |
| 赤砧隘 | ![鍛城](expansion/square2.png) | ![礦坑](expansion/land2.png) | 西岸是試煉場，礦坑前有倉庫，沿軌道向南找爐師。[直向](expansion/tall2.png) |
| 弦月臺 | ![月臺](expansion/square3.png) | ![月殿](expansion/land3.png) | 西側查紀錄，東橋通往晶石工坊，順著柱廊往南到月殿。[直向](expansion/tall3.png) |

[擴建前](expansion/old.png) · [同視角擴建後](expansion/square0.png) · [過橋](expansion/bridge.png) · [行旅圖](expansion/map.png) · [刻印完成](expansion/stamped.png) · [村誌方向和補給](expansion/restock.png)

錄影用 Chromium 844×390，預先在測試角色開通四章，再用觸控搖桿從每座廣場往東、向南移動，點第一村工藝台並透過行旅圖跨章。錄影使用正常遊戲時鐘。截圖來自實際遊戲畫布及操作介面。

## 可達區域與效能

以 14f83ea2 為基準。從 (312,214) 出發，玩家碰撞半徑 6，每 4 世界單位向上下左右搜尋，逐一排除不可通過的邊界與碰撞區，起點只計一次。每格約 16 平方單位。下列是連通範圍抽樣，未計入孤立空地。

| 村落 | 舊可達格數 | 新可達格數 | 面積倍率 | 傳送後 FPS | 第 95 百分位幀間隔 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 霧渡汀 | 14,549 | 38,844 | 2.67 | 59.71 | 18.3 ms |
| 鹿蕨寨 | 14,992 | 39,561 | 2.64 | 59.11 | 17.5 ms |
| 赤砧隘 | 15,273 | 39,998 | 2.62 | 60.26 | 18.4 ms |
| 弦月臺 | 15,322 | 40,041 | 2.61 | 60.38 | 17.9 ms |

同一台雲端 Chromium、844×390、未錄影，每次連續採樣 150 次 requestAnimationFrame。霧渡汀首次入村前後分別為 60.37 與 60.07 FPS，兩次第 95 百分位都是 17.3 ms。初始鏡頭均為 (18,28)，視野約 589×272，未調整角色尺寸。短時間取樣會受排程影響，並非手機持續負載或耗電測試。

地圖由 800×544 擴到 1280×896。四張 WebP 合計約 1.20 MB，原為 0.47 MB。切村時釋放舊圖集的快取引用，當前地表在進村時合成一次，每幀只繪製視窗範圍並剔除遠處光效。以每像素四位元組估算，當前地表約 4.38 MiB，最大單張解碼圖集約 10.49 MiB，另有畫布與瀏覽器成本。未實測 iPhone 記憶體峰值。

[橫向 28 次設施互動座標](expansion/routes.log) · [直向 28 次設施互動座標](expansion/portrait.log)

[直向戰鬥介面](expansion/battle.png) · [直向工藝台](expansion/vertical-bench.png) · [568×320 過橋](expansion/small-bridge.png)

路線測試用碰撞資料規劃路徑，經鍵盤事件移動並按 F 開啟服務，檢查各介面與試煉狀態。測試逐步推進遊戲時鐘，沒有把角色直接移到設施。另驗證北路、西岸、南路與各村地標。實機手感仍需在 iPhone 確認。

## 紅藍藥水

短按飲用，長按看容量、成本、能喝幾次和充能規則。紅水補生命，藍水補能量。計算使用每瓶的基底、詞綴和傳說效果。充能不夠、資源已滿或同瓶藥效尚未結束都不扣充能。村裡要補給時，選 **村誌 → 補滿藥囊**，會補滿腰帶與備瓶。新角色、首次取得藥囊的舊角色和商人出售的新瓶有初始充能。

| 測試動作 | 紅水與藍水的各自充能 |
| --- | --- |
| [飲用](expansion/drinking.png)三輪 | 30 → 20 → 10 → 0 |
| [不足](expansion/dry.png)再點、等待 8 秒、重載、重新進副本 | 0 → 0 |
| 換上剩 7 的紅水再換回 | 紅 0 → 7 → 0，藍維持 0 |
| [普通怪](expansion/kill1.png)、[精英](expansion/kill4.png)、[首領](expansion/kill14.png)、[召喚物擊殺普通怪](expansion/kill15.png) | 0 → 1 → 4 → 14 → 15，重複命中屍體均無增加 |
| 再飲、第一波擊殺、再飲、第二波擊殺與清房 | 15 → 5 → 14 → 4 → 13，清房額外增加 0 |
| 換房、陣亡重試、回村、攻擊試煉木樁 | 全程 13 |
| 關閉背包後主動補給、重載 | 13 → 30 → 30 |

[長按說明](expansion/details.png) · [逐步實測數字](expansion/charges.log)

初階藥水的 2.4 秒藥效分別提供生命 38、能量 34。從生命 25、能量 10 出發，2.6 秒後為 63 與 72.6，其中能量含角色本身每秒 11 的自然回復。藥瓶充能不隨時間回復。

副本測試用新角色、固定時鐘及受控敵人，將待測敵人設為 1 點生命並暫停其行動。以普攻按鈕擊倒三種敵人，再用 Q 召喚擊殺。另對死亡目標重送命中，透過戰鬥傷害函式清除原生兩波敵人，在出口放置角色驗證換房。這組數字用於隔離結算規則，沒有模擬完整首領戰難度。另測兩瓶不同餘量、容量上限、備瓶不吸收擊殺、寫入失敗回復原值。

## 開發與重跑

- 地形、道路、橋面、碰撞、前景與設施座標由 `python3 scripts/settlements.py` 產生。重跑後四份 JSON 和四張 WebP 的 SHA-256 均相同。新增服務要同步更新座標索引、導覽與路線測試。
- `Combat.hit` 結算死亡，`Inventory.chargeKill` 回傳兩瓶實際增加量，隨擊殺經驗存檔。`restock` 限村落整備，藥水數值沿用 `brews.ts`。v2 格式不變。以 14f83ea2 建立的測試存檔在新版載入及重載後，第三村、拓印 2、紅 7、藍 19 及整份角色存檔完全相同。
- `npm run build` 和 16 組 Node 回歸通過，含 352 個工藝方案。瀏覽器另驗證倉庫、寶石、試煉、殘酷出發、回村與 24 次版面切換。測試使用瀏覽器模擬，未用實體 iPhone。
- 本機啟動 `npm run dev -- --host 127.0.0.1 --port 5185`，另開終端機執行下列測試。Chromium 路徑可用 `CHROME_BIN` 指定，錄影需要 Playwright 的 FFmpeg。

```sh
node tests/engrave.mjs
OUT=/tmp/wide node tests/paths.mjs
TALL=1 OUT=/tmp/tall node tests/paths.mjs
OUT=/tmp/flasks node tests/charges.mjs
OUT=/tmp/villages node tests/settlement.mjs
FILM=1 ROAM=1 OUT=/tmp/walk node tests/settlement.mjs
```

## 正式發布

遊戲版本 [8a832e0](https://github.com/Lucypigr/New-prompt-test/commit/8a832e08cbee597708d1df2f05a501c3c074b895) 的 [GitHub Actions](https://github.com/Lucypigr/New-prompt-test/actions/runs/51577262129) 五項工作均通過。建置與 WebKit 回歸完成後，Pages 發布成功。公開站通過 Chromium 及 WebKit 操作測試，四張村落圖集和 expansion.mp4 下載後與儲存庫檔案逐位元組相同。
