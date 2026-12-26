import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
global.Image = class {
  async decode() {}
}
const { outputFiles } = await build({
  stdin: {
    contents: "export * from './src/rifts';export * from './src/frontier'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const { regions, layouts, land } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
)
const tours = JSON.parse(readFileSync('docs/frontier/voyages.json'))
const maps = regions
  .map((r, i) => {
    const z = land(i),
      t = tours[i]
    if (!t?.wins || t.i !== i) throw Error('Missing clear ' + r.id)
    const names = [...r.foes.split('、'), r.boss]
    const roster = names
      .map((name, j) => `<figure><i style="--y:-${j * 80}px"></i><figcaption>${name}</figcaption></figure>`)
      .join('')
    return `<article id="${r.id}" style="--t:${r.hue};--art:url(lands/${r.id}-cast.webp)">
 <header><small>${String(i + 1).padStart(2, '0')}　／　${z ? z.theme + ' · ' + layouts[z.layout] : '初代 · 九室'}　／　難度 ${r.level}</small><h2>${r.name}</h2>${r.intro}</header>
 <div class="shots">${['pack', 'boss'].map((k, j) => `<a href="voyages/${i}-${k}.jpg"><img width="844" height="390" loading="lazy" alt="${r.name}${j ? '首領' : '遭遇'}戰" src="voyages/${i}-${k}.jpg"></a>`).join('')}</div>
 <section><div class="roster">${roster}</div><div><b>${r.boss}</b>　${r.tip}<p>${z ? '奇遇 · ' + z.event + '　' : ''}寶石 · ${r.prize}</p><small>種子 ${t.seed}　探索 ${new Set(t.rooms).size}/${t.total} 室　擊殺 ${t.kills}　拾取「${t.prize}」</small></div></section></article>`
  })
  .join('\n')
writeFileSync(
  'public/atlas.html',
  `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>異境圖鑑 ｜ 永墜深淵</title>
<style>
*{box-sizing:border-box}html{background:#080d14;color:#cfdee2;font:16px/1.6 system-ui}body{max-width:1280px;margin:auto;padding:0 3vw 12vh}
nav{position:sticky;top:0;background:#080d14f5;display:flex;align-items:center;gap:1em;padding:14px 0;border-bottom:1px solid #36424a;z-index:2}
select,a{color:#edcd93}select,button{background:#152131;color:#f1daac;border:1px solid #655939;padding:7px;font:inherit;max-width:52vw}nav a:last-child{margin-left:auto}a{text-decoration:none}a:hover{color:white}
h1,h2{font-family:serif;letter-spacing:.12em;color:#ffe4b6;margin:.25em 0}h1{font-size:clamp(2rem,6vw,5rem);margin-top:.65em}
article{scroll-margin-top:78px;border-top:1px solid #38414e;margin-top:44px;padding-top:22px;content-visibility:auto;contain-intrinsic-size:auto 550px}
b,h2,header small,figure:last-child{color:var(--t)}small{color:#9eafc0}p{margin:.4em 0}header{padding-bottom:16px}
.shots,section{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:center}
img{width:100%;height:auto;display:block}.roster{display:flex;justify-content:space-evenly;flex-wrap:wrap}figure{margin:0;text-align:center;font-size:14px}i{display:block;width:80px;height:80px;margin:auto;background:var(--art) 0 var(--y);image-rendering:pixelated}article:hover i{animation:play 1.1s steps(6) infinite}@keyframes play{to{background-position:-480px var(--y)}}section{padding:14px 0}
@media(max-width:820px){.shots,section{grid-template-columns:1fr}nav{gap:8px;font-size:14px}figure{font-size:12px}article{contain-intrinsic-size:auto 800px}}@media(prefers-reduced-motion:reduce){article:hover i{animation:none}}
</style>
<nav><select aria-label="前往異境" onchange="location.hash=this.value">${regions.map((r, i) => `<option value="${r.id}">${i + 1} · ${r.name}</option>`).join('')}</select><a href="voyages.mp4">實戰錄影</a><a href="./">進入遊戲 ›</a></nav>
<h1>異境圖鑑</h1><a href="bestiary.html">全境魔物誌 · 126 關動作圖鑑 ›</a><p>永墜深淵　／　100 座異境　·　300 個地區敵人席位　·　100 位首領</p>
<small>每組畫面依序為入口遭遇與王座實戰。點圖可看原尺寸，圖鑑使用遊戲內圖集。紀錄來自 844×390 觸控模擬，以預配角色分三批通關。</small>
${maps}<script>function sync(){if(location.hash)document.querySelector('select').value=location.hash.slice(1)}window.addEventListener('hashchange',sync);sync()</script></html>`,
)
const campaign = JSON.parse(readFileSync('src/campaign.json'))
const pages = [
  ...campaign.map(({ name, boss, family, key }) => ({
    name,
    boss,
    foes: regions[family].foes.split('、'),
    src: 'campaign/' + key + '.webp?realms=1',
  })),
  ...regions.map(({ name, boss, foes, id }) => ({
    name,
    boss,
    foes: foes.split('、'),
    src: 'lands/' + id + '.webp' + (id === 'kiln' ? '?forge=1' : '?realms=1'),
  })),
]
if (pages.length !== 126 || pages.some((row) => row.foes.length !== 3)) throw Error('Incomplete bestiary')
writeFileSync('public/bestiary.json', JSON.stringify(pages, null, 2) + '\n')
