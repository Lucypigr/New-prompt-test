# 守夜人整備 · 介面與操作驗收

基準 main 21cb135。此次只調整整備介面、預覽與測試。沿用角色分層動畫、像素圖集、物品識別碼、v2 存檔與固定更新頻率。未新增付費服務或外部素材。

## 同一個滿格行囊

| Chromium 視窗 | 更新前 | 更新後 |
|---|---|---|
| 568×320 | [原版](vault/before568-pack.png) | [新版](vault/after568-pack.png) |
| 667×320 | [原版](vault/before667-pack.png) | [新版](vault/after667-pack.png) |
| 844×390 | [原版](vault/before844-pack.png) | [新版](vault/after844-pack.png) |
| 1280×720 | [原版](vault/before1280-pack.png) | [新版](vault/after1280-pack.png) |

在開發版用同一套固定亂數生成混合品質裝備與寶石，填滿 56 格。844 寬的格子由約 33 放大至 44 CSS 像素。左側顯示實際穿戴的角色、武器與七個部位。點右側物品在左側看詳情，點左側裝備在右側查看。點卡片的 × 收起，拖曳時卡片讓出位置。點選物品再點空格也能搬移。直接拖到相符穿戴部位可換裝。右側可篩選、整理、清理及取回暫存。清理與丟棄均需再次點按。

[裝備詳情](vault/after844-item.png) · [小螢幕比較](vault/after568-compare.png) · [通貨餘額](vault/after844-wallet.png) · [打造確認](vault/after844-forge.png)

## 人物與技能

- [舊角色頁](vault/before844-stats.png) → [戰鬥屬性](vault/after844-stats.png) · [數值來源](vault/after844-source.png) · [寶石與本層](vault/after844-effects.png)。生命、能量顯示現值與上限。普攻採角色實際武器的基準命中值，未將條件倍率或連擊換算成 DPS。既有減傷、元素及毒素增傷各自顯示。遊戲沒有獨立元素抗性數值。裝備來源列出上限前的詞綴，傳奇、遺物與本層契約分開列示。
- [舊寶石頁](vault/before844-gems.png) → [新版](vault/after844-gems.png) · [交換前](vault/after844-preview.png) · [內建躍電](vault/after844-linked.png) · [戰鬥列指派](vault/after844-choose.png)。金線連接同組，鍵位出現在部位與該組主動寶石旁。支援搜尋、分類與相容篩選。交換預覽可取消，既有寶石會在交換後回到背包。預覽和戰鬥共用印記、契約與內建輔助的計算，列出目前技能能耗和冷卻。
- 桌面 I、C、G 對應行囊、角色、寶石，重按目前頁快捷鍵可退出。Esc 優先返回上一層。手機維持戰鬥列滑桿指派與長按施法。

## 驗證方法與範圍

啟動 `npm run dev -- --port 5185`。使用專案鎖定的 Playwright。Chromium 可用 CHROME_BIN 指定路徑。

1. `node tests/vault.mjs` 在四種尺寸檢查來源與詳情浮層不重疊，滿格穿戴逐雷者、卸裝失敗、保護、丟棄取消、月砂取消與消耗、護甲主動寶石交換及 Q 指派。重載核對裝備、通貨及全物品 ID。基準截圖在改動前使用相同腳本的 BEFORE=1 模式。GitHub Actions 另以 IOS=1 在部署前跑 iPhone 13 橫向 WebKit 模擬，並於部署後驗證公開網址。模擬未涵蓋實體 iPhone。
2. `node tests/vault-legacy.mjs` 在隔離的 568×320 瀏覽器載入超量 v1 裝備，滿格取回失敗後比對 ID，確認丟棄一件、取回暫存、重載 v2，只有指定物品消失。另跑 gear、forge-ui、armory、smith、touch、hall，涵蓋拖曳與回退、取下與相容性、倉庫、試煉、技能列和戰鬥。combat、weapons、inventory、guild、build-review、forge 與正式建置通過。
3. `FORGE=1 SHOTS=/tmp/ SEED=731 FLOORS=1 node tests/run.mjs` 使用自動鍵盤與指標、模擬時鐘，經實際遊戲掉落與輸入流程。第一層零死亡、擊殺 111、拾取 30 件。回廳穿戴蛇后遺齒，以潮鑽擴孔，在護甲裝入毒液投射，重載後進入第二層造成傷害。[拾取](vault/classic-found.png) · [比較](vault/classic-compare-weapon.png) · [打造](vault/classic-confirm.png) · [內建汲霧](vault/classic-innate.png) · [重返戰鬥](vault/classic-reenter135.png) · [紀錄](vault/classic-run-1.json)

操作結果為瀏覽器自動測試。玩家本人尚未驗收。
