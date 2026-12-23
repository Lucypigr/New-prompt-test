// One shared graph, with no autoplay until the first gesture. Timings in seconds.
let context: AudioContext | undefined
let master: GainNode
let hall: GainNode
let noise: AudioBuffer
let quiet = false
let next = 0,
  step = 0
const samples: Record<string, AudioBuffer> = {}
const recent = new Map<string, number>()
const random = () => 0.93 + Math.random() * 0.14

export function unlock() {
  if (quiet || document.hidden || !window.AudioContext) return
  if (!context) {
    try {
      context = new AudioContext()
    } catch {
      return
    }
    const a = context
    master = a.createGain()
    master.gain.value = 0.72
    const compressor = a.createDynamicsCompressor()
    compressor.threshold.value = -13
    compressor.knee.value = 10
    compressor.ratio.value = 6
    master.connect(compressor).connect(a.destination)
    // Diffuse reflections keep the dry impact transient clear.
    hall = a.createGain()
    hall.gain.value = 0.28
    const echo = a.createDelay()
    echo.delayTime.value = 0.299
    const low = a.createBiquadFilter()
    low.frequency.value = 1800
    const feedback = a.createGain()
    feedback.gain.value = 0.39
    hall.connect(echo).connect(low).connect(master)
    low.connect(feedback).connect(echo)
    noise = a.createBuffer(1, Math.floor(a.sampleRate * 2), a.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    for (const key of ['break', 'coin', 'weapon_change', 'enemy_hurt', 'land']) {
      fetch(new URL('sfx/' + key + '.wav', document.baseURI))
        .then((r) => r.arrayBuffer())
        .then((b) => a.decodeAudioData(b))
        .then((decoded) => {
          samples[key] = decoded
        })
        .catch(() => console.warn('Sample unavailable:', key))
    }
    next = a.currentTime + 0.075
    window.setInterval(schedule, 125)
    document.addEventListener('visibilitychange', sync)
  }
  if (context.state !== 'running') void context.resume().catch(() => {})
  schedule()
}

function sync() {
  if (!context) return
  if (quiet || document.hidden) void context.suspend().catch(() => {})
  else unlock()
}
export function mute(muted: boolean) {
  quiet = muted
  sync()
}

function voice(
  type: OscillatorType | 'air',
  start: number,
  end: number,
  duration: number,
  volume: number,
  delay = 0,
  rise = 0.006,
  reflect = false,
) {
  const a = context!,
    t = a.currentTime + delay
  const gain = a.createGain()
  gain.connect(master)
  if (reflect) gain.connect(hall)
  gain.gain.setValueAtTime(0.00001, t)
  gain.gain.linearRampToValueAtTime(volume, t + rise)
  gain.gain.exponentialRampToValueAtTime(0.00001, t + duration)
  const src = type === 'air' ? a.createBufferSource() : a.createOscillator()
  let pitch: AudioParam
  if ('buffer' in src) {
    src.buffer = noise
    src.loop = true
    const filter = a.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 0.8
    pitch = filter.frequency
    src.connect(filter).connect(gain)
  } else {
    src.type = type as OscillatorType
    pitch = src.frequency
    src.connect(gain)
  }
  pitch.setValueAtTime(start, t)
  pitch.exponentialRampToValueAtTime(end, t + duration * 0.78)
  src.start(t)
  src.stop(t + duration)
}

function sample(name: string, level: number, rate: number) {
  const a = context!,
    buf = samples[name]
  if (!buf) return
  const v = a.createGain()
  v.gain.value = level
  const source = a.createBufferSource()
  source.buffer = buf
  source.playbackRate.value = rate * random()
  source.connect(v).connect(master)
  source.start()
}

function bell(freq: number, level: number, delay = 0, tail = 1.2) {
  voice('sine', freq * 1.002, freq, tail, level, delay, 0.008, true)
  voice('sine', freq * 2.006, freq * 2, tail * 0.6, level * 0.38, delay, 0.005, true)
  voice('sine', freq * 3.73, freq * 3.68, tail * 0.28, level * 0.17, delay, 0.002, true)
}

// Original "Undertow": eight slow measures, 6/8. Bass, choir and broken bell motif.
const score = [
  [0, 7, 15, 31, 0, 26, 27, 0, 19],
  [-4, 3, 12, 24, 0, 0, 19, 0, 0],
  [-2, 5, 14, 26, 0, 29, 31, 26, 0],
  [-5, 2, 10, 22, 0, 0, 0, 0, 0],
  [0, 7, 15, 31, 0, 34, 38, 0, 34],
  [-4, 3, 12, 36, 31, 0, 27, 0, 0],
  [1, 8, 13, 32, 0, 25, 20, 0, 25],
  [0, 7, 14, 26, 0, 24, 0, 0, 0],
]
const hz = (n: number) => 73.4162 * 2 ** (n / 12)
function schedule() {
  if (!context || quiet || document.hidden || context.state !== 'running') return
  const now = context.currentTime
  if (next < now) next = now + 0.02
  while (next < now + 0.32) {
    const measure = score[Math.floor(step / 6) % score.length],
      beat = step % 6,
      delay = next - now
    if (beat === 0) {
      for (let i = 0; i < 3; i++) {
        const f = hz(measure[i])
        voice('triangle', f, f * 0.997, 6.6, i ? 0.035 : 0.09, delay, 0.74, true)
        voice('sine', f * 2.005, f * 2.011, 6, 0.037, delay, 1.1, true)
      }
      voice('air', 550, 125, 6, 0.048, delay, 1.4, true)
    }
    const tone = measure[3 + beat]
    if (tone) bell(hz(tone), 0.042, delay, 3.4)
    if (beat === 0 || beat === 3) voice('sine', 88, 46, 0.92, beat ? 0.046 : 0.087, delay, 0.018, true)
    next += 0.47
    step++
  }
}

export function sound(id: string) {
  const a = context
  if (!a || quiet || document.hidden || a.state !== 'running') return
  const now = a.currentTime
  if (now - (recent.get(id) ?? -5) < (id === 'warning' ? 0.28 : id === 'loot' ? 0.18 : 0.065)) return
  recent.set(id, now)
  const r = random()
  if (id.startsWith('rune')) {
    const k = Number(id.slice(4)),
      f = 130 + ((k * 157) % 620)
    voice('air', f * 3, 110, 0.13, 0.16)
    voice(k % 2 ? 'triangle' : 'sine', f * 0.48, f, 0.24, 0.21)
    bell(f * 1.5, 0.055, 0.05, 0.23)
    return
  }
  switch (id) {
    case 'axe':
      voice('air', 704, 220, 0.15, 0.14)
      voice('triangle', 176, 44, 0.39 * 0.62, 0.12)
      bell(352 * r, 0.038, 0.15, 0.16)
      break
    case 'hammer':
      voice('air', 336, 220, 0.19, 0.14)
      voice('triangle', 84, 21, 0.48 * 0.62, 0.12)
      bell(168 * r, 0.038, 0.19, 0.16)
      break
    case 'spear':
      voice('air', 3720, 220, 0.11, 0.14)
      voice('triangle', 930, 232, 0.31 * 0.62, 0.12)
      bell(1860 * r, 0.038, 0.11, 0.16)
      break
    case 'bow':
      voice('air', 4960, 220, 0.16, 0.14)
      voice('triangle', 1240, 310, 0.43 * 0.62, 0.12)
      bell(2480 * r, 0.038, 0.16, 0.16)
      break
    case 'wand':
      voice('air', 2920, 220, 0.12, 0.14)
      voice('triangle', 730, 182, 0.33 * 0.62, 0.12)
      bell(1460 * r, 0.038, 0.12, 0.16)
      break
    case 'greatsword':
      voice('air', 484, 220, 0.18, 0.14)
      voice('triangle', 121, 30, 0.46 * 0.62, 0.12)
      bell(242 * r, 0.038, 0.18, 0.16)
      break
    case 'scythe':
      voice('air', 2040, 220, 0.13, 0.14)
      voice('triangle', 510, 127, 0.35 * 0.62, 0.12)
      bell(1020 * r, 0.038, 0.13, 0.16)
      break
    case 'crossbow':
      voice('air', 7480, 220, 0.16, 0.14)
      voice('triangle', 1870, 467, 0.48 * 0.62, 0.12)
      bell(3740 * r, 0.038, 0.16, 0.16)
      break
    case 'halberd':
      voice('air', 1360, 220, 0.16, 0.14)
      voice('triangle', 340, 85, 0.42 * 0.62, 0.12)
      bell(680 * r, 0.038, 0.16, 0.16)
      break
    case 'sting':
      voice('air', 5600, 900, 0.105, 0.17)
      bell(2070 * r, 0.041, 0.04, 0.1)
      break
    case 'charge':
      voice('sine', 260, 850, 0.16, 0.14)
      break
    case 'lance':
      voice('triangle', 1180, 280, 0.27, 0.18)
      bell(1510 * r, 0.055, 0.01, 0.37)
      break
    case 'punch':
      voice('air', 1050, 120, 0.13, 0.22)
      voice('sine', 125, 44, 0.11, 0.24, 0.055)
      break
    case 'cleave':
      voice('air', 3100, 92, 0.37, 0.38, 0, 0.09)
      voice('triangle', 164, 42, 0.27, 0.32, 0.12)
      bell(813 * r, 0.072, 0.13, 0.34)
      break
    case 'spark':
      voice('air', 5600, 910, 0.13, 0.18, 0, 0.01)
      bell(2217 * r, 0.032, 0.02, 0.12)
      break
    case 'slash':
    case 'dash':
    case 'spin':
      voice('air', id === 'dash' ? 1300 : 4300, 160, 0.31, 0.34 * r, 0, 0.052)
      if (id === 'spin') voice('air', 600, 4900, 0.36, 0.23, 0.11, 0.094)
      if (id === 'slash') bell(1480 * r, 0.038, 0.04, 0.22)
      break
    case 'fire':
      voice('air', 470, 2700, 0.46, 0.45, 0, 0.044)
      voice('triangle', 222 * r, 49, 0.38, 0.21)
      break
    case 'ice':
      sample('break', 0.19, 1.32)
      for (let i = 0; i < 5; i++) bell((830 + i * 201) * r, 0.046, 0.03 * i, 0.81)
      break
    case 'bolt':
      for (let i = 0; i < 3; i++) voice('air', 7200, 120, 0.26, 0.49, i * 0.042)
      voice('sawtooth', 390, 37, 0.19, 0.08)
      break
    case 'venom':
      for (let i = 0; i < 4; i++) voice('sine', (160 + 70 * i) * r, 1100, 0.14, 0.115, i * 0.04)
      voice('air', 3500, 890, 0.44, 0.16)
      break
    case 'shake':
      sample('break', 0.38, 0.62)
      voice('air', 780, 75, 0.91, 0.69)
      voice('sine', 152, 37, 0.86, 0.34)
      break
    case 'ghost':
    case 'portal':
      for (const f of [196, 294, 392, 466]) voice('sine', f * 0.45, f * 1.3, 1.8, 0.079, 0, 0.33, true)
      voice('air', 250, 3200, 1.32, 0.17, 0, 0.39, true)
      break
    case 'beam':
      voice('triangle', 880, 190, 0.35, 0.095)
      voice('sine', 1180, 300, 0.34, 0.052)
      voice('air', 3900, 1000, 0.18, 0.18)
      break
    case 'hit':
    case 'crit':
    case 'hurt':
      sample('land', 0.78, 0.82)
      voice('sine', 171 * r, 44, 0.28, 0.32)
      voice('air', 3300 * r, 340, 0.21, 0.29)
      if (id === 'crit') {
        sample('break', 0.26, 1.3)
        bell(1300 * r, 0.095)
      }
      if (id === 'hurt') voice('triangle', 232, 50, 0.44, 0.23)
      break
    case 'death':
    case 'roar':
      sample('enemy_hurt', 0.18, id === 'roar' ? 0.28 : 0.56)
      voice('air', 890, 99, 0.74, 0.33)
      if (id === 'roar') {
        voice('sawtooth', 84, 32, 1.85, 0.14, 0, 0.21, true)
        voice('triangle', 103, 41, 1.89, 0.17, 0, 0.23, true)
      }
      break
    case 'warning':
      voice('triangle', 246, 493, 0.48, 0.075, 0, 0.045, true)
      break
    case 'loot':
      sample('coin', 0.28, 0.76)
      bell(987, 0.063, 0.07)
      break
    case 'chest':
      sample('weapon_change', 0.28, 0.72)
      bell(440, 0.09, 0.21)
      bell(659, 0.078, 0.32)
      break
    case 'level':
      ;[294, 440, 554, 659, 880].forEach((f, i) => bell(f, 0.1, i * 0.085, 1.75))
      break
    case 'click':
      voice('sine', 650, 369, 0.1, 0.1)
      voice('air', 3500, 1900, 0.06, 0.16)
      break
  }
}
