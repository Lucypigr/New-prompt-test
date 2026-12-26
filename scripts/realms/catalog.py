"""Order follows regions, then campaign.json. Each row describes rigs, masonry and emission."""

rows = """rat prisoner flail brood 3 386951 b7ff53
shield lance vizier regent 14 b45231 ffdd79
bone bow coffin saint 3 7037a3 d9a7ff
spider mushroom root fungus 10 247f65 63ffbc
drill golem turret borer 12 3675aa 8dfaff
crab fish tide admiral 2 1b778a 46ffdb
book occult blade eraser 23 962983 f889ff
cannon charge hammer marshal 13 9e342d ff6421
wolf ranger druid stag 6 327552 68ffa4
guard pike drake king 17 a54521 ff8c25
bow tide sailor ferryman 0 266188 5ce2ff
jackal lance beetle scarab 14 b78223 ffda56
crab jelly fish emperor 2 25507d 58ebff
ranger cat rhino dragon 9 447dc5 a2ffff
knight cantor eagle seraph 4 784b94 fff1ac
blade eye witch duchess 20 803593 ecaeff
wasp guard grub queen 7 b45a15 ffd341
root mushroom fruit bloom 10 941634 ff5367
wheel eye knight orrery 23 2954ac 80bafa
sailor bow anchor pirate 1 288078 49fdd4
lantern ranger lion guardian 19 a4192c ff9a29
scorpion bat drake centipede 11 737427 c5f33c
wheel turret golem titan 16 934621 ffb437
hound straw reaper death 5 944332 ff743a
golem occult moth lich 12 5049bd ba8fff
spider witch egg widow 8 76386c ff86cf
eagle charge eye griffin 15 4058a7 9bcdff
axe blade hound bull 13 8d172a ff5b32
coffin ghost owl idol 3 435879 a8ecff
eye beast druid void 24 643897 e780ff"""
stages = "warlord kraken kingcrab banshee lanternlord harvester forest hornet matron wyrm parasite stinger crystal minotaur pharaoh roc warden king falcon shishi duke frost sun sphere abyss moon".split()


def spec(i):
    a, b, c, d, w, base, fire = rows.splitlines()[i].split()
    return [a, b, c, d], int(w), base, fire
