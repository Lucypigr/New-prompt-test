"""Bake the main road. Reuse the project's pose, stone and light brushes, not rift maps."""
import json, random
from pathlib import Path
from PIL import Image
import lands as L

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
out = Path('public/campaign')
out.mkdir(exist_ok=True)
rows = []
assets = []
original = L.rows[:]
for i, line in enumerate(spec.splitlines()):
    key, name, boss, fauna, skyline, paving, size, graph, task, mark, icon = line.split()
    family = next(n for n, x in enumerate(original) if x['id']==fauna)
    source = original[family]
    wall = next(x for x in original if x['art'][0]==skyline)
    ground = next(x for x in original if x['art'][1]==paving)
    colors = [L.mix(a,b,.43) for a,b in zip(wall['colors'],ground['colors'])]
    colors[3:] = source['colors'][3:]
    assets.append(dict(id=key,art=[skyline,paving,*source['art'][2:]],colors=colors))
    rows.append(dict(key=key,name=name,boss=boss,family=family+8,size=int(size),graph=graph,task=task,mark=mark,icon=icon))
Path('src/campaign.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
L.root=out
L.rows=assets

# Architectural fixtures and heraldry at the perimeter leave the four entry lanes clear.
edges=L.margins
pose=L.creature
def frame():
    edges()
    for x in [92,532]:
        col=L.brass
        L.line(L.ink,x,0,x,81,w=4)
        for y in range(-1,55,7):
            L.d.ellipse((x-2,y,x+2,y+9),outline=col)
        if idx<5:
            L.line(col,x-12,60,x,48,x+12,60,x,87,x-12,60,w=2)
            L.facet(x,78,6,20,L.lit)
            L.glow(x,67,37,L.lit)
        elif idx<11:
            for side in [-1,1]:
                L.line(col,x,82,x+side*16,61,x+side*12,36,w=3)
                for y in [49,57,65]:
                    L.line(L.rim,x+side*14,y,x+side*24,y-10,w=3)
                    L.cluster(x+side*22,y-9,7,4,L.rim)
            L.facet(x,80,7,26,L.lit)
        elif idx<18:
            L.wheel(x,65,22,col)
            L.flame(x,76,10)
        else:
            for r in (17,22):
                L.d.ellipse((x-r,63-r,x+r,63+r),outline=col,width=2)
            L.dot(L.lit,x,63,13)
            L.dot(L.lo,x-4,60,11)
            L.glow(x,65,38,L.lit)
        for y in (157,268):
            L.glow(x-40 if x<312 else x+40,y,31,L.lit,.32)
    # Worn guild device with a distinct number of rays and arcs for each stop.
    for r in (49,53,66):
        for j in range(4):
            a=j*90+idx*7
            L.d.arc((312-r,194-r*.54,312+r,194+r*.54),a,a+64,fill=L.mix(L.mid,L.brass,.24))
    for j in range(5+idx%7):
        a=j*L.pi*2/(5+idx%7)
        x,y=312+int(58*L.cos(a)),194+int(31*L.sin(a))
        L.dot(L.mix(L.mid,L.lit,.36),x,y,2,1)

def royal(k,f):
    if k==3:
        # Chapter crowns have their own articulated silhouettes behind the body.
        x=39+(3 if f==5 else -3 if f in [4,6] else 0)
        y=35+[-1,0,1,0,-4,3,2][f]
        for side in (-1,1):
            if idx==4:
                L.line(L.brass,x+side*16,y,x+side*25,y-20,x+side*25,y+11,w=2)
                L.facet(x+side*25,y+19,6,18,L.lit)
            elif idx==10:
                for j in range(3):
                    u=x+side*(17+6*j)
                    L.line(L.rim,x,y+15,u,y+7,u-side*5,y-10-j*3,w=4)
                    L.facet(u-side*5,y-j*3,4,12,L.accent)
            elif idx==17:
                L.bevel(x+side*25-5,y-12,11,35,L.metal)
                for j in range(3):L.rect(L.accent,x+side*25-3,y+6*j,7,2)
                L.flame(x+side*25,y-6,4)
            elif idx==25:
                for r in (30,32):
                    L.d.arc((x-r,y-r+6,x+r,y+r+6),205 if side<0 else 290,250 if side<0 else 335,fill=L.lit,width=2)
                L.facet(x+side*27,y+9,5,14,L.brass)
    else:
        kind = list(dict.fromkeys(original[rows[idx]['family']-8]['pack']))[k]
        x=39+(3 if f==5 else -3 if f in [4,6] else 0)
        y=39+[-2,0,2,0,-5,3,-2][f]
        for side in (-1,1):
            # Paired floating censers rise on wind-up. Late seers carry orbital wheels.
            if kind==4 and idx>=5:
                u=x+side*(22+(3 if f==4 else -4 if f==5 else 0))
                L.line(L.brass,x,y+10,u,y,w=2)
                if idx>=18:
                    L.d.ellipse((u-7,y-7,u+7,y+7),outline=L.lit,width=2)
                    L.dot(L.brass,u+side*6,y,2)
                else:
                    L.line(L.rim,u-6,y-9,u,y-4,u+6,y-9,u,y+9,u-6,y-9,w=3)
                L.facet(u,y+5,5,11,L.lit)
                L.line(L.accent,u,y+6,u+side*2,y+14)
            if kind==1 and 11<=idx<18:
                u=x+side*(20 if f==4 else 15)
                L.line(L.metal,x,y+16,u,y-8,w=6)
                L.line(L.rim,x,y+16,u,y-8,w=2)
                L.bevel(u-4,y-10,9,8,L.brass)
                L.facet(u,y-5,5,10,L.lit)
    pose(k,f)

L.margins=frame
L.creature=royal
thumb=Image.new('RGB',(192,64*len(rows)))
for idx in range(len(rows)):
    tex=L.build(idx)
    thumb.paste(tex.crop((72,33,552,193)).resize((192,64),Image.Resampling.NEAREST),(0,64*idx))
thumb.save(out/'route.webp',lossless=True)
