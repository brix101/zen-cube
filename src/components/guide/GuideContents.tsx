import { ChevronDownIcon } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

/** One line in the table of contents of a guide page. The id is the section's anchor. */
export interface GuideContentsEntry {
  id: string
  title: string
  number?: number
  /** Where the reader is, such as "Step 3 of 8". */
  position?: string
  /** Set for a subsection: the id of the section it belongs to. */
  parentId?: string
}

interface GuideContentsProps {
  entries: readonly GuideContentsEntry[]
  /** Id of the section being read. */
  readingId?: string
}

/** Table of contents beside a guide page. Subsections show only for the section being read. Wide screens only. */
export function GuideContentsSidebar({ entries, readingId }: GuideContentsProps) {
  const reading = entries.find(({ id }) => id === readingId)
  const openSectionId = reading?.parentId ?? reading?.id
  return (
    <nav
      aria-label="Contents"
      className="sticky top-6 hidden max-h-[calc(100svh-3rem)] self-start overflow-y-auto lg:block"
    >
      <ul className="text-sm">
        {entries
          .filter(({ parentId }) => !parentId || parentId === openSectionId)
          .map(({ id, title, number, parentId }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={id === readingId ? 'location' : undefined}
                className="flex gap-2 rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:text-foreground aria-[current]:bg-muted aria-[current]:font-medium aria-[current]:text-foreground"
              >
                <span className={parentId ? 'w-5 shrink-0' : 'w-3 shrink-0 tabular-nums'}>{number}</span>
                {title}
              </a>
            </li>
          ))}
      </ul>
    </nav>
  )
}

/** Bar that stays at the top on small screens, showing the current section and a menu to jump to another. */
export function GuideContentsBar({ entries, readingId }: GuideContentsProps) {
  const reading = entries.find(({ id }) => id === readingId)
  return (
    <nav aria-label="Contents" className="sticky top-0 z-10 border-b bg-background lg:hidden">
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger className="flex h-11 w-full items-center gap-2 px-4 text-left text-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset">
          {reading?.position && (
            <span className="shrink-0 text-muted-foreground tabular-nums">{reading.position}</span>
          )}
          <span className="min-w-0 flex-1 truncate font-medium">{reading?.title ?? 'Contents'}</span>
          <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="w-[calc(var(--anchor-width)-1rem)]">
          {entries.map(({ id, title, number, parentId }) => (
            <DropdownMenuItem
              key={id}
              render={<a href={`#${id}`} aria-current={id === readingId ? 'location' : undefined} />}
              className="gap-3 px-3 aria-[current]:font-medium pointer-coarse:py-2.5"
            >
              <span className={parentId ? 'w-6' : 'w-3 text-muted-foreground tabular-nums'}>{number}</span>
              {title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  )
}
