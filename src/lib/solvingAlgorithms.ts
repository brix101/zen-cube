/** One case of a solving step, with the algorithm that solves it. */
export interface SolvingCase {
  id: string
  name: string
  group: string
  algorithm: string
}

const solvingCases = (
  prefix: string,
  group: string,
  entries: [name: string, algorithm: string][],
): SolvingCase[] =>
  entries.map(([name, algorithm]) => ({ id: `${prefix}-${name}`, name, group, algorithm }))

/** Permutation of the last layer: all 21 cases. */
export const PLL_CASES: readonly SolvingCase[] = [
  ...solvingCases('pll', 'Edges only', [
    ['Ua', "M2 U M U2 M' U M2"],
    ['Ub', "M2 U' M U2 M' U' M2"],
    ['H', 'M2 U M2 U2 M2 U M2'],
    ['Z', "M' U M2 U M2 U M' U2 M2 U'"],
  ]),
  ...solvingCases('pll', 'Corners only', [
    ['Aa', "x R' U R' D2 R U' R' D2 R2 x'"],
    ['Ab', "x R2 D2 R U R' D2 R U' R x'"],
    ['E', "x' R U' R' D R U R' D' R U R' D R U' R' D' x"],
  ]),
  ...solvingCases('pll', 'Swap two neighboring corners', [
    ['T', "R U R' U' R' F R2 U' R' U' R U R' F'"],
    ['Ja', "x R2 F R F' R U2 r' U r U2 x'"],
    ['Jb', "R U R' F' R U R' U' R' F R2 U' R' U'"],
    ['Ra', "R U' R' U' R U R D R' U' R D' R' U2 R' U'"],
    ['Rb', "R2 F R U R U' R' F' R U2 R' U2 R U"],
    ['F', "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"],
  ]),
  ...solvingCases('pll', 'Swap two diagonal corners', [
    ['Y', "F R U' R' U' R U R' F' R U R' U' R' F R F'"],
    ['V', "R' U R' U' y R' F' R2 U' R' U R' F R F"],
    ['Na', "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'"],
    ['Nb', "R' U R U' R' F' U' F R U R' F R' F' R U' R"],
  ]),
  ...solvingCases('pll', 'Move three corners and three edges', [
    ['Ga', "R2 U R' U R' U' R U' R2 D U' R' U R D'"],
    ['Gb', "R' U' R U D' R2 U R' U R U' R U' R2 D"],
    ['Gc', "R2 U' R U' R U R' U R2 D' U R U' R' D"],
    ['Gd', "R U R' U' D R2 U' R U' R' U R' U R2 D'"],
  ]),
]

/** Orientation of the last layer: all 57 cases, with their usual numbers. */
export const OLL_CASES: readonly SolvingCase[] = [
  ...solvingCases('oll', 'Cross already done', [
    ['21', "R U2 R' U' R U R' U' R U' R'"],
    ['22', "R U2 R2 U' R2 U' R2 U2 R"],
    ['23', "R2 D' R U2 R' D R U2 R"],
    ['24', "r U R' U' r' F R F'"],
    ['25', "F' r U R' U' r' F R"],
    ['26', "R U2 R' U' R U' R'"],
    ['27', "R U R' U R U2 R'"],
  ]),
  ...solvingCases('oll', 'Dot', [
    ['1', "R U2 R2 F R F' U2 R' F R F'"],
    ['2', "F R U R' U' F' f R U R' U' f'"],
    ['3', "f R U R' U' f' U' F R U R' U' F'"],
    ['4', "f R U R' U' f' U F R U R' U' F'"],
    ['17', "F R' F' R2 r' U R U' R' U' M'"],
    ['18', "r U R' U R U2 r2 U' R U' R' U2 r"],
    ['19', "r' R U R U R' U' M' R' F R F'"],
    ['20', "r U R' U' M2 U R U' R' U' M'"],
  ]),
  ...solvingCases('oll', 'Square', [
    ['5', "r' U2 R U R' U r"],
    ['6', "r U2 R' U' R U' r'"],
  ]),
  ...solvingCases('oll', 'Lightning bolt', [
    ['7', "r U R' U R U2 r'"],
    ['8', "r' U' R U' R' U2 r"],
    ['11', "r U R' U R' F R F' R U2 r'"],
    ['12', "M' R' U' R U' R' U2 R U' M"],
    ['39', "L F' L' U' L U F U' L'"],
    ['40', "R' F R U R' U' F' U R"],
  ]),
  ...solvingCases('oll', 'Fish', [
    ['9', "R U R' U' R' F R2 U R' U' F'"],
    ['10', "R U R' U R' F R F' R U2 R'"],
    ['35', "R U2 R2 F R F' R U2 R'"],
    ['37', "F R' F' R U R U' R'"],
  ]),
  ...solvingCases('oll', 'Knight move', [
    ['13', "F U R U' R2 F' R U R U' R'"],
    ['14', "R' F R U R' F' R F U' F'"],
    ['15', "l' U' l L' U' L U l' U l"],
    ['16', "r U r' R U R' U' r U' r'"],
  ]),
  ...solvingCases('oll', 'Awkward', [
    ['29', "R U R' U' R U' R' F' U' F R U R'"],
    ['30', "F R' F R2 U' R' U' R U R' F2"],
    ['41', "R U R' U R U2 R' F R U R' U' F'"],
    ['42', "R' U' R U' R' U2 R F R U R' U' F'"],
  ]),
  ...solvingCases('oll', 'P', [
    ['31', "R' U' F U R U' R' F' R"],
    ['32', "L U F' U' L' U L F L'"],
    ['43', "F' U' L' U L F"],
    ['44', "F U R U' R' F'"],
  ]),
  ...solvingCases('oll', 'T', [
    ['33', "R U R' U' R' F R F'"],
    ['45', "F R U R' U' F'"],
  ]),
  ...solvingCases('oll', 'C', [
    ['34', "R U R2 U' R' F R U R U' F'"],
    ['46', "R' U' R' F R F' U R"],
  ]),
  ...solvingCases('oll', 'W', [
    ['36', "L' U' L U' L' U L U L F' L' F"],
    ['38', "R U R' U R U' R' U' R' F R F'"],
  ]),
  ...solvingCases('oll', 'L', [
    ['47', "F' L' U' L U L' U' L U F"],
    ['48', "F R U R' U' R U R' U' F'"],
    ['49', "r U' r2 U r2 U r2 U' r"],
    ['50', "r' U r2 U' r2 U' r2 U r'"],
    ['53', "r' U' R U' R' U R U' R' U2 r"],
    ['54', "r U R' U R U' R' U R U2 r'"],
  ]),
  ...solvingCases('oll', 'Line', [
    ['51', "F U R U' R' U R U' R' F'"],
    ['52', "R U R' U R U' B U' B' R'"],
    ['55', "R' F R U R U' R2 F' R2 U' R' U R U R'"],
    ['56', "r' U' r U' R' U R U' R' U R r' U r"],
  ]),
  ...solvingCases('oll', 'Corners already done', [
    ['28', "r U R' U' r' R U R U' R'"],
    ['57', "R U R' U' M' U R U' r'"],
  ]),
]

/** First two layers: the 41 ways to find a corner and edge pair, solved into the front right slot. */
export const F2L_CASES: readonly SolvingCase[] = [
  ...solvingCases('f2l', 'Easy inserts', [
    ['1', "U R U' R'"],
    ['2', "U' F' U F"],
    ['3', "F' U' F"],
    ['4', "R U R'"],
  ]),
  ...solvingCases('f2l', 'Both on top, white facing sideways', [
    ['5', "U' R U R' U2 R U' R'"],
    ['6', "U F' U' F U2 F' U F"],
    ['7', "U' R U2 R' U2 R U' R'"],
    ['8', "U F' U2 F U2 F' U F"],
    ['9', "U' R U' R' U F' U' F"],
    ['10', "U' R U R' U R U R'"],
    ['11', "U' R U2 R' U F' U' F"],
    ['12', "R U' R' U R U' R' U2 R U' R'"],
    ['13', "U F' U F U' F' U' F"],
    ['14', "U' R U' R' U R U R'"],
    ['15', "F' U F U2 R U R'"],
    ['16', "R U' R' U2 F' U' F"],
  ]),
  ...solvingCases('f2l', 'Both on top, white facing up', [
    ['17', "R U2 R' U' R U R'"],
    ['18', "F' U2 F U F' U' F"],
    ['19', "U R U2 R' U R U' R'"],
    ['20', "U' F' U2 F U' F' U F"],
    ['21', "U2 R U R' U R U' R'"],
    ['22', "U2 F' U' F U' F' U F"],
    ['23', "U R U' R' U' R U' R' U R U' R'"],
    ['24', "U' F' U F U F' U F U' F' U F"],
  ]),
  ...solvingCases('f2l', 'Corner in place, edge on top', [
    ['25', "U' F' U F U R U' R'"],
    ['26', "U R U' R' U' F' U F"],
    ['27', "R U' R' U R U' R'"],
    ['28', "F' U F U' F' U F"],
    ['29', "F' U' F U F' U' F"],
    ['30', "R U R' U' R U R'"],
  ]),
  ...solvingCases('f2l', 'Edge in place, corner on top', [
    ['31', "U' R' F R F' R U' R'"],
    ['32', "U R U' R' U R U' R' U R U' R'"],
    ['33', "U' R U' R' U2 R U' R'"],
    ['34', "U F' U F U2 F' U F"],
    ['35', "U' R U R' U F' U' F"],
    ['36', "U F' U' F U' R U R'"],
  ]),
  ...solvingCases('f2l', 'Both in place, but wrong', [
    ['37', "R2 U2 F R2 F' U2 R' U R'"],
    ['38', "R U' R' U' R U R' U2 R U' R'"],
    ['39', "R U' R' U R U2 R' U R U' R'"],
    ['40', "R U' R' F R U R' U' F' R U' R'"],
    ['41', "R U' R' r U' r' U2 r U r'"],
  ]),
]

const pickCases = (cases: readonly SolvingCase[], group: string, names: string[]) =>
  names.map((name) => {
    const found = cases.find((solvingCase) => solvingCase.name === name)
    if (!found) throw new Error(`Unknown two look case: ${name}`)
    return { ...found, group }
  })

/** Two look OLL, first look: turn the last layer edges up to make the cross. Corners do not matter yet. */
export const TWO_LOOK_CROSS_CASES = pickCases(OLL_CASES, 'Look 1: make the yellow cross', ['2', '44', '45'])

/** Two look OLL, second look: turn the last layer corners up. */
export const TWO_LOOK_CORNER_UP_CASES = pickCases(OLL_CASES, 'Look 2: make the whole top yellow', [
  '21', '22', '23', '24', '25', '26', '27',
])

/** Two look PLL, first look: put the last layer corners in place. Edges do not matter yet. */
export const TWO_LOOK_CORNER_PLACE_CASES = pickCases(PLL_CASES, 'Look 3: put the corners in place', ['T', 'Y'])

/** Two look PLL, second look: put the last layer edges in place. */
export const TWO_LOOK_EDGE_PLACE_CASES = pickCases(PLL_CASES, 'Look 4: put the edges in place', [
  'Ua', 'Ub', 'H', 'Z',
])
