// The original's three square-wave blips.
const BLIPS = { wall: [226, 0.016], paddle: [459, 0.09], score: [490, 0.26], win: [490, 0.6] }

let audio = null
let on = true

/** Browsers only allow sound after a tap or key press, so call this from one. */
export function unlockSound() {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return
  audio ??= new Audio()
  audio.resume().catch(() => {})
}

export function toggleSound() {
  on = !on
  return on
}

export function blip(name) {
  if (!on || audio?.state !== 'running') return
  const [frequency, length] = BLIPS[name]
  const now = audio.currentTime
  const tone = audio.createOscillator()
  const volume = audio.createGain()
  tone.type = 'square'
  tone.frequency.value = frequency
  volume.gain.setValueAtTime(0.08, now)
  volume.gain.setValueAtTime(0.08, now + length)
  volume.gain.linearRampToValueAtTime(0, now + length + 0.01)
  tone.connect(volume).connect(audio.destination)
  tone.start(now)
  tone.stop(now + length + 0.02)
}
