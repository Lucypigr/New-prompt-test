# 人物與聲音來源

## 角色

以概念圖第一案的白兜帽、孔雀綠披風、橙金劍緣、深藍輪廓作為基準。戰場採俯視平行投影。白兜帽旅人、骸骨盾兵、血袍祭司、鬃獸、毒蛛、冰法師、巨鎚兵、角冠首領及青焰幽魂均由本專案在 `scripts/actors.py` 逐部位繪製。使用 Pillow 13 在專案根目錄執行 `python scripts/actors.py` 即可重建 `public/actors.png` 與 [動作抽樣](actors.png)。程式驗證 882 格邊界，避免劍與長角被切斷。主角使用五排與水平鏡射呈現八方向，其他角色以正、背兩排和鏡像呈現四方向。詳見[角色動作複查](motion.md)。

[0x72](https://0x72.itch.io/dungeontileset-ii) 的授權頁連線遭拒，沒有納入素材。[Flare 的怪物目錄](https://github.com/flareteam/flare-game/tree/master/mods/fantasycore/images/enemies) 可讀取，骨兵影格檔約 8 MB，超過本案行動裝置美術預算，未採用。人物沒有沿用外部角色或前作素材。

## 音樂和音效

`src/audio.ts` 的《暗流》是原創 6/8 拍八小節曲式，用 Web Audio 的低音、合成合唱、金屬鐘與過濾噪聲實時演奏，無付費 API 或外部音樂串流。技能、斬擊、暴擊、警示、傳送等均有分層合成音色，另將 Kenney 提供的五個 CC0 音效用於命中、破碎、拾取、敵人和開箱。由原始 OGG 轉成 22050 Hz 單聲道 16-bit PCM WAV，避免依賴 Safari 的 OGG 支援。轉檔方式為 `ffmpeg -i name.ogg -ar 22050 -ac 1 -c:a pcm_s16le name.wav`。

| 已下載並納入 public/sfx | 作者與原始來源 | 授權依據 |
| --- | --- | --- |
| weapon_change、enemy_hurt | Kenney [Starter Kit FPS](https://github.com/KenneyNL/Starter-Kit-FPS/tree/185fd2326d74a5cf858cffc616f87cf9696f9cc0/sounds) | [README 資產條款](https://github.com/KenneyNL/Starter-Kit-FPS/blob/185fd2326d74a5cf858cffc616f87cf9696f9cc0/README.md) |
| break、land、coin | Kenney [Starter Kit 3D Platformer](https://github.com/KenneyNL/Starter-Kit-3D-Platformer/tree/3fa8a04b1c01ab23db43123d4ce814a34c3fc7f0/sounds) | [README 資產條款](https://github.com/KenneyNL/Starter-Kit-3D-Platformer/blob/3fa8a04b1c01ab23db43123d4ce814a34c3fc7f0/README.md) |

兩來源的美術和音效皆明列 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)，未使用套件程式。也比較過 Flare 的音效目錄，未整合。

## 實測

`node tests/actors-audio.mjs` 會以本機 Vite 與 Chromium 844 × 390 多點觸控環境測試。此次確認九種角色七種狀態均能繪出像素，觸控啟動後成功解碼五個樣本，合成配樂波形非零，呼叫全部音效並切換靜音沒有例外。Chromium 音訊分析峰值為 72/128。測試沒有驗證實機揚聲器聽感或 iOS 實機。

## 場景附屬細節

`src/decor.ts` 以本案自繪的像素織紋、骨骸、積水、排水柵、燭台與殘頁區分營地與九種地下室。裝飾按房號和深度設定亂數種子，進房時繪製背景快取，走動時不會閃動。地毯色彩沿用教堂兩側壁毯，避免遮住中央花窗紋章。`node tests/decor.mjs` 會連接執行中的 Vite（預設通訊埠 5185，可用 URL 指定其他本機位址），生成 [八個房間實際渲染對照](decor-preview.png)。
