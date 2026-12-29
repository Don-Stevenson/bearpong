// Block lettering for the scores and headings.
const GLYPHS = {
  0: '###/#.#/#.#/#.#/###',
  1: '.#/##/.#/.#/.#',
  2: '###/..#/###/#../###',
  3: '###/..#/###/..#/###',
  4: '#.#/#.#/###/..#/..#',
  5: '###/#../###/..#/###',
  6: '###/#../###/#.#/###',
  7: '###/..#/..#/..#/..#',
  8: '###/#.#/###/#.#/###',
  9: '###/#.#/###/..#/###',
  A: '###/#.#/###/#.#/#.#',
  B: '##./#.#/##./#.#/##.',
  C: '###/#../#../#../###',
  D: '##./#.#/#.#/#.#/##.',
  E: '###/#../###/#../###',
  G: '####/#.../#.##/#..#/####',
  I: '#/#/#/#/#',
  J: '..#/..#/..#/#.#/###',
  L: '#../#../#../#../###',
  N: '#..#/##.#/#.##/#..#/#..#',
  O: '###/#.#/#.#/#.#/###',
  P: '###/#.#/###/#../#..',
  R: '###/#.#/##./#.#/#.#',
  S: '###/#../###/..#/###',
  U: '#.#/#.#/#.#/#.#/###',
  V: '#.#/#.#/#.#/#.#/.#.',
  W: '#...#/#...#/#.#.#/#.#.#/#####',
  Y: '#.#/#.#/###/.#./.#.',
  ' ': '../../../../..',
}

/**
 * The filled cells of some text, as { width, cells: [x, y][] }, 5 cells high. A
 * letter with no glyph above is left blank.
 */
export function pixels(text) {
  const cells = []
  let x = 0
  for (const char of String(text)) {
    const rows = (GLYPHS[char] ?? GLYPHS[' ']).split('/')
    rows.forEach((row, y) =>
      [...row].forEach((cell, dx) => cell === '#' && cells.push([x + dx, y])),
    )
    x += rows[0].length + 1
  }
  return { width: x - 1, cells }
}

export function pixelSvg(text) {
  const { width, cells } = pixels(text)
  const path = cells.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')
  return `<svg viewBox="0 0 ${width + 0.5} 5.5" aria-hidden="true" shape-rendering="crispEdges"><path class="shadow" d="${path}" transform="translate(.5 .5)"/><path d="${path}"/></svg>`
}
