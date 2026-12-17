import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRightIcon } from 'lucide-react'
import { BEGINNER_GUIDE_CONTENTS, BeginnerGuide } from '@/components/guide/BeginnerGuide'
import { GuideArticle } from '@/components/guide/GuideArticle'
import { buttonVariants } from '@/components/ui/button'

export const Route = createFileRoute('/guide/')({ component: BeginnerGuidePage })

function BeginnerGuidePage() {
  return (
    <GuideArticle
      title="How to solve the cube"
      intro="Never solved one before? Start at the top and go slowly. You only need the turns on this page."
      contents={BEGINNER_GUIDE_CONTENTS}
    >
      <BeginnerGuide />
      <section className="mt-16 border-t pt-8">
        <h2 className="text-xl font-medium">Solved it? Get faster</h2>
        <p className="mt-2 text-muted-foreground">
          Practice until you can solve it without looking here. Then learn the
          2-look cases, the first step to a faster solve.
        </p>
        <Link
          to="/guide/algorithms"
          className={buttonVariants({ className: 'mt-4 pointer-coarse:h-10' })}
        >
          See all algorithms <ArrowRightIcon />
        </Link>
      </section>
    </GuideArticle>
  )
}
