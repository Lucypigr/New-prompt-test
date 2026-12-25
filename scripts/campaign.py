"""Rebuild the main road metadata and campaign-only atlases from tracked masters."""

import json
from pathlib import Path

# key, dungeon, crown, fauna, architecture, pavement, rooms, graph, objective, focus, signature
spec = """quay 回潮渡口 霧港督軍 gondola mast flagstone 9 pier sweep 潮閘 霧笛
hold 破帆船塢 溺船巨腕 corsair venice tide 9 delta hunt 錨衛 船鐘
grotto 海燈石窟 青鉗潮侯 shoal geode sand 9 fork relic 鮫珠 潮眼
ossuary 鹽封墓苑 無聲哭魂 garden grave shard 10 loop watch 魂燈 骨鐘
chapel 沉水聖堂 厄燈王 choir organ tide 10 nave relic 聖燭 祭鐘
mill 鹿跡風車場 稻骸執鐮者 harvest mill glade 10 fork hunt 穀倉哨兵 草海
pine 苔冠古林 角枝獵主 hart oak field 11 grove relic 月角 苔泉
wax 蜜蠟岩穴 織針蜂后 hive comb basalt 11 loop watch 蜂巢 蟲鳴
silk 牽絲廢堡 懸絲孀婦 web silk court 12 nave hunt 結網者 絲橋
spring 白瀑冰源 融雪長蛟 floe glacier tide 12 delta sweep 冰堤 雪浪
canal 荊棘水道 寄生王 root bog moss 13 pier relic 淨泉 根瘤
fissure 赤砂裂谷 燧甲蠍皇 mire fang dust 13 fork sweep 骨橋 骨刺
shaft 鏡晶礦井 赤晶巫骨 reef geode brass 13 pier relic 礦心 晶簇
yard 鐵角角鬥場 斷角蠻王 redoubt arena basalt 14 loop hunt 鬥士 長矛
vault 鎏金地宮 燃砂甲冑 sphinx obelisk mosaic 14 nave watch 金印 方碑
chain 天鏈吊塔 落雷鵬 storm tower plank 15 delta hunt 雷衛 鎖鏈
wheel 齒輪監牢 逆行時官 clock clock glass 15 grove relic 齒鍵 鐘擺
forge 燼鐵熔爐 鑄獄王 kiln smelter brass 16 nave watch 爐門 鐵砧
stairs 踏雲天階 逐日雲隼 storm pagoda cloud 16 pier sweep 雲梯 雲鈴
jade 翠玉行宮 鎮殿獅君 jade looking mosaic 16 fork relic 獅印 玉柱
mirror 千面迴廊 碎鏡公爵 mirror venice glass 17 loop hunt 鏡侍 晶鏡
winter 凝星雪庭 永凍星蛇 floe planet ice 17 grove watch 星井 雪晶
belfry 無晝鐘塔 晨昏使徒 choir clock strand 18 nave relic 殘鐘 鐘環
orbit 萬象儀室 環軌天儀 orbit organ cosmos 18 delta sweep 天軸 星圖
abyss 夜幕裂隙 空洞千眼 rift void shard 19 fork hunt 裂隙守衛 星淵
moon 蝕月星庭 蝕星王 orbit planet void 20 loop relic 月相 月蝕"""

original = json.loads(Path("src/frontier.json").read_text())
rows = []
for line in spec.splitlines():
    key, name, boss, fauna, skyline, paving, size, graph, task, mark, icon = line.split()
    family = next(n for n, x in enumerate(original) if x["id"] == fauna)
    rows.append(
        dict(
            key=key,
            name=name,
            boss=boss,
            family=family + 8,
            size=int(size),
            graph=graph,
            task=task,
            mark=mark,
            icon=icon,
        )
    )
Path("src/campaign.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n")
from court import bake

bake()
