// Keyboard and touch, turned into one { direction, target } per player.
import { LENGTH } from './game.js'
import { toCourt } from './view.js'

// Physical key positions, so WASD stays in place on any keyboard layout. Up and
// down steer in landscape, left and right in portrait; both pairs always work.
const KEYS = {
  KeyW: [0, -1], KeyA: [0, -1], KeyS: [0, 1], KeyD: [0, 1],
  ArrowUp: [1, -1], ArrowLeft: [1, -1], ArrowDown: [1, 1], ArrowRight: [1, 1],
}

const held = new Set()
const touches = new Map() // pointerId -> { player, target }
const canvas = document.querySelector('#screen')

export function readInputs() {
  const inputs = [
    { direction: 0, target: null },
    { direction: 0, target: null },
  ]
  for (const code of held) {
    const [player, direction] = KEYS[code]
    inputs[player].direction += direction
  }
  for (const input of inputs) input.direction = Math.sign(input.direction)
  for (const { player, target } of touches.values()) inputs[player].target = target
  return inputs
}

function release() {
  held.clear()
  touches.clear()
}

addEventListener('keydown', (e) => {
  if (!(e.code in KEYS) || e.ctrlKey || e.metaKey || e.altKey) return
  e.preventDefault()
  held.add(e.code)
})
addEventListener('keyup', (e) => held.delete(e.code))
addEventListener('blur', release)

// A finger belongs to the half it lands in until it lifts, even if it strays.
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') return
  const [u, v] = toCourt(e.clientX, e.clientY)
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId, { player: u < LENGTH / 2 ? 0 : 1, target: v })
})
canvas.addEventListener('pointermove', (e) => {
  const touch = touches.get(e.pointerId)
  if (touch) touch.target = toCourt(e.clientX, e.clientY)[1]
})
for (const type of ['pointerup', 'pointercancel']) {
  canvas.addEventListener(type, (e) => touches.delete(e.pointerId))
}
