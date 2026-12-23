import { campaign } from './visit.mjs'
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const folder='docs/director-visual/'+(process.env.VERSION||'review')+'-'
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:568,height:320}})
 await p.routeWebSocket('**/*',()=>{})
 await p.addInitScript(()=>{
   let seed=116
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 })
 p.on('pageerror',e=>console.error(e.message))
 p.setDefaultTimeout(5000)
 const session=await p.context().newCDPSession(p)
 const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
 const snap=name=>p.screenshot({path:folder+name+'.png'})
 await p.goto(process.env.GAME_URL||'http://localhost:5185/')
 await p.waitForSelector('#loading',{state:'hidden',timeout:15000})
 const log=[]
 async function sample(stage){
  const stat=await p.evaluate(()=>{
   const {combat:c,runTime:t,wave,room}=window.game,h=c.hero
   return {t:+t.toFixed(2),wave,enemies:c.enemies.length,x:Math.round(h.x),y:Math.round(h.y),a:+h.a.toFixed(2),state:h.mode,mp:Math.round(h.mp),hp:Math.round(h.hp),bullets:c.shots.filter(s=>!s.enemy).map(s=>+s.a.toFixed(2)),cleared:room.cleared}
  })
  log.push({stage,...stat});console.log(stage,JSON.stringify(stat))
 }
 await snap('small-camp')
 await p.tap('#gems');await snap('small-gems')
 await p.tap('[data-cmd="socket:1"]');await snap('small-supports')
 if(process.env.PROBE){
  await touch('touchStart',{id:3,x:230,y:252})
  for(let y=237;y>=132;y-=15)await touch('touchMove',{id:3,x:230,y})
  await touch('touchEnd')
  await p.waitForTimeout(260)
  await snap('scrolled')
 }
 await p.tap('[data-cmd="gear"]');await snap('small-inventory')
 await p.tap('[data-cmd="close"]')
 await campaign(p);await p.waitForTimeout(1050)
 const coord=async(s,id)=>{let r=await p.locator(s).first().boundingBox();return {id,x:r.x+r.width/2,y:r.y+r.height/2}}
 const stick=await coord('#stick',1),fire=await coord('.skill',2)
 await sample('start')
 await touch('touchStart',fire)
 await p.waitForTimeout(Number(process.env.DRAG_MS||25))
 await sample('pre-drag')
 await touch('touchMove',{...fire,x:fire.x-45})
 if(process.env.PROBE)await touch('touchEnd')
 await p.waitForTimeout(85)
 await sample('drag left')
 await snap('small-drag')
 await p.waitForTimeout(440)
 await sample(process.env.PROBE?'released':'hold left')
 if(!process.env.PROBE)await touch('touchEnd')
 await touch('touchStart',stick,fire)
 await touch('touchMove',{...stick,x:stick.x+32,y:stick.y+24},fire)
 await p.waitForTimeout(1190);await sample('run southeast');await snap('small-move')
 await touch('touchEnd')
 await p.tap('#dash')
 await p.waitForTimeout(350);await sample('dash')
 await p.tap('#pause');await snap('small-pause')
 await p.setViewportSize({width:844,height:390})
 await p.locator('#options button').first().tap()
 await p.waitForSelector("#stick")
 if(process.env.PROBE){
  // Separate rendering fixture after the real touch sequence, unrelated to the clear run.
  for(const y of [103,220]){
   await p.evaluate(y=>{
    const {hero,enemies}=game.combat
    Object.assign(hero,{x:360,y:308})
    enemies.length=1
    Object.assign(enemies[0],{x:180,y})
   },y)
   await p.waitForTimeout(110)
   const pixels=await p.evaluate(()=>{
    const canvas=document.querySelector("canvas:not(#map)")
    const data=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data
    let n=0
    for(let i=0;i<data.length;i+=4)if(data[i]===255&&data[i+1]===113&&data[i+2]===94)n++
    return n
   })
   console.log('marker pixels',y,pixels)
   await snap(y===103?'offscreen':'onscreen')
   if((pixels>5)!==(y===103))throw new Error("marker mismatch")
  }
  writeFileSync(folder+'events.json',JSON.stringify(log,null,2))
 }else{
 for(let i=0;i<30;i++){
  const {health,mp,e,cleared,w}=await p.evaluate(()=>({health:game.combat.hero.hp,mp:game.combat.hero.mp,e:game.combat.enemies.length,cleared:game.room.cleared,w:game.wave}))
  if(health<=0||cleared)break
  if(!e){await p.waitForTimeout(500);continue}
  const s=await coord('#stick',1),f=await coord(mp>15?(i%3===1?'.skill:nth-child(4)':'.skill'):'#sword',2)
  await touch('touchStart',s,f)
  const angle=Math.PI+i*.85
  await touch('touchMove',{...s,x:s.x+25*Math.cos(angle),y:s.y+25*Math.sin(angle)},f)
  await p.waitForTimeout(760)
  if([0,3,7,10].includes(i)||e<=2)await snap('fight'+i)
  await touch('touchEnd')
  await sample('wave '+w+' step '+i)
  if(i%4===1)await p.tap('#dash')
 }
 await sample('end');await snap('finish')
 writeFileSync(folder+'events.json',JSON.stringify(log,null,2))
 }
}finally{await b.close()}
