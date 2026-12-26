import { writeFileSync } from 'node:fs'
export async function inspect(p, shot, out, tall) {
  const stem = (tall ? 'portrait' : 'wide') + '-' + process.env.SUMMIT
  await p.evaluate(async () => {
    await inspectRoom.launch(0)
  })
  const result = await p.evaluate(async (mode) => {
    const { generate, artId } = await import('/src/items.ts')
    const { gear: g, hero: h } = inspectRoom
    g.level = 35
    window.dress = (n) => {
      const slots = mode === 'proof' ? [0, 1, 2] : [0, 1, 2, 5, 6]
      const styles = [mode === 'proof' ? 0 : n % 3, 3, 4, 5, 6]
      const codes = ['vesper', 'orrery', 'quill', 'tiara', 'bastion', 'ouro', 'censer']
      g.equipped = Array(9).fill(null)
      for (const [j, slot] of slots.entries()) {
        const code = codes[styles[j]]
        g.equipped[slot] = generate(6, 2, slot, [], {
          level: 35,
          rarity: 2,
          ...(mode === 'old'
            ? { base: awaited[slot][j === 0 ? [0, 1, 6][n % 3] : 0].name }
            : n < 3
              ? { code }
              : { seal: 'apex-' + code }),
        })
      }
      g.refresh()
      h.hp = g.stats.hp
      h.mp = g.stats.mp
      h.a = 1
      inspectRoom.render()
      return g.equipped.filter(Boolean).map(artId)
    }
    const awaited = (await import('/src/items.ts')).bases
    return dress(0)
  }, process.env.SUMMIT)
  await p.waitForTimeout(500)
  await p.evaluate(() => inspectRoom.render())
  await shot(stem)
  if (process.env.SUMMIT === 'new') {
    for (let i = 1; i < 6; i++) {
      await p.evaluate((i) => dress(i), i)
      await shot(stem + i)
    }
    await p.evaluate(() => dress(0))
  }
  const cdp = await p.context().newCDPSession(p)
  const mem = async () => {
    await cdp.send('HeapProfiler.collectGarbage')
    return cdp.send('Runtime.getHeapUsage')
  }
  const before = await mem()
  const report = await p.evaluate(() => {
    const times = []
    for (let n = 0; n < 108; n++) {
      const t = performance.now()
      dress(n % 6)
      times.push(performance.now() - t)
    }
    return times
  })
  writeFileSync(out + '/' + stem + '.json', JSON.stringify({ result, before, report, after: await mem() }))
}
