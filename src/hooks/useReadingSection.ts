import { useEffect, useState } from 'react'

/** Just below where a section lands after following an anchor link, so short sections are not skipped. */
const READING_LINE_PX = 100

/** Id of the page section being read: the last one whose top has passed near the top of the screen. */
export function useReadingSection(sectionIds: readonly string[]) {
  const [readingId, setReadingId] = useState<string>()

  useEffect(() => {
    const updateReadingSection = () => {
      const { scrollHeight } = document.documentElement
      // The last section can be too short to ever reach the reading line.
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2) {
        setReadingId(sectionIds.at(-1))
        return
      }
      setReadingId(
        sectionIds.findLast((id) => {
          const section = document.getElementById(id)
          return section !== null && section.getBoundingClientRect().top <= READING_LINE_PX
        }),
      )
    }
    updateReadingSection()
    window.addEventListener('scroll', updateReadingSection, { passive: true })
    window.addEventListener('resize', updateReadingSection)
    return () => {
      window.removeEventListener('scroll', updateReadingSection)
      window.removeEventListener('resize', updateReadingSection)
    }
  }, [sectionIds])

  return readingId
}
