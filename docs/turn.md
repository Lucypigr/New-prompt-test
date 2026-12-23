# 永墜深淵 · 同一場冒險，兩種方向

[開始遊戲](https://lucypigr.github.io/New-prompt-test/) · [26 秒雙向操作錄影](https://lucypigr.github.io/New-prompt-test/turn.mp4) · [全部截圖](turn/)

在暫停選單點「版面」可選自動、直向優先或橫向優先。自動依視窗寬高切換。接近正方形時，偏好會改變切換點（寬高比 0.91 至 1.09）。狹長視窗優先保留操作空間，方向不同時短暫顯示提示。偏好另存於本機 abyssfall.layout.v1，沿用 v2 遊戲存檔。旋轉時請放開再按，避免舊觸點操作到新位置。

| 畫面 | 直向 | 橫向 | 59f31699 基準 |
|---|---|---|---|
| 大廳 | [390](turn/390-hall.png) · [430](turn/430-hall.png) | [844](turn/844-hall.png) | [原直向提示](turn/before390-hall.png) · [橫向](turn/before844-hall.png) |
| 戰鬥 | [手動瞄準](turn/turn-aim.png) · [轉直](turn/turn-battle-tall.png) | [轉橫](turn/turn-battle-wide.png) | [橫向](turn/before844-play.png) |
| 行囊 | [320 滿格](turn/after320-pack.png) · [比較](turn/after390-compare.png) · [人物](turn/390-profile.png) | [844 滿格](turn/after844-pack.png) · [桌面](turn/after1280-pack.png) | [橫向](turn/before844-pack.png) |
| 寶石 | [320 圖鑑](turn/320-book.png) · [展開試演](turn/turn-expanded.png) · [連線](turn/after390-linked.png) | [844](turn/844-book.png) | [橫向](turn/before844-book.png) |

[版面設定](turn/turn-settings.png) · [方向提示](turn/turn-hint.png) · [技能配置](turn/turn-skills.png) · [倉庫](turn/390-stash.png) · [工坊](turn/turn-workshop.png) · [打造確認](turn/turn-confirm.png) · [抉擇](turn/classic-omen.png) · [契約](turn/classic-pact.png) · [首領](turn/classic-boss-1.png) · [結算](turn/classic-clear-1.png)

## 實作與驗證

直向將血量、能量與選單移到上方，搖桿、瞄準、技能與互動放在下方，地城使用中間的獨立視野。畫面邊緣標示視野外蓄力方向。相機與點擊換算共用實際畫布尺寸。轉向清除移動、拖曳、瞄準與待執行閃避，阻止中斷的按壓觸發確認。寬度或版面切換時留 180 毫秒緩衝。遊戲世界、戰鬥數值與固定更新頻率沿用原版。

本機以 Vite 5185 和 Linux Chromium 自動操作。以下結果來自模擬視窗，無實機 iPhone 數據。GitHub Actions 另以 Playwright WebKit 驗證觸控與轉向，部署後檢查公開版本和錄影檔。

- [24 次切換與最後九筆尺寸](turn/rotation.json)涵蓋大廳座標、[中斷拖曳](turn/turn-drag-cancel.png)、試演、按住確認轉向和戰鬥狀態。Chromium CDP 可送出未放開的觸控序列。另以合成失焦、連續旋轉、[縮短搜尋視窗](turn/turn-keyboard.png)及模擬安全區檢查[直向](turn/safe-390.png)和[橫向](turn/safe-844.png)。實際 Safari 工具列、鍵盤與系統手勢仍待真機確認。
- TALL=1 的 vault、hall、folio-ui 測試涵蓋滿格換裝、保護、打造、鑲嵌、重載、大廳設施與 70 種試演。尺寸包括 320×568、375×667、390×844、430×932、568×320、667×320、844×390 與桌面 1280×720，各腳本取用不同子集。
- 種子 731 的加速鍵鼠操作通過第一層與重載。[直向](turn/portrait.json)擊殺 98、拾取 25，[橫向](turn/landscape.json)擊殺 111、拾取 30。兩場皆零死亡。橫向用掉落的匕首打造，直向未掉落指定匕首，另用測試裝備驗證打造。錄影由 tests/turn-film.mjs 擷取同一局即時遊戲，使用測試裝備與通貨。轉向前後分段錄製，補邊合併，無法用來量測旋轉延遲。
- [短時戰鬥取樣](turn/performance.json)使用 DPR 2 長按觸控各約 4 秒。390×844 平均 57.3 FPS，幀間隔 P95 16.8 ms，主迴圈 JS P95 3.7 ms。844×390 平均 58.5 FPS，分別為 16.7 與 1.6 ms。兩場敵人數為 8 和 9，無法推算長時間手機耗電或發熱。
