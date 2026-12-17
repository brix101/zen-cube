import { useMemo, type ReactNode } from 'react'
import { useReadingSection } from '@/hooks/useReadingSection'
import { GuideContentsBar, GuideContentsSidebar, type GuideContentsEntry } from './GuideContents'
import { GuideSiteHeader } from './GuideSiteHeader'
import { GuideSources } from './GuideSources'

/** Blog style page shared by both guides: site header, contents, one reading column and the sources. */
export function GuideArticle({
  title,
  intro,
  contents,
  children,
}: {
  title: string
  intro: string
  contents: readonly GuideContentsEntry[]
  children: ReactNode
}) {
  const sectionIds = useMemo(() => contents.map(({ id }) => id), [contents])
  const readingId = useReadingSection(sectionIds)
  return (
    <>
      <GuideSiteHeader />
      <GuideContentsBar entries={contents} readingId={readingId} />
      <div className="mx-auto mt-8 grid w-full max-w-5xl grid-cols-[minmax(0,1fr)] px-4 pb-16 lg:mt-12 lg:grid-cols-[14rem_minmax(0,42rem)] lg:gap-16 lg:px-6">
        <GuideContentsSidebar entries={contents} readingId={readingId} />
        <main className="mx-auto w-full max-w-2xl">
          <h1 className="text-3xl font-medium text-balance">{title}</h1>
          <p className="mt-3 text-lg text-pretty text-muted-foreground">{intro}</p>
          {children}
          <GuideSources />
        </main>
      </div>
    </>
  )
}

/** Numbered section of a guide page: position, title, goal, a picture of the goal and what to do. */
export function GuideSection({
  id,
  position,
  title,
  goal,
  picture,
  instructions,
  children,
}: {
  id: string
  position: string
  title: string
  goal: string
  picture: ReactNode
  instructions: readonly string[]
  children: ReactNode
}) {
  return (
    <section id={id} className="mt-12 scroll-mt-11 border-t pt-8 lg:scroll-mt-0">
      <div className="flex items-center justify-between gap-6">
        <div>
          <p className="text-muted-foreground">{position}</p>
          <h2 className="text-xl font-medium text-balance">{title}</h2>
          <p className="mt-1 text-muted-foreground">{goal}</p>
        </div>
        {picture}
      </div>
      <ol className="mt-4 grid list-decimal gap-3 pl-6 marker:text-muted-foreground">
        {instructions.map((instruction) => (
          <li key={instruction}>{instruction}</li>
        ))}
      </ol>
      {children}
    </section>
  )
}
