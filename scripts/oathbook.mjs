import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'
const bundle = await build({
  stdin: {
    contents:
      "export * from './src/summit';export * from './src/items';export * from './src/regalia';export * from './src/art';export * from './src/myths'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
})
const {
  archive,
  dreams,
  trophies,
  legends,
  description,
  generate,
  baseIndex,
  bases,
  artId,
  packed,
  img,
  slots,
  labels,
  signed,
  grades,
  routeOf,
  needLevel,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const cards = []
for (const s of [...dreams, ...trophies, ...archive.slice(32), ...archive.slice(0, 32), ...legends]) {
  const i = legends.indexOf(s),
    slot = s.slot ?? 0
  const item = generate(6, 1, slot, [], {
    level: 32,
    rarity: 3,
    ...(i < 0 ? { seal: s.id } : { base: (bases[0].find((b) => b.unique === i) ?? bases[0][0]).name }),
    random: () => (i >= 0 && i < 3 ? (i + 0.5) / 3 : 0.5),
  })
  const b = bases[slot][baseIndex(item)]
  const grade = dreams.includes(s)
    ? '極境'
    : s.design
      ? grades[routeOf(s.design.index).grade]
      : i >= 0
        ? '古傳'
        : '首領'
  const mods = [b.mod, ...(i < 0 ? [s.price] : s.mods)]
    .map(([k, n]) => labels[k] + ' ' + signed(k, n))
    .join('　')
  const body = description(item) || s.desc + ' · 來源 一般傳奇掉落'
  const [effect, route] = body.split(' · 來源 ')
  cards.push(
    `<article data-kind="${grade}" data-slot="${slot}" id="${s.id ?? 'legacy-' + i}"><header>${img(packed(artId(item)))}<div><small>${grade}　·　${slots[slot]}　/　${item.base}　Lv.${needLevel(item)}</small><h2><a href="#${s.id ?? 'legacy-' + i}">${s.name}</a></h2></div></header><p>${effect}</p><div class="mods">${mods}</div><footer>✧　${route}</footer></article>`,
  )
}
writeFileSync(
  'public/oaths.html',
  `<!doctype html>
<html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>傳奇裝備圖鑑 · 永墜深淵</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1280px;padding:clamp(12px,3vw,40px);background:radial-gradient(ellipse 900px 520px at 25% 0,#203649,transparent),#090f19;color:#c7d2d8;font:16px/1.65 system-ui}
a{color:#f1c886;text-decoration:none}nav,header,form{display:flex;align-items:center;gap:12px}nav{justify-content:space-between}nav b{color:#95d6cd;letter-spacing:.16em;font-size:.86rem}nav a{font-size:14px}h1,h2{font-family:serif;color:#ffe6ac;margin:0}h1{margin-top:26px;letter-spacing:.08em;font-size:clamp(26px,4vw,48px)}p{margin:10px 0 18px}form{position:sticky;top:0;z-index:2;background:#0c1521f5;border-block:1px solid #765f43;padding:10px 0;flex-wrap:wrap;gap:6px}input,select{min-width:0;color:#ffe9bd;background:#172534;border:1px solid #3f5362;padding:8px;font:inherit}select{flex:1}input{flex:3 1 240px}output{color:#abd9cb;min-width:4em;text-align:center}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:12px;margin-top:18px}article{background:linear-gradient(140deg,#1a2b3d,#0e1724 65%);padding:18px;display:flex;flex-direction:column;box-shadow:inset 0 1px #495260;scroll-margin:150px}article[hidden]{display:none}article:target{outline:2px solid #deb573}small{font-size:13px;color:#abb8c4}.art{background:url(relics-v7.png) no-repeat;background-size:1600% 1600%;width:72px;height:72px;flex:none;image-rendering:pixelated;filter:drop-shadow(0 2px 5px #000)}.art[data-plate]{background:var(--portrait)}.mods{margin-top:auto;font-size:14px;color:#88d7cc}footer{margin-top:9px;border-top:1px solid #334256;padding-top:9px;font-size:14px;color:#d3b282}
</style>
<nav><b>ABYSSFALL　極境</b><a href="oaths.mp4">實戰錄影</a><a href="./">進入遊戲</a></nav>
<h1>傳奇裝備圖鑑</h1><p>${cards.length} 件傳奇　·　七種部位　·　百座異境 · T15–20 極境追獵<br>列出固定效果與穿戴等級。隨機詞綴、孔洞依實際掉落而定，古傳前三件以長劍為例。</p>
<form><input type="search" placeholder="找裝備、效果、異境…" aria-label="搜尋"><select aria-label="部位"><option value="">全部位</option>${slots.map((n, i) => '<option value="' + i + '">' + n + '</option>').join('')}</select><select aria-label="來源"><option value="">全來源</option>${['極境', ...grades, '古傳', '首領'].map((n) => '<option>' + n + '</option>').join('')}</select><output>${cards.length} 件</output></form>
<main>${cards.join('\n')}</main>
<script>
const f=document.querySelector('form'),[q,s,k,total]=f.elements,rows=[...document.querySelectorAll('article')].map(el=>[el,el.textContent])
f.onsubmit=e=>{e.preventDefault();q.blur()}
f.oninput=()=>{let n=0;for(const [el,text] of rows){el.hidden=!text.includes(q.value.trim())||!!s.value&&s.value!==el.dataset.slot||!!k.value&&k.value!==el.dataset.kind;if(!el.hidden)n++}total.value=n+' 件';scrollTo(0,0)}
</script></html>`,
)
