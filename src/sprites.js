// The 8-bit art, drawn as text: one character per pixel, '.' is see-through.
// Everyone faces right; view.js mirrors them when they need to face left.

const PALETTE = {
  K: '#2a160c', // outline
  B: '#8f5024', // bear fur
  D: '#64351a', // bear fur in shade
  L: '#cf9152', // bear belly and muzzle
  W: '#fffaf0', // rabbit fur, eye shine
  G: '#c9c3cf', // rabbit fur in shade
  P: '#f48aa5', // ears and nose
  Y: '#ffd23f',
  R: '#e4393c',
  T: '#3da457', // pine
  U: '#24773f', // pine in shade
  O: '#0a2a18', // pine outline
  M: '#6b3d1e', // trunk
  C: '#5cc4ff', // tears
}

// Standing on its hind legs, for landscape.
const STANDING = [
  '....KKK...........',
  '...KBBBKKKK.......',
  '...KBLBBBBBK......',
  '...KBBBBBBBBK.....',
  '....KBBBBWKBK.....',
  '....KBBBBKKBBKKK..',
  '....KBBBBBLLLLKK..',
  '....KBBBBLLLLLKK..',
  '....KBBBBLKKKKK...',
  '....KBBBBBLLLK....',
  '...KBBBBBBKKK.....',
  '..KBBBBBBBBK......',
  '..KBBBBBBBBBKKKK..',
  '.KBBBDBBBBBBBBBBK.',
  '.KBBBBDDBBBBBBBLK.',
  '.KBBBBBBDDDDDDKK..',
  '.KBBBBBBLLLLK.....',
  '.KBBBBBBLLLLK.....',
  'KKBBBBBBLLLLK.....',
  'KBBBBBBBLLLLK.....',
  'KKBBBBBBBLLLK.....',
  '.KBBBBBBBBLK......',
  '.KBBBBBBBBBK......',
  '.KBBBBDDBBBK......',
]
const STANDING_LEGS = [
  ['..KBBBKKBBBK......', '..KBBBK.KBBBKK....', '..KBBBBKKBBBBBK...', '..KKKKKKKKKKKKK...'],
  ['..KBBBBKBBBK......', '...KBBBKBBBK......', '...KBBBBKBBBKK....', '...KKKKKKKKKKK....'],
]

// On all fours, for portrait.
const WALKING = [
  '...................KKK......',
  '..................KBBBKKK...',
  '......KKKKKKKK....KBLBBBBK..',
  '...KKKBBBBBBBBKKKKBBBBBBBBK.',
  '..KBBBBBBBBBBBBBBBBBBBWKBBK.',
  '.KBBBBBBBBBBBBBBBBBBBBKKBBKK',
  'KKBBBBBBBBBBBBBBBBBBBBBLLLKK',
  'KBBBBBBBBBBBBBBBBBBBBBLLLLKK',
  'KKBBBBBBBBBBBBBBBBBBBBLKKKK.',
  '.KBBBBBBBBBBBBBBBBBBBBKK....',
  '.KBBBBBBBBBBBBBBBBBBBBK.....',
  '.KBBBBBDLLLLLLLDBBBBBK......',
  '.KBBBBDKLLLLLLLKDBBBBK......',
  '.KBBBBKKKKKKKKKKKBBBBK......',
]
const WALKING_LEGS = [
  ['.KBBBK.KBBK..KBBKKBBBK......', '.KBBBKKKBBK..KBBKKBBBBK.....', '.KKKKKKKKKK..KKKKKKKKKK.....'],
  ['..KBBBKBBK....KBBKBBBK......', '..KBBBBKBBK...KBBBKBBBK.....', '..KKKKKKKKK...KKKKKKKKK.....'],
]

// The winner's dance, seen from the front. Each pose is the left half of the bear;
// the right half is a mirror image of this or of the other pose.
const ARMS_UP = [
  '......KKK...',
  '.....KBBBKKK',
  '.KKK.KBLBBBB',
  'KLLBKKBBBBBB',
  'KLBBKKBBBBBB',
  'KBBBKKBBBKWB',
  'KBBBKKBBBKKB',
  '.KBBBKBBBBLL',
  '.KBBBKBBBLLK',
  '.KBBBBKBBLLL',
  '..KBBBBKBLKK',
  '..KBBBBBKKLL',
  '..KBBBBBBBKK',
  '...KBBBBBBBB',
  '....KBBBBBBB',
  '....KBBBBLLL',
  '....KBBBLLLL',
  '....KBBBLLLL',
  '....KBBBLLLL',
  '....KBBBLLLL',
  '....KBBBBLLL',
  '....KBBBBBBB',
  '....KBBBBBBB',
  '....KBBBBKKK',
  '....KBBBBK..',
  '...KBBBBBK..',
  '...KLLBBBK..',
  '...KKKKKKK..',
]
const LEG_OUT = [
  '......KKK...',
  '.....KBBBKKK',
  '.....KBLBBBB',
  '.....KBBBBBB',
  '.....KBBBBBB',
  '.....KBBBKWB',
  '.....KBBBKKB',
  '.....KBBBBLL',
  '.....KBBBLLK',
  '......KBBLLL',
  '.......KBLKK',
  '.....KKKKKLL',
  '...KKBBBBBKK',
  '..KBBBBBBBBB',
  '.KBBKBBBBBBB',
  'KBBKKBBBBLLL',
  'KLBBKBBBLLLL',
  'KLLKKBBBLLLL',
  '.KK.KBBBLLLL',
  '....KBBBLLLL',
  '....KBBBBLLL',
  '....KBBBBBBB',
  '...KBBBBBBBB',
  '..KBBBBBKKKK',
  '.KBBBBKK....',
  'KLBBKK......',
  'KLLK........',
  '.KKK........',
]

// The loser, sat down and wailing. Also a left half, mirrored for the right.
const CRYING = [
  '......KKK...',
  '.....KBBBKKK',
  '.....KBLBBBB',
  '.....KBBBBBB',
  '.....KBBBBKB',
  '.....KBBKKBB',
  '.....KBKKBBB',
  '.....KBBBBLL',
  '.....KBBBLLK',
  '.....KBBLLLL',
  '......KBLKKK',
  '......KBLKRR',
  '.......KLKRR',
  '.....KKKKLKK',
  '...KKBBBBKLL',
  '..KBBBBBBBKK',
  '..KBBKBBBBBB',
  '.KBBBKBBBLLL',
  '.KBBBKBBLLLL',
  '.KBBBKBBLLLL',
  '.KLLKBBBLLLL',
  'KKKKKKBBLLLL',
  'KBBBBBKBBLLL',
  'KBLLBBKBBBBB',
  'KBLLBBKBBBBB',
  'KBBBBBKKKKKK',
  '.KKKKK......',
]

const TEAR = ['.C.', 'CWC', 'CCC']
const DROPLET = ['WC', 'CC']

const NOTE = ['.KKKK', '.KYYK', '.KYKK', 'KKYK.', 'KYYK.', 'KYYK.', 'KKKK.']

const RABBIT_SIT = [
  '.......KKKK....',
  '......KWPKWK...',
  '......KWPKWK...',
  '......KWPKWK...',
  '.......KWWWWK..',
  '..KKKKKWWWKWWK.',
  '.KWWWWWWWWWWWPK',
  'KKWWWWWWWWWWWK.',
  'KWWWWWWWWWWKK..',
  'KKWWGWWWWWWK...',
  '.KWGWWWWWWK....',
  '.KWWWWKKWWWK...',
  '..KKKKK.KKKK...',
]
const RABBIT_LEAP = [
  '...............',
  '....KKK........',
  '...KWWWKKK.....',
  '....KWPPWWKK...',
  '.....KKKKWWWWK.',
  '..KKKKKWWWKWWWK',
  '.KWWWWWWWWWWWPK',
  'KKWWWWWWWWWWWK.',
  'KWWWWWWWWWWKK..',
  'KKWGWWWWWWWK...',
  'KWWWGWWWKWWWKK.',
  'KWWKKKKK.KKWWWK',
  'KKK........KKK.',
]

// Laughing at the loser, seen from the front, holding its belly. Left halves, like
// the dancing bear. The second is a row shorter, so the rabbit shakes.
const LAUGH_OPEN = [
  '...KKK...',
  '..KWWWK..',
  '..KWPWK..',
  '..KWPWK..',
  '..KWPWK..',
  '..KWPWKKK',
  '.KWWWWWWW',
  'KWWWWWWWW',
  'KWWKKWWWW',
  'KWKWWKWWW',
  'KWWWWWWWP',
  'KPPWKKKKK',
  'KPPWKRRRR',
  'KWWWKRRPP',
  '.KWWWKRPP',
  '..KKWWKKK',
  '.KWWWWWWW',
  'KWWKWWWWW',
  'KWWWKKKWW',
  '.KWWWWWKW',
  '..KKKKKWW',
  '.KKKWWWWW',
  'KWWWKWWWW',
  'KWWWWKKKK',
  '.KKKKK...',
]
const LAUGH_SHUT = [
  '.........',
  '.KKK.....',
  'KWWWK....',
  'KWPWWK...',
  '.KWPWK...',
  '..KWPWK..',
  '..KWPWKKK',
  '.KWWWWWWW',
  'KWWWWWWWW',
  'KWWKKWWWW',
  'KWKWWKWWW',
  'KWWWWWWWP',
  'KPPWWWWWW',
  'KPPWKKKKK',
  'KWWWKRRPP',
  '.KWWWKKKK',
  '.KWWWWWWW',
  'KWWKWWWWW',
  'KWWWKKKWW',
  '.KWWWWWKW',
  '..KKKKKWW',
  '.KKKWWWWW',
  'KWWWKWWWW',
  'KWWWWKKKK',
  '.KKKKK...',
]
const HA = [
  'KKKKKKKKK',
  'KYKYKYYYK',
  'KYKYKYKYK',
  'KYYYKYYYK',
  'KYKYKYKYK',
  'KYKYKYKYK',
  'KKKKKKKKK',
]

const DAISY = ['..W..', '.WWW.', 'WWYWW', '.WWW.', '..W..']
const POPPY = ['.RRR.', 'RRRRR', 'RRYRR', 'RRRRR', '.RRR.']

function pine() {
  const rows = []
  for (const half of [0, 1, 2, 3, 2, 3, 4, 5, 3, 4, 5, 6, 7]) {
    const side = '.'.repeat(7 - half)
    const row = half === 0 ? 'O' : `O${'T'.repeat(half)}${'U'.repeat(half - 1)}O`
    rows.push(side + row + side)
  }
  rows.push('OOOOOOOOOOOOOOO', '.....OMMMO.....', '.....OMMMO.....')
  return rows
}

function joinHalves(left, right) {
  return left.map((row, y) => row + [...right[y]].reverse().join(''))
}

/** The laughing rabbit with a "HA" beside its head, and equal space on both sides. */
function laughing(half, haOnLeft) {
  const gap = '.'.repeat(HA[0].length)
  return joinHalves(half, half).map((row, y) => {
    const ha = HA[y - (haOnLeft ? 1 : 4)] ?? gap
    return haOnLeft ? `${ha}.${row}.${gap}` : `${gap}.${row}.${ha}`
  })
}

function paint(rows) {
  const canvas = document.createElement('canvas')
  canvas.width = rows[0].length
  canvas.height = rows.length
  const ctx = canvas.getContext('2d')
  rows.forEach((row, y) => {
    if (row.length !== canvas.width) throw new Error(`Uneven sprite row: ${row}`)
    ;[...row].forEach((key, x) => {
      if (key === '.') return
      ctx.fillStyle = PALETTE[key]
      ctx.fillRect(x, y, 1, 1)
    })
  })
  return canvas
}

export const sprites = {
  standing: STANDING_LEGS.map((legs) => paint([...STANDING, ...legs])),
  walking: WALKING_LEGS.map((legs) => paint([...WALKING, ...legs])),
  cheer: paint(joinHalves(ARMS_UP, ARMS_UP)),
  kick: paint(joinHalves(ARMS_UP, LEG_OUT)),
  crying: paint(joinHalves(CRYING, CRYING)),
  tears: [TEAR, DROPLET].map(paint),
  note: paint(NOTE),
  rabbit: [RABBIT_SIT, RABBIT_LEAP].map(paint),
  laugh: [true, false].flatMap((haOnLeft) =>
    [LAUGH_OPEN, LAUGH_SHUT].map((half) => paint(laughing(half, haOnLeft))),
  ),
  flowers: [DAISY, POPPY].map(paint),
  pine: paint(pine()),
}
