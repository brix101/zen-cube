import {
  showAllStickers,
  showFirstTwoLayers,
  showTopColor,
  showTopCorners,
  showTopCross,
  type ShownStickerFilter,
} from './cubeDiagramColors'
import {
  F2L_CASES,
  OLL_CASES,
  PLL_CASES,
  TWO_LOOK_CORNER_PLACE_CASES,
  TWO_LOOK_CORNER_UP_CASES,
  TWO_LOOK_CROSS_CASES,
  TWO_LOOK_EDGE_PLACE_CASES,
  type SolvingCase,
} from './solvingAlgorithms'

/** How cases are drawn: the whole cube, or only the top layer seen from above. */
export interface CaseDrawingStyle {
  stage: 'F2L' | 'OLL' | 'PLL'
  view: 'cube' | 'top'
  isShown: ShownStickerFilter
  hasMoveArrows?: boolean
}

/** Cases of one set that look alike, under one subheading. */
export interface AlgorithmGroup {
  id: string
  title: string
  cases: readonly SolvingCase[]
  style: CaseDrawingStyle
}

/** One algorithm set of the algorithms page. */
export interface AlgorithmSet {
  id: string
  shortTitle: string
  title: string
  goal: string
  /** Stickers shown in the picture of the finished set. */
  isGoalShown: ShownStickerFilter
  instructions: string[]
  /** Draw every turn on the page instead of behind a press. Only for sets a learner reads in full. */
  isWrittenOut: boolean
  groups: AlgorithmGroup[]
}

const F2L_STYLE: CaseDrawingStyle = { stage: 'F2L', view: 'cube', isShown: showFirstTwoLayers }
const OLL_STYLE: CaseDrawingStyle = { stage: 'OLL', view: 'top', isShown: showTopColor }
const PLL_STYLE: CaseDrawingStyle = {
  stage: 'PLL',
  view: 'top',
  isShown: showAllStickers,
  hasMoveArrows: true,
}

const groupsOf = (
  setId: string,
  cases: readonly SolvingCase[],
  style: CaseDrawingStyle,
): AlgorithmGroup[] =>
  [...new Set(cases.map(({ group }) => group))].map((title) => ({
    id: `${setId}-${title.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}`,
    title,
    cases: cases.filter(({ group }) => group === title),
    style,
  }))

/** Every algorithm set in the order to learn them. */
export const ALGORITHM_SETS: readonly AlgorithmSet[] = [
  {
    id: 'two-look',
    shortTitle: '2-look',
    title: '2-look: learn these first',
    goal: 'The last layer in four short looks, with 16 algorithms instead of 78',
    isGoalShown: showAllStickers,
    instructions: [
      'Solve the first two layers as in the beginner guide. These replace steps 5 to 8.',
      'For each look, turn the top until it matches a picture, then do the turns.',
      'If a look is already done, skip to the next one.',
      'Learn one algorithm at a time and use it for a few days before adding another.',
    ],
    isWrittenOut: true,
    groups: [
      ...groupsOf('two-look', TWO_LOOK_CROSS_CASES, { ...OLL_STYLE, isShown: showTopCross }),
      ...groupsOf('two-look', TWO_LOOK_CORNER_UP_CASES, OLL_STYLE),
      ...groupsOf('two-look', TWO_LOOK_CORNER_PLACE_CASES, { ...PLL_STYLE, isShown: showTopCorners }),
      ...groupsOf('two-look', TWO_LOOK_EDGE_PLACE_CASES, PLL_STYLE),
    ],
  },
  {
    id: 'f2l',
    shortTitle: 'F2L',
    title: 'F2L: first two layers',
    goal: 'A white corner and its edge go in together, in 41 cases',
    isGoalShown: showFirstTwoLayers,
    instructions: [
      'Make the white cross on the bottom first. F2L replaces steps 3 and 4 of the beginner guide.',
      'Find a white corner and the edge with the same two other colors.',
      'Hold the place where they belong at the front right. Turn the top until the corner is above it.',
      'Find the matching picture and do the turns. Do this for all four pairs.',
    ],
    isWrittenOut: false,
    groups: groupsOf('f2l', F2L_CASES, F2L_STYLE),
  },
  {
    id: 'oll',
    shortTitle: 'OLL',
    title: 'OLL: orient the last layer',
    goal: 'The whole top turns yellow in one go, in 57 cases',
    isGoalShown: showTopColor,
    instructions: [
      'Look only at the yellow stickers. The pictures are seen from above, and the thin bars are the stickers on the sides.',
      'Find the shape yellow makes on top. The cases are grouped by that shape.',
      'Use the thin bars to tell similar cases apart, then do the turns.',
    ],
    isWrittenOut: false,
    groups: groupsOf('oll', OLL_CASES, OLL_STYLE),
  },
  {
    id: 'pll',
    shortTitle: 'PLL',
    title: 'PLL: permute the last layer',
    goal: 'The top pieces move to their places and the cube is solved, in 21 cases',
    isGoalShown: showAllStickers,
    instructions: [
      'The top is all yellow now. Look at the colors around the sides.',
      'Find which pieces need to move. The arrows show where each one goes.',
      'Hold the cube like the picture and do the turns. Turn the top at the end if it needs it.',
    ],
    isWrittenOut: false,
    groups: groupsOf('pll', PLL_CASES, PLL_STYLE),
  },
]
