import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'
const bundle = await build({
  stdin: {
    contents: ['furnace', 'crystal', 'deep', 'items'].map((n) => "export * from './src/" + n + "'").join(';'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'esm',
})
const { paths, crystal, source, chants, depths, schools, labels, modText, slots, polish } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const fees = [
  '第 1–4 段依序花 1–4 晶，另付兩倍餘燼',
  '2 晶＋4 燼，星蝕定向改收 5 晶',
  '3 晶＋5 燼',
  '3 晶＋5 燼',
  '1 晶＋3 燼',
  '4 晶＋9 燼，升 T1 收 8 晶＋18 燼',
  '5 晶＋10 燼＋副材',
  '3 晶＋6 燼',
  '1 核＋12 燼',
]
const cards = (rows) =>
  '<section>' +
  rows
    .map(
      ([name, text, cost]) =>
        '<article><b>' +
        name +
        '</b><div>' +
        text +
        '</div>' +
        (cost ? '<small>' + cost + '</small>' : '') +
        '</article>',
    )
    .join('') +
  '</section>'
writeFileSync(
  'public/furnace.html',
  `<!DOCTYPE html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>深淵工藝圖鑑 · 永墜深淵</title>
<style>*{box-sizing:border-box}body{margin:auto;max-width:1060px;padding:24px 5vw 5em;color:#c8d4e2;background:radial-gradient(ellipse at top left,#253545,transparent 760px),#090f19;font:16px/1.65 system-ui}h1,h2,b{color:#ffdfac;font-family:serif}h1{font-size:clamp(26px,5vw,42px);margin:.5em 0 0}h2{margin:1.5em 0 .4em;color:#9adecf}nav{display:flex;flex-wrap:wrap;gap:1em;align-items:center}nav b{letter-spacing:3px;font:700 13px system-ui;margin-right:auto;color:#8cd6ce}a{color:#ffe0a3;text-decoration:none}a:hover{text-decoration:underline}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(254px,100%),1fr));gap:10px}article{background:linear-gradient(120deg,#1d2b3c,#101826);padding:16px;border-top:1px solid #73614d;display:flex;flex-direction:column;gap:6px}article b{font-size:20px}small{color:#8de0cf;margin-top:auto}strong,#risk{color:#ffa697}#risk~section article{background:linear-gradient(110deg,#2c202c,#131929)}video{width:100%;margin-top:2em}p{max-width:49em}</style>
<nav><b>ABYSSFALL　2.3</b><a href="./">進入遊戲</a><a href="oaths.html">傳奇圖鑑</a><a href="#risk">侵蝕風險 ↓</a></nav>
<h1>刻印工藝台 · 深淵工藝圖鑑</h1><p>營地 → 村誌 → 刻印工藝台 → 高階工藝。先選主材，再選配方。選項依部位、物等、互斥群與空位過濾。石材與餘燼跨村共用。</p>
<h2>${crystal(16)} 爐晶　${crystal(17)} 淵核</h2>${source}
<h2>九種工藝</h2>${cards(paths.map(([n, t], i) => [n, t, fees[i]]))}
<p>普通裝備先定向，再用升階石擴到稀有。魔法最多一前一後，稀有最多三前三後。凝固首詞不能轉移、改值或移除。星蝕專屬詞只能移入星蝕，星鑄固有不轉移。合成前卸下副材、取回寶石並解除保護。傳奇限淬質、附魔與侵蝕。初始、舊式與遺物不適用。</p>
<h2>定向分類</h2>${cards(Object.entries(schools).map(([n, ks]) => [n, ks.map((k) => labels[k]).join('、') || '星蝕專屬詞，限星蝕底材']))}
<h2>第四段淬質 · 累計</h2>${cards(slots.map((n, slot) => [n, modText([polish({ slot }, 4)])]))}
<h2>附魔 · 每件選一種</h2>${cards(chants.map((c) => [c.name, modText(c.mods)]))}
<h2 id="risk">深淵侵蝕 · 不可逆</h2><p><strong>28% 弱化，30% 無收益。</strong> 其餘 42% 得到額外能力，部分伴有代價。只抽一次，所有結果都永久封存。包括舊通貨、工藝台與開聖孔在內的加工全部停用。仍可換寶石、穿卸及保護。能力仍受角色上限限制。</p>
${cards(depths.map((d) => [d.weight + '% · ' + d.name, modText(d.mods) || '不增加任何能力']))}
<video controls playsinline preload="none" src="furnace.mp4"></video></html>`,
)
