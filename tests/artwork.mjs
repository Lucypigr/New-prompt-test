// Check the actual CSS URLs. The same atlas can load for Canvas while CSS returns 404.
export async function verifyArtwork(page, selector) {
  await page.locator('#vault ' + selector).first().waitFor()
  await page.evaluate(async (selector) => {
    for (const [target, file] of [
      ['#vault ' + selector, 'armory-v3.webp'],
      ['#vault article', 'chapel.png'],
    ]) {
      const el = document.querySelector(target)
      const background = getComputedStyle(el).backgroundImage
      const url = background.match(/url\(["']?([^"')]+)/)?.[1]
      if (url !== new URL(file, document.baseURI).href) throw Error(target + ' wrong background: ' + background)
      const image = new Image()
      image.src = url
      await image.decode()
      if (!image.naturalWidth || !el.offsetWidth || !el.offsetHeight) throw Error('Invisible ' + target)
    }
  }, selector)
}
