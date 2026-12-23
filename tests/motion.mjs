// Test a real northward strike and a running approach, then inspect the actor atlas.
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT || '/tmp'
mkdirSync(out,{recursive:true})
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
 const page = await browser.newPage({ viewport: {width:1000,height:562} })
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window)
   window.framesToDraw=[]
   window.requestAnimationFrame=f=>f.name==='loop'?window.framesToDraw.push(f):raf(f)
   window.t=0
   window.advance=n=>{for(let i=0;i<n;i++)window.framesToDraw.shift()(window.t+=1000/60)}
 })
 await page.routeWebSocket('**/*',()=>{})
 await page.goto(process.env.GAME_URL || 'http://localhost:5185/')
 await page.waitForFunction(()=>window.framesToDraw.length && window.game)
 await page.evaluate(()=>window.advance(3))
 await page.keyboard.press('Enter')
 await page.keyboard.down('d')
 await page.evaluate(()=>window.advance(20))
 await page.keyboard.up('d')
 const x=await page.evaluate(()=>game.combat.hero.x)
 assert(x>325)
 await page.mouse.move(500,92)
 await page.mouse.down()
 await page.evaluate(()=>window.advance(6))
 const state=await page.evaluate(()=>{const h=game.combat.hero;return [h.mode,h.a,1-h.timer/h.duration]})
 console.log({x,state})
 assert.equal(state[0],'attack')
 assert(Math.abs(state[1]+Math.PI/2)<.1)
 await page.screenshot({path:out+'/motion-play.png'})
 await page.mouse.up()
 const {png,reach,cycles}=await page.evaluate(async()=>{
  const {actor,actorReady}=await import('/src/actors.ts')
  await actorReady
  // Project the ice-coloured blade along the aim vector from the torso.
  const probe=document.createElement('canvas')
  probe.width=probe.height=96
  const p=probe.getContext('2d',{willReadFrequently:true})
  const reach=[]
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   for(const contact of [.26,.33,.4,.47]){
    p.clearRect(0,0,96,96)
    actor(p,-1,48,72,a,0,'attack',contact,false)
    const pixels=p.getImageData(0,0,96,96).data
    let projection=0
    for(let n=0;n<pixels.length;n+=4){
     if(pixels[n]===114&&pixels[n+1]===250&&pixels[n+2]===245){
      projection=Math.max(projection,(n/4%96-48)*Math.cos(a)+(Math.floor(n/384)-57)*Math.sin(a))
     }
    }
    reach.push(projection)
   }
  }
  const cycles=['idle','run','dash'].map(state=>{
    const poses=new Set()
    for(let j=0;j<6;j++){
      p.clearRect(0,0,96,96)
      actor(p,-1,48,72,0,(j+.1)/(state==='run'?13:4),state,j/5,false)
      poses.add(probe.toDataURL())
    }
    return poses.size
  })
  const canvas=document.createElement('canvas'); canvas.width=960;canvas.height=1440
  const c=canvas.getContext('2d');c.fillStyle='#28314b';c.fillRect(0,0,960,1440);c.imageSmoothingEnabled=false;c.scale(2,2)
  const rows=[...[-2,-1,0,1,2].map(i=>[-1,'attack',i*Math.PI/4]),[-1,'run',0],[-1,'dash',0],[5,'wind',0],[5,'attack',0],[6,'attack',0]]
  for(let r=0;r<rows.length;r++){
    const [k,state,a]=rows[r]
    for(let j=0;j<6;j++){
      actor(c,k,36+j*80,r*68+58+(r===9?22:0),a,j/13,state,[.04,.19,.34,.56,.74,.93][j],false)
    }
  }
  return {png:canvas.toDataURL('image/png'),reach,cycles}
 })
 writeFileSync(out+'/motion-sheet.png',Buffer.from(png.split(',')[1],'base64'))
 console.log({minReach:Math.min(...reach),cycles})
 assert(Math.min(...reach)>22)
 assert.deepEqual(cycles,[6,6,6])
 assert.deepEqual(errors,[])
}finally{await browser.close()}
