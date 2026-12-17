import {
  HOME_STICKER_LAYOUT,
  applyAlgorithm,
  invertAlgorithm,
  type StickerId,
  type StickerLayout,
} from './algorithmEngine'
import {
  WHITE_ON_TOP_COLORS,
  YELLOW_ON_TOP_COLORS,
  isTopLayerSticker,
  showAllStickers,
  showFirstTwoLayers,
  showTopColor,
  showTopCorners,
  showTopCross,
  type CubeHoldColors,
  type ShownStickerFilter,
} from './cubeDiagramColors'
import { OLL_CASES } from './solvingAlgorithms'

/** One situation inside a beginner step, with the turns that fix it. */
export interface BeginnerCase {
  title: string
  hint?: string
  algorithm: string
  /** Turns from the solved cube to the position after the algorithm. Solved when left out. */
  goalSetup?: string
  /** Overrides which stickers the step shows. */
  isShown?: ShownStickerFilter
}

/** Picture of how to hold the cube before an algorithm, seen from above. */
export interface BeginnerHold {
  label: string
  layout: StickerLayout
}

/** One step of the beginner, layer by layer method. */
export interface BeginnerStep {
  id: string
  title: string
  goal: string
  colors: CubeHoldColors
  isShown: ShownStickerFilter
  /** Turns from the solved cube to the finished step. */
  goalSetup?: string
  instructions: string[]
  holds?: BeginnerHold[]
  cases: BeginnerCase[]
  /** What to do when the pictures do not match the cube. */
  stuckHint?: string
}

const showOnly = (...stickers: StickerId[]): ShownStickerFilter => (sticker) =>
  sticker[1] === '4' || stickers.includes(sticker)

const isBottomLayerSticker: ShownStickerFilter = (sticker) =>
  sticker[0] === 'D' || (sticker[0] !== 'U' && Number(sticker[1]) > 5)

const WHITE_CROSS_STICKERS: StickerId[] = ['U1', 'U3', 'U5', 'U7', 'F1', 'R1', 'B1', 'L1']

const ollLayout = (name: string) => {
  const found = OLL_CASES.find((solvingCase) => solvingCase.name === name)
  if (!found) throw new Error(`Unknown OLL case for beginner hold: ${name}`)
  return applyAlgorithm(HOME_STICKER_LAYOUT, invertAlgorithm(found.algorithm))
}

/** The position a beginner case starts from: its goal with the algorithm undone. */
export const beginnerCaseStart = ({ algorithm, goalSetup = '' }: BeginnerCase) =>
  applyAlgorithm(applyAlgorithm(HOME_STICKER_LAYOUT, goalSetup), invertAlgorithm(algorithm))

/** The whole beginner method in order, from a scrambled cube to a solved one. */
export const BEGINNER_STEPS: readonly BeginnerStep[] = [
  {
    id: 'daisy',
    title: 'Make the daisy',
    goal: 'Four white edges around the yellow center, like petals',
    colors: YELLOW_ON_TOP_COLORS,
    isShown: showOnly('D1', 'D3', 'D5', 'D7'),
    goalSetup: 'F2 B2 L2 R2',
    instructions: [
      'Hold the cube with the yellow center on top. Centers never move, so it stays there.',
      'Find an edge with white on it and bring it up, one at a time. Hold the cube so it looks like one of the pictures.',
      'Before each turn, check the spot you are filling. If a white petal is already there, turn the top until the spot is empty.',
    ],
    cases: [
      { title: 'White is on the right side, in the middle row', algorithm: "F'", goalSetup: 'F2', isShown: showOnly('D1', 'F7') },
      { title: 'White is on the front, in the middle row', algorithm: 'R', goalSetup: 'R2', isShown: showOnly('D5', 'R7') },
      {
        title: 'White is underneath, facing the floor',
        hint: 'You cannot see the white in this picture. Look under the cube.',
        algorithm: 'F2',
        goalSetup: 'F2',
        isShown: showOnly('D1', 'F7'),
      },
      { title: 'White is on the front, in the bottom row', hint: 'The top spots at the front and on the left must both be empty first.', algorithm: "F L'", goalSetup: 'L2', isShown: showOnly('D3', 'L7') },
      { title: 'White is at the top but faces sideways', algorithm: "R' U F'", goalSetup: 'F2', isShown: showOnly('D1', 'F7') },
    ],
  },
  {
    id: 'white-cross',
    title: 'Turn the daisy into a white cross',
    goal: 'A white cross on the bottom, with side colors that match the centers',
    colors: YELLOW_ON_TOP_COLORS,
    isShown: showOnly('D1', 'D3', 'D5', 'D7', 'F7', 'R7', 'B7', 'L7'),
    instructions: [
      'Keep yellow on top. Look at the front petal: it has white on top and another color on the front.',
      'Turn only the top until that front color is the same as the center below it. You may need to turn the whole cube to find the matching center.',
      'Then turn the front twice. The petal goes to the bottom. Do this for all four petals.',
    ],
    cases: [{ title: 'The front color matches the center', algorithm: 'F2', isShown: showOnly('D1', 'F7') }],
  },
  {
    id: 'white-corners',
    title: 'Put in the white corners',
    goal: 'The whole white side, with a matching row of color all around it',
    colors: WHITE_ON_TOP_COLORS,
    isShown: (sticker) => sticker[1] === '4' || isTopLayerSticker(sticker),
    instructions: [
      'Flip the cube so the white cross is on top.',
      'Find a white corner in the bottom layer. Look at its other two colors.',
      'Turn the bottom until the corner is under the place it belongs, between the two centers with those colors. Hold that place at the front right.',
      'Look where the white sticker is pointing and do the matching turns.',
    ],
    cases: [
      { title: 'White points to the right', algorithm: "R' D' R", isShown: showOnly(...WHITE_CROSS_STICKERS, 'U8', 'F2', 'R0') },
      { title: 'White points to the front', algorithm: "D' R' D R", isShown: showOnly(...WHITE_CROSS_STICKERS, 'U8', 'F2', 'R0') },
      {
        title: 'White points to the floor',
        hint: 'The first four turns make white point to the right. The last three put it in.',
        algorithm: "R' D2 R D R' D' R",
        isShown: showOnly(...WHITE_CROSS_STICKERS, 'U8', 'F2', 'R0'),
      },
    ],
    stuckHint:
      "Is a white corner in the top layer but in the wrong place? Hold it at the front right and do R' D' R to take it out, then put it in again.",
  },
  {
    id: 'middle-layer',
    title: 'Fill the middle layer',
    goal: 'Two full layers finished',
    colors: YELLOW_ON_TOP_COLORS,
    isShown: showFirstTwoLayers,
    instructions: [
      'Flip the cube so white is on the bottom and yellow is on top.',
      'Find an edge in the top layer that has no yellow on it.',
      'Turn the top until the side color of that edge matches the center below it. Hold that side at the front.',
      'Look at the color on top of the edge. It tells you whether the edge goes right or left.',
    ],
    cases: [
      {
        title: 'The edge goes to the right',
        algorithm: "U R U' R' U' F' U F",
        isShown: (sticker) => sticker[1] === '4' || isBottomLayerSticker(sticker) || ['F5', 'R3'].includes(sticker),
      },
      {
        title: 'The edge goes to the left',
        algorithm: "U' L' U L U F U' F'",
        isShown: (sticker) => sticker[1] === '4' || isBottomLayerSticker(sticker) || ['F3', 'L5'].includes(sticker),
      },
    ],
    stuckHint:
      'No edge without yellow in the top layer, but the middle is not done? Hold a wrong edge at the front right and do the turns for the right once. It comes out to the top.',
  },
  {
    id: 'yellow-cross',
    title: 'Make a yellow cross',
    goal: 'A yellow cross on top. The sides do not have to match yet',
    colors: YELLOW_ON_TOP_COLORS,
    isShown: showTopCross,
    instructions: [
      'Look only at the yellow edges on top. Ignore the corners.',
      'You see a dot, a corner shape or a line. Hold the cube like the picture, do the turns, then look again.',
      'You may need the turns up to three times.',
    ],
    holds: [
      { label: 'Dot: hold it any way', layout: ollLayout('2') },
      { label: 'Corner shape: at the back and left', layout: ollLayout('44') },
      { label: 'Line: going left to right', layout: ollLayout('45') },
    ],
    cases: [{ title: 'The corner shape becomes a cross', algorithm: "F U R U' R' F'" }],
  },
  {
    id: 'yellow-top',
    title: 'Make the whole top yellow',
    goal: 'Every sticker on top is yellow',
    colors: YELLOW_ON_TOP_COLORS,
    isShown: showTopColor,
    instructions: [
      'Count the yellow corners on top, then hold the cube like the matching picture.',
      'The bottom of each picture is the side facing you. The thin bars are stickers on the sides.',
      'Do the turns, count again and repeat until the whole top is yellow.',
    ],
    holds: [
      { label: 'No yellow corners: yellow on the left side, near you', layout: ollLayout('22') },
      { label: 'One: put it at the front left', layout: ollLayout('27') },
      { label: 'Two: yellow on the front, at the left', layout: ollLayout('24') },
    ],
    cases: [{ title: 'One yellow corner, at the front left', algorithm: "R U R' U R U2 R'" }],
  },
  {
    id: 'place-corners',
    title: 'Put the top corners in place',
    goal: 'All four top corners match the sides. The edges may still be wrong',
    colors: YELLOW_ON_TOP_COLORS,
    isShown: showTopCorners,
    instructions: [
      'Turn the top until two corners match the colors of both their sides. If all four match, go to the next step.',
      'If the two matching corners are next to each other, hold them at the back and do the turns.',
      'If they are across from each other, do the turns once from any side, then look for two matching corners again.',
    ],
    cases: [{ title: 'The two matching corners are at the back', algorithm: "R' F R' B2 R F' R' B2 R2 U'" }],
  },
  {
    id: 'place-edges',
    title: 'Put the last edges in place',
    goal: 'A solved cube',
    colors: YELLOW_ON_TOP_COLORS,
    isShown: showAllStickers,
    instructions: [
      'If one side is completely finished, hold it at the back. If no side is finished, hold the cube any way with yellow on top.',
      'Look at the edge on the top of the front side. See which side its color belongs to, then do those turns.',
      'If no side was finished, look again and repeat once more.',
    ],
    cases: [
      { title: 'The front edge belongs on the left', algorithm: "F2 U L R' F2 L' R U F2" },
      { title: 'The front edge belongs on the right', hint: "The same turns, but both U turns become U'.", algorithm: "F2 U' L R' F2 L' R U' F2" },
    ],
  },
]
