# 換裝比較與連續刷寶

目前版本已改成[裝備詞綴優先](affixes.md)。以下為前一版的設計與量測。

[遊戲](https://lucypigr.github.io/New-prompt-test/) · [變更 b1a03aa](https://github.com/Lucypigr/New-prompt-test/commit/b1a03aa) · [建置、WebKit 與上線驗證](https://github.com/Lucypigr/New-prompt-test/actions/runs/52057370306)

## 少一次點擊

舊版選裝備後還要點「換裝比較」。新版點一次就顯示目前值、試穿值和增減。用 ‹ › 連續切換，或直接點其他物品。點「詞綴」可直接跳到兩件裝備的屬性對照。已穿戴裝備可從「比較背包」找同部位候選。選擇比較目標只切換預覽，底部的主手、副手、戒Ⅰ、戒Ⅱ才實際穿戴。

下列為同一組裝備、同一視窗，從 bf828e2 和 b1a03aa 直接擷取的遊戲畫面。測試用固定亂數和遊戲生成器裝填背包，未重畫截圖。

| 844×390 | 點選武器後 |
|---|---|
| 改版前 | ![舊版武器詞綴](compare/before/844-weapon.png) |
| 改版後 | ![新版直接顯示失效技能與增減](compare/after/844-weapon.png) |

這把巨劍的普攻單擊從 66.8 增至 112.5，基礎普攻速度從每秒 3.333 次降至 1.744 次。原武器裡的 Q 火焰彈會失效。選擇同一把單手劍的不同目標時，[換主手](compare/after/844-shop.png)與[裝副手](compare/after/844-offhand.png)能看到不同結果。

## 技能和詞綴

第二組用 45 級測試角色，分別把火焰彈、幽魂召喚、旋風斬和相容輔助放在不同部位。戒指Ⅰ已穿戴，點擊候選預設比較空的戒指Ⅱ。切回戒指Ⅰ可看換下原戒的差異。

![召喚、法術與攻擊依照各自的技能基準計算](compare/after/844-skills.png)

[換下戒指Ⅰ](compare/after/844-worn.png) · [同類詞綴對齊](compare/after/844-aligned.png) · [傳奇匕首與失去的技能](compare/after/844-legend.png) · [傳奇能力](compare/after/844-effect.png)

比較使用角色的裝備、天賦、層內輔助、寶石連孔、快捷鍵和常駐預留。綠色表示改善，紅色表示損失，灰色等號表示不變。冷卻、間隔與消耗愈低愈好。百分比差值按百分點顯示。技能列依機制標註單發、單擊、每斬或召喚單體，攻速採用普通攻擊基礎間隔與雙持輪擊。敵方抗性、走位、重斬節奏與條件觸發會影響實戰輸出。傳奇特殊機制保留原說明，未折算成戰力分數。換成雙手武器時預覽會扣除副手，玩家仍須先卸下副手。

## 遊戲畫面與量測

| 視窗 | 武器 | 戒指 | 詞綴與完整數值 | 倉庫 | 商店 | 連續切換中位數／P95 |
|---|---|---|---|---|---|---|
| 844×390 | [前](compare/before/844-weapon.png) [後](compare/after/844-weapon.png) | [前](compare/before/844-ring.png) [後](compare/after/844-ring.png) | [前](compare/before/844-expanded.png) [後](compare/after/844-expanded.png) | [前](compare/before/844-warehouse.png) [後](compare/after/844-warehouse.png) | [前](compare/before/844-shop.png) [後](compare/after/844-shop.png) | 14.6／23.6 ms |
| 390×844 | [前](compare/before/390-weapon.png) [後](compare/after/390-weapon.png) | [前](compare/before/390-ring.png) [後](compare/after/390-ring.png) | [前](compare/before/390-expanded.png) [後](compare/after/390-expanded.png) | [前](compare/before/390-warehouse.png) [後](compare/after/390-warehouse.png) | [前](compare/before/390-shop.png) [後](compare/after/390-shop.png) | 21.8／34.8 ms |
| 568×320 | [前](compare/before/568-weapon.png) [後](compare/after/568-weapon.png) | [前](compare/before/568-ring.png) [後](compare/after/568-ring.png) | [前](compare/before/568-expanded.png) [後](compare/after/568-expanded.png) | [前](compare/before/568-warehouse.png) [後](compare/after/568-warehouse.png) | [前](compare/before/568-shop.png) [後](compare/after/568-shop.png) | 19.6／59.2 ms |
| 667×320 | [前](compare/before/667-weapon.png) [後](compare/after/667-weapon.png) | [前](compare/before/667-ring.png) [後](compare/after/667-ring.png) | [前](compare/before/667-expanded.png) [後](compare/after/667-expanded.png) | [前](compare/before/667-warehouse.png) [後](compare/after/667-warehouse.png) | [前](compare/before/667-shop.png) [後](compare/after/667-shop.png) | 16.9／22.1 ms |
| 1280×720 | [前](compare/before/1280-weapon.png) [後](compare/after/1280-weapon.png) | [前](compare/before/1280-ring.png) [後](compare/after/1280-ring.png) | [前](compare/before/1280-expanded.png) [後](compare/after/1280-expanded.png) | [前](compare/before/1280-warehouse.png) [後](compare/after/1280-warehouse.png) | [前](compare/before/1280-shop.png) [後](compare/after/1280-shop.png) | 14.7／18.9 ms |

倉庫比較放在所選格子的另一側，保留來源格線尺寸。[從倉庫選裝備](compare/after/844-withdraw.png) · [手機直向](compare/after/390-withdraw.png) · [小螢幕橫向](compare/after/568-withdraw.png)

- [數值測試](../tests/compare.mjs)逐一比對 82 組試穿結果和實際穿戴後的數值、快捷技能及技能讀值，涵蓋雙持、雙戒、雙手、天賦、召喚與常駐。測試用獨立記憶體存檔，確認試穿不寫入。
- [介面測試](../tests/compare-ui.mjs)用 Chromium 模擬觸控，在五種視窗各連續切換 28 次、瀏覽 14 件裝備。核對背包、裝備、技能、屬性與儲存內容不變。另測倉庫存入與取回、商店切換副手、穿戴副手和戒指Ⅱ後重載。
- [原始時間樣本](compare/after/timing.json)為程式觸發切換至讀取版面完成的同步耗時，未包含手指、螢幕更新或 GPU 呈現。568×320 有單次 66.3 ms 的長尾。實體 iPhone Safari 仍待驗證。
- 建置命令為 `npm run build`，數值測試為 `node tests/compare.mjs`。介面測試需先啟動 Vite 5185，再執行 `OUT=/tmp/compare node tests/compare-ui.mjs`。保留 v2 及原有裝備素材，額外費用 NT$0。
