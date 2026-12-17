import { createFileRoute } from '@tanstack/react-router'
import { IsometricCube } from '@/components/cube/IsometricCube'
import { AlgorithmGroupSection } from '@/components/guide/AlgorithmCases'
import { GuideArticle, GuideSection } from '@/components/guide/GuideArticle'
import type { GuideContentsEntry } from '@/components/guide/GuideContents'
import { HOME_STICKER_LAYOUT } from '@/lib/algorithmEngine'
import { ALGORITHM_SETS } from '@/lib/algorithmSets'
import { YELLOW_ON_TOP_COLORS } from '@/lib/cubeDiagramColors'

export const Route = createFileRoute('/guide/algorithms')({ component: AlgorithmsPage })

const algorithmSetPosition = (index: number) => `Part ${index + 1} of ${ALGORITHM_SETS.length}`

const ALGORITHMS_CONTENTS: readonly GuideContentsEntry[] = ALGORITHM_SETS.flatMap(
  ({ id, title, shortTitle, groups }, index) => [
    { id, title, number: index + 1, position: algorithmSetPosition(index) },
    ...groups.map((group) => ({
      id: group.id,
      title: group.title,
      position: shortTitle,
      parentId: id,
    })),
  ],
)

function AlgorithmsPage() {
  return (
    <GuideArticle
      title="Algorithms for a faster solve"
      intro="For when you can already solve the cube. Learn the parts in order, and always hold yellow on top."
      contents={ALGORITHMS_CONTENTS}
    >
      {ALGORITHM_SETS.map((set, index) => (
        <GuideSection
          key={set.id}
          id={set.id}
          position={algorithmSetPosition(index)}
          title={set.title}
          goal={set.goal}
          instructions={
            set.isWrittenOut
              ? set.instructions
              : [...set.instructions, 'Press a case to see it turn by turn.']
          }
          picture={
            <IsometricCube
              layout={HOME_STICKER_LAYOUT}
              colors={YELLOW_ON_TOP_COLORS}
              isShown={set.isGoalShown}
              label={`Goal: ${set.goal}`}
              className="w-24 shrink-0"
            />
          }
        >
          {set.groups.map((group) => (
            <AlgorithmGroupSection key={group.id} group={group} isWrittenOut={set.isWrittenOut} />
          ))}
        </GuideSection>
      ))}
    </GuideArticle>
  )
}
