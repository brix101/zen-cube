import { Link } from '@tanstack/react-router'
import { MoveGuideDialog } from '@/components/cube/MoveGuideDialog'
import { ThemeToggle } from '@/components/settings/ThemeToggle'

const SITE_LINKS = [
  { to: '/', label: 'Timer' },
  { to: '/guide', label: 'Beginner guide' },
  { to: '/guide/algorithms', label: 'Algorithms' },
] as const

/** Site header of the guide pages, with links to the timer and both guides. Wraps to two rows on phones. */
export function GuideSiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-1 px-4 pt-3 sm:pb-3 lg:px-6">
        <Link to="/" className="text-base font-medium sm:mr-5">
          Zen Cube
        </Link>
        <nav
          aria-label="Site"
          className="order-last -mx-2 flex w-full gap-1 py-2 sm:order-none sm:mx-0 sm:w-auto sm:py-0"
        >
          {SITE_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              className="flex h-8 items-center rounded-md px-2 text-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground pointer-coarse:h-10"
            >
              {label}
            </Link>
          ))}
        </nav>
        <span className="flex-1" />
        <MoveGuideDialog />
        <ThemeToggle />
      </div>
    </header>
  )
}
