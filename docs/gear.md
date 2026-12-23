Game-icons 的 CC BY 3.0 圖示可核實作者，使用 Inkscape 將 27 張 SVG 改以透明底、寶石色階、32px 輸出，對照圖逐張檢查。原作者與原檔連結載於 public/runes/CREDITS.txt。OpenGameArt 的 496 Pixel Art Icons 頁面無法開啟，未採用。沒有連線需求。

測試方式為執行 Vite 開發伺服器後另開終端機，使用 `node tests/gear.mjs http://127.0.0.1:5173`。測試會載入獨立 Gear 模組並使用全新 Playwright context，避免影響遊戲存檔。已在 Chromium 手機模擬 844×390 及 667×320 透過點擊驗證主動寶石替換、不相容輔助自動卸除、滿背包捲動換裝、丟棄、升級及存檔讀回。docs/evidence/gear-isolated-*.png 是單獨模組測試截圖，隨機裝備用測試資料產生。未在 iPhone 真機驗證。
