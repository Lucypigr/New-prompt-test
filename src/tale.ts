import { origins } from './stars'
import { road, type Stage } from './campaign'
import { activeIds, supportIds } from './codex'
import { skills, supports, compatible } from './combat'
import { gem, generate, bases, type Item } from './items'
import { gate } from './dawn'
import { rng } from './rifts'
import type { Inventory } from './inventory'
import { thresholds, names } from './portents'

// The graph follows the existing campaign edges. No independent progression counter.
export type Memory = {
  accepted: string[]
  paid: string[]
  decisions: Record<string, string>
  traces: string[]
  returns: string[]
  helped: string[]
  legacy: number
}
export function memory(wins = 0): Memory {
  return { accepted: [], paid: [], decisions: {}, traces: [], returns: [], helped: [], legacy: wins }
}
export function readMemory(raw: Memory | undefined, wins: number) {
  if (raw === undefined) return memory(wins)
  const valid = (id: string) => road.some((s) => s.key === id)
  if (
    !Number.isInteger(raw.legacy) ||
    raw.legacy < 0 ||
    raw.legacy > wins ||
    !raw.decisions ||
    typeof raw.decisions !== 'object' ||
    Array.isArray(raw.decisions)
  )
    throw Error('航誌格式')
  for (const arr of [raw.accepted, raw.paid, raw.traces, raw.returns, raw.helped]) {
    if (!Array.isArray(arr) || !arr.every(valid) || new Set(arr).size !== arr.length) throw Error('航誌代號')
  }
  if (
    raw.paid.some((id, i) => road[raw.legacy + i]?.key !== id) ||
    raw.legacy + raw.paid.length > wins ||
    raw.traces.some((id) => !side[id]) ||
    raw.helped.some((id) => !raw.traces.includes(id)) ||
    Object.entries(raw.decisions).some(
      ([id, outcome]) => !raw.paid.includes(id) || !forks[id]?.some((o) => o[0] === outcome),
    ) ||
    raw.paid.some((id) => forks[id] && !raw.decisions[id])
  )
    throw Error('航誌進度')
  return raw
}
export const keepers = ['渡船人・梅洛', '獵手・霏', '礦長・洛坎', '守曆人・珂']
export const chapters = ['一條空船', '白鹿的藥單', '欠薪的亡者', '末班船還有一席']
export const scripts: Record<string, [string, string, string, string]> = {
  quay: [
    '第十三個座位',
    '你上船時，我替你留了個座。船回來了，槳還在動。幫我數數，少的是誰？',
    '纜繩上有十二個活結。第十三個被人從水底拉緊了。',
    '督軍腰上那串牌子，是我的船票。下趟只能載一樣。礁上的人，還是給山裡的藥？',
  ],
  hold: [
    '誰在拖錨',
    '聽，船底有人刮木頭。錨衛扣住了纜。斬斷它，別傷了裡頭的人。',
    '船肚裡全是抓痕。最低那排才到你膝蓋。',
    '孩子們都上岸了。最小的那個一直叫我爹。怪了，我有孩子嗎？',
  ],
  grotto: [
    '照一張臉',
    '把鮫珠帶來。珠光能照出人最想回去的地方。我想看看那孩子的家。',
    '珠裡的門框上，刻著一年高過一年的槳。',
    '那是我家的門。他說我答應他，等他長到第三道，就教他掌舵。',
  ],
  ossuary: [
    '門上的刻痕',
    '護著魂燈。墓苑裡的名一沾黑就會掉，咱得趁亮看清楚。',
    '一塊空碑背後刻著「借一名，渡一夜」。沒有生卒。',
    '我想起來了。那晚水把路吃了。我求厄燈王送大家回去，拿自己的名字作了押。',
  ],
  chapel: [
    '借一夜',
    '取回聖燭。我要跟那盞燈算算，說好的一夜，怎麼天天都在扣？',
    '燭淚朝天流。每一滴碰到星星，岸上就亮一盞燈。',
    '船靠岸了，街坊卻問我收船錢。只有那孩子認得我。燭芯裡夾著藥單，拿去問鹿蕨寨的霏。',
  ],
  mill: [
    '蹄下的麵粉',
    '白鹿踩過麵粉，蹄印卻只有三個。牠拖著條腿。替我引開穀倉哨兵。',
    '第四道印子很細，像根沾了墨的筆。',
    '是藤。牠每進一戶，藤就抄走門上的病號。那幾筆，是我教人寫的。',
  ],
  pine: [
    '割角',
    '藤纏上了角。去撿牠蹭下的月角，別射。林子裡只剩這一頭了。',
    '角裡長著一排小牙，齒縫咬住了紙。',
    '這是我那份退燒藥單。每個用過藥的，旁邊都多了個渡船的戳。',
  ],
  wax: [
    '封住筆尖',
    '替我守住蜂巢。我要趁蠟還熱，把門上的字拓下來，再一個個刮掉。',
    '封蠟裡的筆畫還在動，一筆筆游向廢堡。',
    '寨裡有個女人忘了自己小名。她男人喊了一晚。快走，循著蠟走。',
  ],
  silk: [
    '線的另一頭',
    '先殺結網者。我要拉一根線試試，看看什麼東西會疼。',
    '線一緊，白鹿就跪下了。牠身後的水倒著流。',
    '根在喝水。冰源有兩條岔道，得封一條，趁根乾了下水砍。',
  ],
  spring: [
    '讓水往哪走',
    '上冰堤，把蛟趕開。你聽得見哪條水道裡有人敲門嗎？',
    '鹿徑下藏著避難的病家。明渠邊，一整排磨坊等著水。',
    '水只夠保一條。留鹿徑，我背糧翻山。開明渠，我帶病家連夜搬。',
  ],
  canal: [
    '拔根',
    '帶淨泉進去，把我的記號洗乾淨。根一露頭，就連王一起拔起來。',
    '王的根鬚纏著一截銅管，管壁壓著赤砧隘的班號。',
    '鹿站起來了。還差一件事。把這管子擱到洛坎桌上，問問他，病人什麼時候也得下礦了？',
  ],
  fissure: [
    '多出來的班',
    '管子是我批的。可這班早就死光了。替我打通骨橋，我得親自點一次名。',
    '每喊一個名字，橋下就有一隻手舉起來。',
    '都在。連那個欠我兩枚銅子的都在。可礦井那頭，還有一車人沒應。',
  ],
  shaft: [
    '末車',
    '取礦心照車廂。別被鏡面騙了，活人呼氣，會起霧。',
    '鏡面乾得發亮。車底卻敲了三短一長。',
    '敲槳的？我翻了工簿。渡船人，夜班，工錢零。下面密密麻麻，還有一寨的病號。',
  ],
  yard: [
    '贏一張欠條',
    '鬥士肯拿欠條當彩頭。替我贏回最底下那張。角上有個燙洞。',
    '火洞穿過十二層紙。最底下那張只有簽名。',
    '我的字。那年熔河漲了，我簽張空班單換堤料。鑄日會拿去印了十二本。',
  ],
  vault: [
    '按手印的人',
    '護好金印，我要拿它銷帳。要是我的手按不上去，你幫我按。',
    '金印只認齒痕。每一齒都對應一個人的名字。',
    '鑄日會的爐子把名字壓成齒。上頭的航儀轉一格，底下就少一個人領薪。',
  ],
  chain: [
    '停工哨',
    '吊塔運齒上天。除掉雷衛，我上去拉停工哨。上回拉它，還是我爹那輩。',
    '哨響了，鏈子沒停。空鉤從天上帶回一把牢門鑰匙。',
    '逆行時官把每一天都記成同一天。怪不得這筆夜班錢，永遠到不了明早。',
  ],
  wheel: [
    '把今天結清',
    '湊齊齒鍵，把時官拖出來。我帶錢了。連利息都算上。',
    '牢裡的工人挨個伸出手。掌心寫著家人的住址。',
    '名冊到手了。公開，家屬能來領薪，鑄日會也找得到人。拆了分送，得有人冒險跑每一家。',
  ],
  forge: [
    '最後一爐',
    '守住爐門，別再讓一齒上塔。我進去把那張空單燒了。',
    '爐火熄了。灰上浮著一行細字「借名者須＿＿」。',
    '我認得這手字。守曆人珂。拿給她看，問問那兩個空格值多少錢。',
  ],
  stairs: [
    '漏掉的一天',
    '我知道你要問什麼。先替我登上雲梯。最上頭那級刻著今天的日子。',
    '台階上是渡口失路那天。日期後面劃了十三筆。',
    '那天到現在，航儀只走過一夜。每到天亮前，蝕星王就拿一個名字把夜撥回去。',
  ],
  jade: [
    '封筆',
    '取獅印。行宮存著原曆，我當年親手封的。今天得親手認。',
    '印下兩字，墨還沒乾。「自願」。',
    '是我刪的。遺星庭說只借一晚，等大家上岸就補回去。我也有家人在船上。',
  ],
  mirror: [
    '第十三筆',
    '鏡侍替每張船票保管一張臉。打碎鏡框，找最後一張。',
    '鏡裡的人跟你同時抬起手。票背寫著「候補船夫」。',
    '梅洛把你的票反扣了。只要他還肯撐船，就輪不到你。這就是他替你留的座。',
  ],
  winter: [
    '井底的星',
    '守住星井。我要看看，這些年被燈用掉的星，落到哪裡去了。',
    '井裡有一百段互不相連的路，每一段都走著想回家的人。',
    '航儀拿名字當座標，替深淵吞掉的路描邊。失了座標的舊路，便成了異境。',
  ],
  belfry: [
    '讓鐘響完',
    '撿齊殘鐘。那晚我沒讓鐘敲完。還差最後一下。',
    '鐘聲傳到水下。三短一長。這回岸上也有人回敲。',
    '是個孩子，在拿槳敲門框。我記起那個名字了。梅洛。請你也念一遍。',
  ],
  orbit: [
    '偏一齒',
    '天軸卡住時只有一瞬。把守衛清開，我要把航儀往明天推一齒。',
    '日光照過的地方，渡橋斷成兩截。王說，只要交出候補，橋就一直在。',
    '我看清了。橋下有淺灘，天亮就能走。這一夜拖得太久，誰都忘了還有退潮。',
  ],
  abyss: [
    '試著走一次',
    '殺出裂隙，踩著露出來的石頭走。我把每一步都記下來。',
    '走到對岸，鞋底只濕了一半。回頭看，身後多了十二雙腳印。',
    '人都過來了。最後那個孩子偏要回去。他說，他爹還沒下船。',
  ],
  moon: [
    '末班船還有一席',
    '帶月相登庭。王要你坐上第十三席。先把那張票撕了，再回答他。',
    '王座底下沒有星。只有一盞給未歸的船看的燈。',
    '天亮了。梅洛上岸，孩子把槳交還給他。航儀還能手搖，四村得輪班。也能拆了它，往後逢漲潮就等。你怎麼選？',
  ],
}
type Option = [id: string, label: string, result: string, stone: number]
export const forks: Record<string, Option[]> = {
  quay: [
    ['boat', '接礁上的人', '十二個人擠一條船，還是替你留了座。藥得請山裡再等一晚。', 0],
    ['medicine', '先送退燒藥', '藥到了。我留在礁上陪他們。要是聽見三短一長，回敲一聲。', 1],
  ],
  spring: [
    ['trail', '保住鹿徑', '病家不用搬了。霏把弓換成扁擔，第一趟背回兩袋麥子，一袋藥。', 2],
    ['channel', '打開明渠', '磨坊復工。霏把床騰給最後搬來的一家，自己睡上了屋樑。', 3],
  ],
  wheel: [
    ['open', '張貼名冊', '領薪的人排到橋頭。洛坎把自己的名字寫在最前面，守著第一班崗。', 4],
    ['split', '逐戶送還', '信使趁夜出門。洛坎分到最遠的十二戶，背著一袋沉甸甸的銅子。', 5],
  ],
  moon: [
    [
      'watch',
      '四村輪守',
      '珂在新曆第一頁寫下「自願」。霏守第一夜，洛坎付雙薪。梅洛睡到日上三竿，才被孩子拉去教他掌舵。第十三席，誰累了誰坐。',
      6,
    ],
    [
      'break',
      '拆下航儀',
      '齒輪熔成了船釘。漲潮那天，四村的人第一次一起在岸邊等。孩子掌舵，梅洛在第十三席打盹。珂把那天記作假日。',
      7,
    ],
  ],
}
export const lessons = [
  '清場後選封口或追殺。站進中央星環能削弱裂王。',
  '先選祭品，再進金環殺敵蓄祭能，清場後兌換。',
  '淺掘取防具，深鑿打守衛。別讓牠留在金圈。',
  '選植株和採收部位。留種能取特殊底材。',
  '每輪可領走報酬，續約會加強敵人。倒下就失去未領的份。',
]
export function lesson(s: Stage) {
  const n = thresholds.indexOf(s.index)
  return n < 0 ? '' : names[n] + ' · ' + lessons[n]
}
export const side: Record<string, [site: 'shrine' | 'trial', title: string, goal: string, result: string]> = {
  quay: [
    'shrine',
    '燈下的回信',
    '在金色祭壇祈福，替橋下的人點燈。',
    '水底回了三短一長。梅洛說那是船夫的平安信號，手卻抖得點不著煙。',
  ],
  mill: [
    'trial',
    '一袋種麥',
    '完成血色試煉，替磨坊搶回種麥。',
    '袋裡壓著張收據。霏照著上頭的地址，把種麥送還給第一戶失名的人。',
  ],
  shaft: [
    'shrine',
    '無薪的班',
    '在祭壇祈福，聽礦車底下的鐘。',
    '第十三響後，有人報出每班的工錢。洛坎重開了十年沒碰過的帳本。',
  ],
  stairs: [
    'trial',
    '曆外的一天',
    '完成血色試煉，取回星庭刪掉的日期。',
    '這頁紙上只有孩子畫的十三個人。珂沒把它夾回卷宗，她貼在自己床頭。',
  ],
}
export const reported = (g: Inventory, s: Stage) => s.index < g.tale.legacy || g.tale.paid.includes(s.key)
export const due = (g: Inventory) => road.find((s) => s.index < g.campaignWins && !reported(g, s))
export function remember(g: Inventory, s: Stage, k: 'accepted' | 'returns' | 'traces') {
  if (g.tale[k].includes(s.key) || g.failed || g.readOnly) return
  g.tale[k].push(s.key)
  g.save()
  if (g.failed) g.tale[k].pop()
}
export function accept(g: Inventory, s: Stage) {
  if (s.index === g.campaignWins) remember(g, s, 'accepted')
}
export const tips: Record<string, string> = {
  quay: '循金光找出口。戰鬥中可暫停查航誌，回村點村名交付。',
  hold: '寶石頁選裝備，主動放圓孔，相連方孔放相容輔助。從技能列旁配置快捷鍵。',
  grotto: '回村到刻印工藝台，先看通貨的效果和可用底材，再決定是否改造。',
  ossuary: '打開天賦，從起點沿相連節點分配升級點數。',
  mill: '藥圃商人供應裝備。通貨不足時可先找回收商。',
}
export const retry = [
  '這回換我數。人齊了才走。',
  '喘口氣。鹿受驚也會折返。',
  '人回來就成。這班照算。',
  '你回來了。這一天我不刪。',
]
export const legacyEnd = '天亮以後，渡口不再徵名。舊航誌沒寫誰收起了那盞燈。水下，仍有人在敲槳。'
export const hiddenNote = '把四份回信疊在燈前，紙孔拼成一行孩子的字。「爹，門框又添一道了。這回我撐，你坐。」'
export function response(g: Inventory, index: number) {
  const { decisions: d, helped, returns } = g.tale
  const next = road[g.campaignWins]
  if (next?.chapter === index + 1 && returns.includes(next.key) && !g.tale.traces.includes(next.key))
    return retry[index]
  if (index === 3 && reported(g, road[25])) {
    const [a, b] = g.atlas.trail
    return (
      (d.moon === 'watch'
        ? '今晚的班表已貼在橋頭。'
        : d.moon === 'break'
          ? '退潮了，走淺灘。'
          : '渡船已靠岸。') +
      '異境裡還有人等著回家。鑄日會想重啟爐心，遺星庭想抹掉簽名的那晚。通關追獵線索 · 鑄日會 T8↑ ' +
      a +
      '/3 · 遺星庭 T12↑ ' +
      b +
      '/4'
    )
  }
  const echo = [
    d.quay &&
      (d.quay === 'boat'
        ? '礁上的人輪流撐船。今晚輪到我睡一覺。'
        : '霏送回一個空藥瓶，裡面裝著十二張平安條。'),
    d.spring
      ? d.spring === 'trail'
        ? '鹿徑又有蹄印了。下回背糧，興許能搭一程。'
        : '磨坊送來了熱麵包。屋樑太高，勞你遞一下。'
      : d.quay &&
        (d.quay === 'boat'
          ? '藥晚了一夜。來幫忙的十二個人倒是一個都沒少。'
          : '藥來得及時。礁上那十二個，我一個個核過了。'),
    d.wheel
      ? d.wheel === 'open'
        ? '橋頭逮著兩個抄名的。換崗時眼睛放亮。'
        : '信使都回來了。欠條上多了十二個紅指印。'
      : d.spring &&
        (d.spring === 'trail' ? '給霏留條騾子，她那肩膀可經不起再背一趟。' : '磨坊復工了。今晚有白麵。'),
    d.wheel &&
      (d.wheel === 'open'
        ? '有人來求我從榜上抹去名字。我把筆交給了他。'
        : '送信的來過了。我也欠了一筆，欠了好多年。'),
  ][index]
  const id = ['quay', 'mill', 'shaft', 'stairs'][index]
  const after = helped.includes(id)
    ? ['孩子學會敲槳了。', '今年的種麥發芽了。', '欠薪簿上少了三行。', '那張畫，我每天醒來都看得見。'][index]
    : ''
  return after + (echo || '')
}
const kit: Record<number, number> = { 1: 3, 4: 4, 7: 2, 11: 1, 15: 5, 19: 6, 22: 2 }
export function prizes(g: Inventory, s: Stage) {
  const offers: { label: string; desc: string; item: () => Item }[] = []
  if ([0, 3, 6, 10, 13, 17, 20, 24].includes(s.index)) {
    const main = g.builds.find((b) => b.skill >= 0) ?? { skill: origins[g.origin]?.starter[0] ?? 0 }
    const chapter = s.chapter - 1
    const owned = new Set(g.jewels.map((j) => j.gem))
    const active = activeIds
      .map((id, k) => ({ id, k }))
      .filter(({ id }) => gate(id) <= chapter && !owned.has(id))
    const fit = active.filter(({ k }) => skills[k].source === skills[main.skill].source)
    const alt = active.filter(({ k }) => skills[k].source !== skills[main.skill].source)
    const link = supportIds
      .map((id, k) => ({ id, k }))
      .filter(
        ({ id, k }) =>
          gate(id) <= chapter &&
          !owned.has(id) &&
          g.builds.some((b) => b.skill >= 0 && compatible(b.skill, k)),
      )
    for (const pool of [fit, alt, link]) {
      if (!pool.length) continue
      const { id, k } = pool[s.index % pool.length]
      const info = pool === link ? supports[k] : skills[k]
      const match =
        pool === link
          ? g.builds
              .filter((b) => b.skill >= 0 && compatible(b.skill, k))
              .map((b) => skills[b.skill].name)
              .join('、')
          : skills[k].tags
      offers.push({
        label: info.name,
        desc: (pool === link ? '輔助 · 適用 ' : '主動 · ') + match + '　' + info.desc,
        item: () => gem(id),
      })
    }
  } else if (s.index in kit) {
    const slot = kit[s.index]
    const item = () =>
      generate(s.chapter, 1, slot, [], {
        level: s.level,
        rarity: s.chapter === 1 ? 1 : 2,
        base: bases[slot][0].name,
        random: rng(771 + s.index),
      })
    const x = item()
    offers.push({
      label: x.name,
      desc: '物等 ' + x.level + ' · ' + x.sockets.length + ' 孔 · ' + x.base,
      item,
    })
  }
  return offers
}
export function report(g: Inventory, s: Stage, id = '', pick = -1) {
  if (!g.atCamp || g.failed || g.readOnly || due(g) !== s) return false
  const branch = forks[s.key]?.find((o) => o[0] === id)
  if (forks[s.key] && !branch) return false
  const reward = prizes(g, s)[pick]
  if (pick !== -1 && !reward) return false
  const amount = reward ? 0 : 2 + s.chapter
  g.tale.paid.push(s.key)
  g.embers += amount
  if (branch) {
    g.tale.decisions[s.key] = branch[0]
    g.wallet[branch[3]]++
  }
  if (reward ? g.take(reward.item()) : (g.save(), !g.failed)) return true
  g.tale.paid.pop()
  g.embers -= amount
  if (branch) {
    delete g.tale.decisions[s.key]
    g.wallet[branch[3]]--
  }
  return false
}
export function help(g: Inventory, s: Stage) {
  if (
    !g.atCamp ||
    g.failed ||
    g.readOnly ||
    !side[s.key] ||
    !g.tale.traces.includes(s.key) ||
    g.tale.helped.includes(s.key)
  )
    return false
  g.tale.helped.push(s.key)
  g.embers += 4
  g.save()
  if (!g.failed) return true
  g.tale.helped.pop()
  g.embers -= 4
  return false
}
