import { STICKER_COLOR_HEX } from './cubeEngine'
import { stickerHomeFace, type StickerId } from './algorithmEngine'
import type { Face } from './repository/types'

/** Sticker color of each side for one way of holding the cube. */
export type CubeHoldColors = Record<Face, string>

const { W, Y, G, B, O, R } = STICKER_COLOR_HEX

/** Cube held with white on top and green in front, as for scrambling. */
export const WHITE_ON_TOP_COLORS: CubeHoldColors = { U: W, D: Y, F: G, B, L: O, R }

/** Cube held with yellow on top and green in front, as for most solving steps. */
export const YELLOW_ON_TOP_COLORS: CubeHoldColors = { U: Y, D: W, F: G, B, L: R, R: O }

/** Gray for stickers that do not matter yet. Fixed in both themes so it is never taken for white. */
export const UNIMPORTANT_STICKER_COLOR = '#6b6b70'

/** Black plastic between the stickers. */
export const CUBE_BODY_COLOR = '#171717'

/** Decides which stickers keep their color in a diagram. The rest are gray. */
export type ShownStickerFilter = (sticker: StickerId) => boolean

/** The sticker belongs to the top layer, either on top or on the upper row of a side. */
export const isTopLayerSticker: ShownStickerFilter = (sticker) =>
  stickerHomeFace(sticker) === 'U' ||
  (stickerHomeFace(sticker) !== 'D' && Number(sticker[1]) < 3)

/** The first two layers and the top center: everything F2L solves. */
export const showFirstTwoLayers: ShownStickerFilter = (sticker) =>
  sticker === 'U4' || !isTopLayerSticker(sticker)

/** The first two layers and every sticker of the top color: what OLL looks at. */
export const showTopColor: ShownStickerFilter = (sticker) =>
  stickerHomeFace(sticker) === 'U' || !isTopLayerSticker(sticker)

/** Like showTopColor, but top corners stay gray because only the cross matters. */
export const showTopCross: ShownStickerFilter = (sticker) =>
  showFirstTwoLayers(sticker) || ['U1', 'U3', 'U5', 'U7'].includes(sticker)

/** Everything except top layer edges, whose place does not matter yet. */
export const showTopCorners: ShownStickerFilter = (sticker) =>
  !isTopLayerSticker(sticker) || sticker === 'U4' || Number(sticker[1]) % 2 === 0

/** Every sticker keeps its color. */
export const showAllStickers: ShownStickerFilter = () => true
