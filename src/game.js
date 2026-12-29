// The rules of the game, with no drawing or input.
//
// The court is measured along its length (u, player 1's end to player 2's end)
// and across its width (v). It is the same size on every screen, so the game
// plays the same in portrait and landscape; view.js decides which way it lies.
// One unit is one pixel of the 8-bit art. The paddles are bears and the ball is a
// rabbit; the sizes here are their hit boxes.

export const LENGTH = 240
export const WIDTH = 136
export const WIN_SCORE = 10
export const BALL = 11
export const PADDLE = { length: 28, thick: 17, inset: 3 }

const KEY_SPEED = 157
const TOUCH_SPEED = 900
const START_SPEED = 75
const MAX_SPEED = 185
const SPEED_UP = 1.06
const MAX_ANGLE = (52 * Math.PI) / 180
const SERVE_WAIT = 0.9
const TURN_TIME = 0.22 // seconds for the rabbit to flip round after a hit

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

export function createGame() {
  const game = {
    scores: [0, 0],
    rally: 0, // hits by either bear since the last point
    paddles: [WIDTH / 2, WIDTH / 2],
    ball: { u: 0, v: 0, du: 0, dv: 0, turn: 0 }, // turn: 1 at a hit, down to 0
    speed: START_SPEED,
    hold: 0, // seconds before the ball moves; paddles can move meanwhile
    winner: null,
  }
  serve(game, Math.random() < 0.5 ? 0 : 1)
  return game
}

function aim(game, direction, angle) {
  game.ball.du = Math.cos(angle) * game.speed * direction
  game.ball.dv = Math.sin(angle) * game.speed
}

function serve(game, toPlayer) {
  game.ball.u = LENGTH / 2
  game.ball.v = WIDTH / 2
  game.ball.turn = 0
  game.speed = START_SPEED
  game.hold = SERVE_WAIT
  const angle = (0.15 + Math.random() * 0.4) * (Math.random() < 0.5 ? -1 : 1)
  aim(game, toPlayer === 0 ? -1 : 1, angle)
}

function movePaddle(game, player, { direction, target }, dt) {
  const at = game.paddles[player]
  const next =
    target === null
      ? at + direction * KEY_SPEED * dt
      : at + clamp(target - at, -TOUCH_SPEED * dt, TOUCH_SPEED * dt)
  game.paddles[player] = clamp(
    next,
    PADDLE.length / 2,
    WIDTH - PADDLE.length / 2,
  )
}

/**
 * Advance the game by dt seconds. Each input is { direction: -1 | 0 | 1,
 * target: v position or null }. Returns what happened, for sound:
 * 'wall', 'paddle', 'score', 'win' or null.
 */
export function step(game, dt, inputs) {
  if (game.winner !== null) return null
  movePaddle(game, 0, inputs[0], dt)
  movePaddle(game, 1, inputs[1], dt)

  if (game.hold > 0) {
    game.hold -= dt
    return null
  }

  const { ball } = game
  let event = null
  ball.turn = Math.max(0, ball.turn - dt / TURN_TIME)
  ball.u += ball.du * dt
  ball.v += ball.dv * dt

  const edge = BALL / 2
  if (
    (ball.v < edge && ball.dv < 0) ||
    (ball.v > WIDTH - edge && ball.dv > 0)
  ) {
    ball.v = clamp(ball.v, edge, WIDTH - edge)
    ball.dv = -ball.dv
    event = 'wall'
  }

  // The rabbit is hit while it overlaps the bear, from its front to its back.
  // Bears are far deeper than one step of movement, so it cannot jump through.
  const player = ball.du < 0 ? 0 : 1
  const depth = player === 0 ? ball.u : LENGTH - ball.u
  const touching =
    depth > PADDLE.inset && depth < PADDLE.inset + PADDLE.thick + edge
  const reach = (PADDLE.length + BALL) / 2 - 1
  const offset = (ball.v - game.paddles[player]) / reach
  if (touching && Math.abs(offset) <= 1) {
    ball.turn = 1
    game.rally += 1
    game.speed = Math.min(MAX_SPEED, game.speed * SPEED_UP)
    // The further from the bear's middle, the sharper the return.
    aim(game, player === 0 ? 1 : -1, offset * MAX_ANGLE)
    return 'paddle'
  }

  if (ball.u < -edge || ball.u > LENGTH + edge) {
    const scorer = ball.u < 0 ? 1 : 0
    game.scores[scorer] += 1
    game.rally = 0
    if (game.scores[scorer] >= WIN_SCORE) {
      game.winner = scorer
      return 'win'
    }
    serve(game, 1 - scorer)
    return 'score'
  }
  return event
}
