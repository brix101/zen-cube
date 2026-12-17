import { IsometricCube } from '@/components/cube/IsometricCube'
import { LastLayerDiagram } from '@/components/cube/LastLayerDiagram'
import { HOME_STICKER_LAYOUT, applyAlgorithm, type AlgorithmMove } from '@/lib/algorithmEngine'
import { BEGINNER_STEPS, beginnerCaseStart, type BeginnerStep } from '@/lib/beginnerSteps'
import {
  WHITE_ON_TOP_COLORS,
  showAllStickers,
  type ShownStickerFilter,
} from '@/lib/cubeDiagramColors'
import { describeAlgorithmMove } from '@/lib/turnDirections'
import { AlgorithmStrip } from './AlgorithmStrip'
import { GuideSection } from './GuideArticle'
import type { GuideContentsEntry } from './GuideContents'

const beginnerStepPosition = (number: number) => `Step ${number} of ${BEGINNER_STEPS.length}`

/** Table of contents of the beginner guide, in page order. */
export const BEGINNER_GUIDE_CONTENTS: readonly GuideContentsEntry[] = [
  { id: 'cube-parts', title: 'Know your cube' },
  { id: 'letters', title: 'Read the letters' },
  ...BEGINNER_STEPS.map(({ id, title }, index) => ({
    id,
    title,
    number: index + 1,
    position: beginnerStepPosition(index + 1),
  })),
]

const CUBE_PARTS: { name: string; description: string; isShown: ShownStickerFilter }[] = [
  {
    name: 'Centers',
    description: 'One color. They never move, so they tell you the color of each side',
    isShown: (sticker) => sticker[1] === '4',
  },
  {
    name: 'Edges',
    description: 'Two colors. There are 12, between the corners',
    isShown: (sticker) => Number(sticker[1]) % 2 === 1,
  },
  {
    name: 'Corners',
    description: 'Three colors. There are 8',
    isShown: (sticker) => sticker[1] !== '4' && Number(sticker[1]) % 2 === 0,
  },
]

const BASIC_TURNS: AlgorithmMove[] = (['R', 'L', 'U', 'D', 'F', 'B'] as const).flatMap((turn) => [
  { turn, quarterTurns: 1 as const },
  { turn, quarterTurns: 3 as const },
])

function CubeBasics() {
  return (
    <>
      <section id="cube-parts" className="mt-12 scroll-mt-16 lg:scroll-mt-6">
        <h2 className="text-xl font-medium">Know your cube</h2>
        <ul className="mt-4 grid gap-6 sm:grid-cols-3">
          {CUBE_PARTS.map(({ name, description, isShown }) => (
            <li key={name} className="flex items-center gap-4 sm:flex-col sm:items-start">
              <IsometricCube
                layout={HOME_STICKER_LAYOUT}
                colors={WHITE_ON_TOP_COLORS}
                isShown={isShown}
                className="w-24 shrink-0"
              />
              <div>
                <h3 className="font-medium">{name}</h3>
                <p className="text-muted-foreground">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="letters" className="mt-12 scroll-mt-16 lg:scroll-mt-6">
        <h2 className="text-xl font-medium">Read the letters</h2>
        <p className="mt-1 text-muted-foreground">
          Each letter is one side. A letter alone is a quarter turn. The mark ’
          means the same turn the other way. A 2 means turn it twice.
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-x-2 gap-y-6 sm:grid-cols-4">
          {BASIC_TURNS.map(({ turn, quarterTurns }) => {
            const { layers, direction, words } = describeAlgorithmMove({ turn, quarterTurns })
            return (
              <li key={`${turn}${quarterTurns}`} className="flex flex-col items-center text-center">
                <IsometricCube
                  layout={HOME_STICKER_LAYOUT}
                  colors={WHITE_ON_TOP_COLORS}
                  isShown={showAllStickers}
                  arrows={{ layers, direction, isHalfTurn: false }}
                  className="w-24"
                />
                <span className="mt-1 font-mono text-base font-medium">
                  {turn}
                  {quarterTurns === 3 && "'"}
                </span>
                <span className="text-xs text-balance text-muted-foreground">{words}</span>
              </li>
            )
          })}
        </ul>
        <p className="mt-4 text-muted-foreground">
          Clockwise and counterclockwise are always as you see them from the front.
        </p>
      </section>
    </>
  )
}

function BeginnerStepSection({ step, number }: { step: BeginnerStep; number: number }) {
  return (
    <GuideSection
      id={step.id}
      position={beginnerStepPosition(number)}
      title={step.title}
      goal={step.goal}
      instructions={step.instructions}
      picture={
        <IsometricCube
          layout={applyAlgorithm(HOME_STICKER_LAYOUT, step.goalSetup ?? '')}
          colors={step.colors}
          isShown={step.isShown}
          label={`Goal: ${step.goal}`}
          className="w-24 shrink-0"
        />
      }
    >
      {step.holds && (
        <ul className="mt-6 grid grid-cols-3 gap-4 sm:max-w-lg">
          {step.holds.map(({ label, layout }) => (
            <li key={label} className="flex flex-col gap-2 text-sm">
              <LastLayerDiagram
                layout={layout}
                colors={step.colors}
                isShown={step.isShown}
                className="w-full max-w-24"
              />
              <span className="text-balance">{label}</span>
            </li>
          ))}
        </ul>
      )}
      {step.cases.map((beginnerCase) => (
        <div key={beginnerCase.title} className="mt-8">
          <h3 className="text-lg font-medium">{beginnerCase.title}</h3>
          {beginnerCase.hint && <p className="text-muted-foreground">{beginnerCase.hint}</p>}
          <p className="mt-1 mb-4 font-mono text-lg">{beginnerCase.algorithm}</p>
          <AlgorithmStrip
            algorithm={beginnerCase.algorithm}
            start={beginnerCaseStart(beginnerCase)}
            colors={step.colors}
            isShown={beginnerCase.isShown ?? step.isShown}
          />
        </div>
      ))}
      {step.stuckHint && (
        <div className="mt-8 rounded-lg bg-muted px-4 py-3">
          <h3 className="font-medium">If you get stuck</h3>
          <p>{step.stuckHint}</p>
        </div>
      )}
    </GuideSection>
  )
}

/** Solving guide for someone who has never solved a cube: the parts, the letters, then eight steps. */
export function BeginnerGuide() {
  return (
    <>
      <CubeBasics />
      <section className="mt-12">
        <h2 className="text-xl font-medium">Solve it in {BEGINNER_STEPS.length} steps</h2>
        <p className="mt-1 text-muted-foreground">
          Finish one step before starting the next. Gray stickers can be any
          color, so you can ignore them. The arrow shows the next turn.
        </p>
      </section>
      {BEGINNER_STEPS.map((step, index) => (
        <BeginnerStepSection key={step.id} step={step} number={index + 1} />
      ))}
    </>
  )
}
