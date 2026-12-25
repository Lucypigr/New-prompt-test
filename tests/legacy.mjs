import { readFileSync } from 'node:fs'
// Genuine pre-change v2 save for tests needing a full bag of loose gems and three bindings.
export const prior = readFileSync(new URL('./bc4a556.json', import.meta.url), 'utf8').trim()
export async function priorHero(page) {
  await page.addInitScript((raw) => {
    if (!localStorage.getItem('abyssfall.gear.v2')) localStorage.setItem('abyssfall.gear.v2', raw)
  }, prior)
}
