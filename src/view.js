// Fits the court to the screen and draws it. In landscape the players are at
// the left and right; in portrait player 1 is at the bottom and player 2 at the
// top, so two people can sit at either end of a phone.
//
// Everything is drawn on a small canvas, one canvas pixel per court unit, and
// the browser enlarges it without smoothing. That is what makes it look 8-bit.
import { LENGTH, PADDLE, WIDTH } from './game.js'
import { t } from './i18n.js'
import { pixels } from './pixels.js'
import { sprites } from './sprites.js'

const canvas = document.querySelector('#screen')
const safe = document.querySelector('#safe')
const ctx = canvas.getContext('2d')
const coarse = matchMedia('(pointer: coarse)')

// left and top are the court's corner, in canvas pixels.
export const view = { portrait: false, touch: coarse.matches, scale: 1, left: 0, top: 0 }

// One entry per beat of the winner's dance: a cheer between kicks to each side,
// then a spin. `left` mirrors the pose.
const DANCE = [
  { pose: 'cheer' },
  { pose: 'kick' },
  { pose: 'cheer' },
  { pose: 'kick', left: true },
  { pose: 'cheer' },
  { pose: 'standing' },
  { pose: 'cheer' },
  { pose: 'standing', left: true },
]
const BEAT = 0.22 // seconds

// The loser's tears: how many are in the air from each eye, and for how long.
const TEARS = 20
const TEAR_FLIGHT = 1 // seconds

export const stillness = matchMedia('(prefers-reduced-motion: reduce)')

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

let endStart = null // when the game was won, in seconds
let scenery = null
const bears = [
  { last: null, facing: 1 },
  { last: null, facing: -1 },
]

export function layout() {
  const box = safe.getBoundingClientRect()
  view.touch = coarse.matches
  view.portrait = box.height > box.width
  const across = view.portrait ? WIDTH : LENGTH
  const down = view.portrait ? LENGTH : WIDTH

  // Whole device pixels per canvas pixel, so every pixel comes out the same size.
  const ratio = window.devicePixelRatio || 1
  const fit = Math.min(box.width / across, box.height / down) * ratio
  view.scale = Math.max(1, Math.floor(fit)) / ratio
  view.left = Math.round((box.left + box.width / 2) / view.scale - across / 2)
  view.top = Math.round((box.top + box.height / 2) / view.scale - down / 2)

  canvas.width = Math.ceil(window.innerWidth / view.scale)
  canvas.height = Math.ceil(window.innerHeight / view.scale)
  canvas.style.width = `${canvas.width * view.scale}px`
  canvas.style.height = `${canvas.height * view.scale}px`
  ctx.imageSmoothingEnabled = false
  scenery = drawScenery()
}

/** Court position to canvas pixel. */
function toPixel(u, v) {
  const { portrait, left, top } = view
  return portrait ? [left + v, top + LENGTH - u] : [left + u, top + v]
}

/** Court position to screen position. */
export function toScreen(u, v) {
  return toPixel(u, v).map((n) => n * view.scale)
}

/** Screen position to court position. */
export function toCourt(x, y) {
  const px = x / view.scale - view.left
  const py = y / view.scale - view.top
  return view.portrait ? [LENGTH - py, px] : [px, py]
}

/** The same scatter every time, so the meadow does not change on a resize. */
function scatter(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

function drawScenery() {
  const image = document.createElement('canvas')
  image.width = canvas.width
  image.height = canvas.height
  const g = image.getContext('2d')
  const { portrait, left, top } = view
  const w = portrait ? WIDTH : LENGTH
  const h = portrait ? LENGTH : WIDTH
  const dot = (color, x, y, dx = 1, dy = 1) => {
    g.fillStyle = color
    g.fillRect(x, y, dx, dy)
  }
  const random = scatter(1982)

  // Forest floor, then pines in staggered rows, nearer ones in front.
  dot('#0d2c19', 0, 0, image.width, image.height)
  for (let i = (image.width * image.height) / 60; i > 0; i--) {
    dot('#174a2a', Math.floor(random() * image.width), Math.floor(random() * image.height), 2, 1)
  }
  const { pine } = sprites
  const firstRow = (top % 14) - 14
  for (let y = firstRow, row = 0; y < image.height; y += 14, row++) {
    const shift = row % 2 ? -8 : 0
    for (let x = (left % 16) - 16 + shift; x < image.width; x += 16) {
      g.drawImage(pine, x, y)
    }
  }

  // Meadow
  dot('#0a2a18', left - 1, top - 1, w + 2, h + 2)
  dot('#6fbf45', left, top, w, h)
  for (let i = 0; i < 26; i++) {
    const [x, y] = [Math.floor(random() * (w - 24)), Math.floor(random() * (h - 8))]
    dot('#7ccb50', left + x + 3, top + y, 16, 7)
    dot('#7ccb50', left + x, top + y + 2, 22, 3)
  }
  for (let i = 0; i < 150; i++) {
    const x = left + 5 + Math.floor(random() * (w - 10))
    const y = top + 5 + Math.floor(random() * (h - 10))
    dot('#4c9a34', x, y, 1, 2)
    dot('#4c9a34', x + 1, y + 1, 1, 2)
    dot('#4c9a34', x + 2, y, 1, 2)
  }

  // Low hedges along the two sides the rabbit bounces off.
  const hedge = portrait ? h : w
  for (let i = 0; i < hedge; i += 6) {
    const long = Math.min(6, hedge - i)
    for (const far of [false, true]) {
      const across = far ? (portrait ? w : h) - 3 : 0
      if (portrait) {
        dot('#1a6636', left + across, top + i, 3, long)
        dot('#2f9148', left + across + (far ? 1 : 0), top + i + 1, 2, long - 2)
      } else {
        dot('#1a6636', left + i, top + across, long, 3)
        dot('#2f9148', left + i + 1, top + across + (far ? 1 : 0), long - 2, 2)
      }
    }
  }

  // The net is a row of flowers, with a gap at one end for the pause button and
  // another for the rally sign.
  const flowers = Math.floor((WIDTH - 36) / 10)
  for (let i = 0; i <= flowers; i++) {
    const v = portrait ? 8 + i * 10 : WIDTH - 8 - i * 10
    if (Math.abs(v - rallyV()) < 15) continue
    const [x, y] = toPixel(LENGTH / 2, v)
    dot('#3b7f2b', x - 3, y + 2, 7, 2)
    g.drawImage(sprites.flowers[i % 2], x - 2, y - 2)
  }
  return image
}

/**
 * Draw a sprite centred on (u, v). `turned` rotates it to face the player at the
 * top; `width` below 1 narrows it, for a turn about its vertical axis.
 */
function put(image, u, v, { left = false, turned = false, width = 1 } = {}) {
  const [x, y] = toPixel(u, v)
  const w = Math.max(1, Math.round(image.width * width))
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  if (turned) ctx.scale(-1, -1)
  if (left) ctx.scale(-1, 1)
  ctx.drawImage(image, -Math.floor(w / 2), -Math.floor(image.height / 2), w, image.height)
  ctx.restore()
}

function lettering(text, top, cell) {
  const { width, cells } = pixels(text)
  const left = -Math.floor((width * cell) / 2)
  for (const [x, y] of cells) ctx.fillRect(left + x * cell, top + y * cell, cell, cell)
}

/** Where the rally sign sits across the court: between the scores, and in
 * landscape low enough to clear the pause button. */
const rallyV = () => (view.portrait ? WIDTH / 2 : 27)

/** A small sign counting the hits in this rally. */
function rallySign(rally) {
  const [x, y] = toPixel(LENGTH / 2, rallyV())
  const [w, h] = [24, 22]
  const top = -Math.floor(h / 2)
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = '#2a160c'
  ctx.fillRect(-w / 2, top, w, h)
  ctx.fillStyle = '#a9642f'
  ctx.fillRect(-w / 2 + 1, top + 1, w - 2, h - 2)
  ctx.fillStyle = '#2a160c'
  lettering(t('rallySign'), top + 2, 1)
  ctx.translate(1, 1)
  lettering(rally, top + 9, 2)
  ctx.translate(-1, -1)
  ctx.fillStyle = '#fff3c9'
  lettering(rally, top + 9, 2)
  ctx.restore()
}

/** A wooden score sign, centred on (u, v). */
function sign(score, u, v, { turned, lost, won }) {
  const [x, y] = toPixel(u, v)
  const cheer = won ? t('winnerSign') : ''
  const w = won ? Math.max(40, pixels(cheer).width * 2 + 8) : 32
  const h = won ? 37 : 23
  const top = -Math.floor(h / 2)
  ctx.save()
  ctx.translate(x, y)
  if (turned) ctx.rotate(Math.PI)
  ctx.fillStyle = '#2a160c'
  ctx.fillRect(-w / 2 + 4, top + h, 4, 5)
  ctx.fillRect(w / 2 - 8, top + h, 4, 5)
  ctx.fillRect(-w / 2, top, w, h)
  ctx.fillStyle = '#a9642f'
  ctx.fillRect(-w / 2 + 1, top + 1, w - 2, h - 2)
  ctx.fillStyle = '#7d4620'
  for (let line = top + 7; line < top + h - 2; line += 7) ctx.fillRect(-w / 2 + 1, line, w - 2, 1)
  // Digits stand off the wood with a dark shadow.
  for (const [color, offset] of [['#2a160c', 1], [lost ? '#d0a06f' : '#fff3c9', 0]]) {
    ctx.fillStyle = color
    ctx.save()
    ctx.translate(offset, offset)
    lettering(score, top + 4, 3)
    if (won) lettering(cheer, top + 23, 2)
    ctx.restore()
  }
  ctx.restore()
}

function drawBear(game, player) {
  const bear = bears[player]
  const v = game.paddles[player]
  const { portrait } = view
  const turned = portrait && view.touch && player === 1
  if (portrait) {
    // On all fours it faces the way it last walked.
    if (bear.last !== null && Math.abs(v - bear.last) > 0.2) bear.facing = v > bear.last ? 1 : -1
  } else {
    bear.facing = player === 0 ? 1 : -1
  }
  bear.last = v
  const frames = portrait ? sprites.walking : sprites.standing
  const middle = PADDLE.inset + PADDLE.thick / 2
  put(frames[Math.floor(v / 5) % 2], player === 0 ? middle : LENGTH - middle, v, {
    left: (bear.facing < 0) !== turned,
    turned,
  })
}

/**
 * Where a bear performs once the game is over, `time` seconds in. `at` takes
 * offsets as that bear sees them: to its side, and up from its middle.
 */
function stage(game, player, time, fromEnd) {
  const { portrait } = view
  const turned = portrait && view.touch && player === 1
  const u = player === 0 ? fromEnd : LENGTH - fromEnd
  // Shuffle to a spot with room to perform: clear of the score sign in portrait,
  // and away from the top edge in landscape.
  const from = game.paddles[player]
  const middle = WIDTH / 2
  let spot = clamp(from, 34, WIDTH - 18)
  if (portrait) {
    spot = from < middle ? clamp(from, 18, middle - 36) : clamp(from, middle + 36, WIDTH - 18)
  }
  const shuffled = stillness.matches ? Infinity : time * 60
  const v = from + clamp(spot - from, -shuffled, shuffled)

  const at = (side, up) => {
    if (!portrait) return [u + side, v - up]
    return turned ? [u - up, v - side] : [u + up, v + side]
  }
  return { at, turned }
}

/** The winning bear gets up on its hind legs and dances until the next game. */
function drawDance(game, player, time) {
  const { at, turned } = stage(game, player, time, view.portrait ? 17 : 14)
  const beat = Math.floor(time / BEAT)
  const { pose, left = false } = DANCE[beat % DANCE.length]
  const image = pose === 'standing' ? sprites.standing[0] : sprites[pose]
  const hop = Math.abs(Math.sin((time / BEAT) * Math.PI)) * 5
  const sway = Math.sin((time / BEAT / 4) * Math.PI) * 3

  put(image, ...at(sway, hop), { left, turned })
  if (stillness.matches) return
  for (const [side, delay] of [[-9, 0], [9, 0.5]]) {
    const rise = (time / 1.3 + delay) % 1
    put(sprites.note, ...at(side + Math.sin(rise * 9) * 2, 16 + rise * 14), { turned })
  }
}

/** The losing bear sits down and cries a fountain from each eye. */
function drawCrying(game, player, time) {
  const { at, turned } = stage(game, player, time, 20)
  // With reduced motion, hold one moment with the fountains in full flow.
  const flow = stillness.matches ? 4 : time

  // The puddle it sits in, spreading as it cries.
  const [x, y] = toPixel(...at(0, -13)).map(Math.round)
  const spread = Math.round(clamp((flow - TEAR_FLIGHT) / 2.5, 0, 1) * 18)
  if (spread > 2) {
    ctx.fillStyle = '#3a9ede'
    ctx.fillRect(x - spread, y - 1, spread * 2, 3)
    ctx.fillRect(x - spread + 2, y - 2, spread * 2 - 4, 5)
    ctx.fillStyle = '#5cc4ff'
    ctx.fillRect(x - spread + 2, y - 1, spread * 2 - 4, 3)
  }

  const sob = stillness.matches ? 0 : Math.floor(time / 0.16) % 2
  put(sprites.crying, ...at(0, -sob), { turned })

  for (let i = 0; i < TEARS; i++) {
    const cycles = flow / TEAR_FLIGHT - i / TEARS
    if (cycles < 0) continue // not cried yet
    const t = cycles % 1
    // Up and over from the eye to the ground, some falling shorter than others.
    const out = 4 + t * (11 + (i % 3) * 1.5)
    const up = 8 + t * 70 - t * t * 90
    for (const side of [-1, 1]) {
      put(sprites.tears[i % 2], ...at(side * out, up), { turned })
    }
  }
}

function drawRabbit({ ball, hold }) {
  // ball.turn runs from 1 to 0 after a hit. The rabbit narrows to a sliver while
  // still facing the old way, then widens facing the new one.
  const angle = (1 - ball.turn) * Math.PI
  const halfway = ball.turn <= 0.5
  const goingLeft = ball.du < 0
  const leaping = hold <= 0 && Math.floor(performance.now() / 150) % 2
  ctx.save()
  // Clip so the rabbit leaves through the end of the meadow.
  ctx.beginPath()
  ctx.rect(view.left, view.top, view.portrait ? WIDTH : LENGTH, view.portrait ? LENGTH : WIDTH)
  ctx.clip()
  put(sprites.rabbit[leaping ? 1 : 0], ball.u, ball.v, {
    left: halfway ? goingLeft : !goingLeft,
    width: Math.abs(Math.cos(angle)),
  })
  ctx.restore()
}

export function draw(game, showBall) {
  const { portrait } = view
  ctx.drawImage(scenery, 0, 0)

  // In portrait each score sits in its player's half and, on a touch screen,
  // faces that player.
  game.scores.forEach((score, player) => {
    const side = player === 0 ? -1 : 1
    const away = LENGTH / 2 + side * (portrait ? 74 : 30)
    sign(score, away, portrait ? WIDTH / 2 : 18, {
      turned: portrait && view.touch && player === 1,
      lost: game.winner !== null && game.winner !== player,
      won: portrait && game.winner === player,
    })
  })

  rallySign(game.rally)

  const now = performance.now() / 1000
  if (game.winner === null) endStart = null
  else endStart ??= now
  for (const player of [0, 1]) {
    if (game.winner === null) drawBear(game, player)
    else if (game.winner === player) drawDance(game, player, stillness.matches ? 0 : now - endStart)
    else drawCrying(game, player, now - endStart)
  }
  if (showBall) drawRabbit(game)
}
