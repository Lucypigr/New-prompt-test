// Check the actual CSS URLs. The same atlas can load for Canvas while CSS returns 404.
export async function verifyArtwork(page, selector) {
  await page
    .locator('#vault ' + selector)
    .first()
    .waitFor()
  await page.evaluate(async (selector) => {
    for (const [target, file] of [
      ['#vault ' + selector, 'relics-v7.png'],
      ['#vault article', 'chapel.png'],
    ]) {
      const el = document.querySelector(target)
      const background = getComputedStyle(el).backgroundImage
      const url = background.match(/url\(["']?([^"')]+)/)?.[1]
      if (url !== new URL(file, document.baseURI).href) throw Error(target + ' wrong background: ' + background)
      const image = new Image()
      image.src = url
      await image.decode()
      if (
        file.endsWith('v7.png') &&
        (image.naturalWidth !== 512 ||
          image.naturalHeight !== 512 ||
          getComputedStyle(el).imageRendering !== 'pixelated')
      )
        throw Error('Invalid pixel atlas or sampling')
      if (!image.naturalWidth || !el.offsetWidth || !el.offsetHeight) throw Error('Invisible ' + target)
    }
  }, selector)
}
