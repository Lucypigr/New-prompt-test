// Row-major indices are shared by DOM and Canvas. No per-item texture loads.
export const sheet = './relics-v7.png'
export const cells = 16
export { effectArt as effect } from './codex'
export const packed = (n: number) => (n === 20 || n === 21 ? n + 34 : n >= 192 && n < 202 ? n + 16 : n)
export const position = (n: number) =>
  (n % cells) * (100 / (cells - 1)) + '% ' + Math.floor(n / cells) * (100 / (cells - 1)) + '%'
export const img = (n: number) =>
  '<ins aria-hidden="true" class="art" data-art="' + n + '" style="background-position:' + position(n) + '"></ins>'
