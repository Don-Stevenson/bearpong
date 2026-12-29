// Fits the court to the screen and draws it. In landscape the players are at
// the left and right; in portrait player 1 is at the bottom and player 2 at the
// top, so two people can sit at either end of a phone.
import { BALL, LENGTH, PADDLE, WIDTH } from './game.js'
import { pixels } from './pixels.js'

const canvas = document.querySelector('#screen')
const safe = document.querySelector('#safe')
const ctx = canvas.getContext('2d')
const coarse = matchMedia('(pointer: coarse)')

export const view = { portrait: false, touch: coarse.matches, scale: 1, left: 0, top: 0 }

export function layout() {
  const ratio = window.devicePixelRatio || 1
  canvas.width = Math.round(canvas.clientWidth * ratio)
  canvas.height = Math.round(canvas.clientHeight * ratio)
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

  const box = safe.getBoundingClientRect()
  view.touch = coarse.matches
  view.portrait = box.height > box.width
  const across = view.portrait ? WIDTH : LENGTH
  const down = view.portrait ? LENGTH : WIDTH
  view.scale = Math.min(box.width / across, box.height / down)
  view.left = box.left + (box.width - across * view.scale) / 2
  view.top = box.top + (box.height - down * view.scale) / 2
}

/** Court position to screen position. */
export function toScreen(u, v) {
  const { portrait, scale, left, top } = view
  return portrait
    ? [left + v * scale, top + (LENGTH - u) * scale]
    : [left + u * scale, top + v * scale]
}

/** Screen position to court position. */
export function toCourt(x, y) {
  const { portrait, scale, left, top } = view
  return portrait
    ? [LENGTH - (y - top) / scale, (x - left) / scale]
    : [(x - left) / scale, (y - top) / scale]
}

/** A block centred on (u, v), `long` along the court and `wide` across it. */
function block(u, v, long, wide) {
  const [x, y] = toScreen(u, v)
  const w = (view.portrait ? wide : long) * view.scale
  const h = (view.portrait ? long : wide) * view.scale
  ctx.fillRect(x - w / 2, y - h / 2, w, h)
}

function lettering(text, u, v, size, flipped) {
  const { width, cells } = pixels(text)
  const [x, y] = toScreen(u, v)
  const cell = Math.max(1, Math.round((size * view.scale) / 5))
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  if (flipped) ctx.rotate(Math.PI)
  for (const [cx, cy] of cells) {
    ctx.fillRect((cx - width / 2) * cell, (cy - 2.5) * cell, cell, cell)
  }
  ctx.restore()
}

export function draw(game, showBall) {
  const { portrait } = view
  ctx.fillStyle = '#1c1c1c'
  ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight)
  ctx.fillStyle = '#000'
  block(LENGTH / 2, WIDTH / 2, LENGTH, WIDTH)

  // Net
  ctx.fillStyle = '#8a8a8a'
  const dashes = 15
  const gap = WIDTH / dashes
  for (let i = 0; i < dashes; i++) block(LENGTH / 2, (i + 0.5) * gap, 0.9, gap / 2)

  // In portrait each score sits in its player's half and, on a touch screen,
  // faces that player.
  game.scores.forEach((score, player) => {
    const side = player === 0 ? -1 : 1
    const flipped = portrait && view.touch && player === 1
    const lost = game.winner !== null && game.winner !== player
    ctx.fillStyle = lost ? '#6b6b6b' : portrait ? '#a8a8a8' : '#fff'
    if (portrait) {
      lettering(score, LENGTH / 2 + side * 46, WIDTH / 2, 15, flipped)
      if (game.winner === player) {
        lettering('WINS', LENGTH / 2 + side * 60, WIDTH / 2, 6, flipped)
      }
    } else {
      lettering(score, LENGTH / 2 + side * 20, 12, 13, false)
    }
  })

  ctx.fillStyle = '#fff'
  const middle = PADDLE.inset + PADDLE.thick / 2
  block(middle, game.paddles[0], PADDLE.thick, PADDLE.length)
  block(LENGTH - middle, game.paddles[1], PADDLE.thick, PADDLE.length)

  if (showBall) {
    // Clip so the ball leaves through the end of the court.
    ctx.save()
    ctx.beginPath()
    const [x1, y1] = toScreen(0, 0)
    const [x2, y2] = toScreen(LENGTH, WIDTH)
    ctx.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1))
    ctx.clip()
    block(game.ball.u, game.ball.v, BALL, BALL)
    ctx.restore()
  }
}
