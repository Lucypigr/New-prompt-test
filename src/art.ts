// Row-major indices are shared by DOM and Canvas. No per-item texture loads.
export const sheet = './armory-v3.webp'
export const cells = 6
export const position = (n: number) => (n % cells) * 20 + '% ' + Math.floor(n / cells) * 20 + '%'
export const img = (n: number) =>
  '<ins aria-hidden="true" class="art" data-art="' + n + '" style="background-position:' + position(n) + '"></ins>'
