import '@fontsource/press-start-2p/latin-400.css'
import './style.css'
import { createGame, step, LENGTH, WIDTH, WIN_SCORE } from './game.js'
import { switchLanguage, t, translatePage } from './i18n.js'
import { readInputs } from './input.js'
import { pixelSvg } from './pixels.js'
import { blip, toggleSound, unlockSound } from './sound.js'
import { sprites } from './sprites.js'
import { draw, layout, stillness, toScreen, view } from './view.js'

const $ = id => document.getElementById(id)
const STEP = 1 / 120
const RESUME_WAIT = 0.8
const LAUGH_BEAT = 160 // milliseconds

let game = createGame()
let phase = 'ready' // 'ready' | 'play' | 'paused' | 'over'
let soundOn = true

function controls() {
  if (view.touch) return t('controlsTouch')
  return t(view.portrait ? 'controlsPortrait' : 'controlsLandscape')
}

function showMenu() {
  const playing = phase === 'play'
  $('menu').hidden = playing
  $('pause').hidden = !playing
  if (playing) return

  const over = phase === 'over'
  const title = over
    ? t('winnerTitle', { player: game.winner + 1 })
    : phase === 'paused'
      ? t('pausedTitle')
      : t('gameTitle')
  const spoken = phase === 'ready' ? t('gameName') : title.toLowerCase()
  $('title').innerHTML = `${pixelSvg(title)}<span class="spoken">${spoken}</span>`
  $('title').className = phase
  $('info').textContent = over
    ? t('finalScore', { one: game.scores[0], two: game.scores[1] })
    : `${t('firstTo', { points: WIN_SCORE })}\n${controls()}`
  $('go').textContent = over
    ? t('playAgain')
    : phase === 'paused'
      ? t('resume')
      : t('start')
  $('sound').textContent = t(soundOn ? 'soundOn' : 'soundOff')
  $('subtitle').hidden = phase !== 'ready'
  $('restart').hidden = phase !== 'paused'
  $('help').hidden = phase !== 'ready'
}

/** The rabbit on top of the menu sits still, or laughs once somebody has won. */
function drawMenuRabbit(now) {
  const beat = stillness.matches ? 0 : Math.floor(now / LAUGH_BEAT)
  const image =
    phase === 'over'
      ? sprites.laugh[beat % sprites.laugh.length]
      : sprites.rabbit[0]
  const rabbit = $('rabbit')
  // Setting the size also clears the canvas.
  rabbit.width = image.width
  rabbit.height = image.height
  rabbit.style.width = `${image.width * view.scale}px`
  // In portrait a score sign is right above the menu, so laugh beside it.
  rabbit.style.left = phase === 'over' && view.portrait ? '17%' : '50%'
  rabbit.getContext('2d').drawImage(image, 0, 0)
}

function setPhase(next) {
  phase = next
  showMenu()
  if (phase !== 'play') $('go').focus({ preventScroll: true })
}

function newGame() {
  unlockSound()
  game = createGame()
  setPhase('play')
}

function go() {
  if (phase !== 'paused') return newGame()
  unlockSound()
  game.hold = Math.max(game.hold, RESUME_WAIT)
  setPhase('play')
}

function pause() {
  if (phase === 'play') setPhase('paused')
}

$('go').addEventListener('click', go)
$('restart').addEventListener('click', newGame)
$('pause').addEventListener('click', pause)
$('sound').addEventListener('click', () => {
  soundOn = toggleSound()
  showMenu()
})
$('language').addEventListener('click', () => {
  switchLanguage()
  showMenu()
})
$('help').addEventListener('click', () => $('how').showModal())
addEventListener('keydown', e => {
  if (e.repeat || $('how').open) return
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (phase === 'play') pause()
    else if (phase === 'paused') go()
  } else if (e.code === 'Space' || e.code === 'Enter') {
    // A focused button already answers to these keys.
    if (phase === 'play' || e.target.closest?.('button')) return
    e.preventDefault()
    go()
  }
})
addEventListener('blur', pause)
document.addEventListener('visibilitychange', () => document.hidden && pause())

function place() {
  layout()
  // Landscape keeps the menu below the scores.
  const [x, y] = toScreen(LENGTH / 2, view.portrait ? WIDTH / 2 : WIDTH * 0.64)
  $('menu').style.left = `${x}px`
  $('menu').style.top = `${y}px`
  const court = (view.portrait ? WIDTH : LENGTH) * view.scale
  $('menu').style.width = `${Math.min(460, court * 0.92)}px`
  // The pause button sits at one end of the net.
  const [px, py] = toScreen(LENGTH / 2, view.portrait ? WIDTH : 0)
  $('pause').style.left = `${view.portrait ? px - 26 : px}px`
  $('pause').style.top = `${view.portrait ? py : py + 26}px`
  showMenu()
}
translatePage()
new ResizeObserver(place).observe($('safe'))
place()

let last = performance.now()
let owed = 0
function frame(now) {
  owed = Math.min(owed + (now - last) / 1000, 0.1)
  last = now
  while (owed >= STEP) {
    owed -= STEP
    if (phase !== 'play') continue
    const event = step(game, STEP, readInputs())
    if (event) blip(event)
    if (event === 'score' || event === 'win') {
      $('live').textContent = t('liveScore', {
        one: game.scores[0],
        two: game.scores[1],
      })
    }
    if (event === 'win') setPhase('over')
  }
  draw(game, phase === 'play')
  if (phase !== 'play') drawMenuRabbit(now)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
