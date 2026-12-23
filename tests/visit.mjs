// Use a real touch on mobile so the virtual mouse doesn't override auto-aim.
async function portal(p) {
  const r = await p.locator('#view').boundingBox()
  const x = r.x + r.width / 2,
    y = r.y + r.height * 0.35
  if (await p.evaluate(() => navigator.maxTouchPoints > 0)) await p.touchscreen.tap(x, y)
  else await p.mouse.click(x, y)
}
export async function campaign(p) {
  await portal(p)
  await p.click('#enter')
}
export async function rifts(p) {
  await portal(p)
  await p.click('#riftGate')
}
export async function salon(p) {
  await p.click('#bag')
  await p.click('#silkGate')
}
