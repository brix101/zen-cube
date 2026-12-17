const GUIDE_SOURCES = [
  {
    title: "Rubik's 3x3 Solve Guide (PDF)",
    url: 'https://cdn.shopify.com/s/files/1/0881/0899/0813/files/Rubiks-3x3-Solve-Guide.pdf',
    usage: 'The official guide. The beginner steps follow it, with the white corner turns simplified',
  },
  {
    title: 'SolveTheCube algorithms',
    url: 'https://solvethecube.com/algorithms',
    usage: 'Used to check the case numbers and names for OLL and PLL',
  },
  {
    title: 'World Cube Association regulations, article 12',
    url: 'https://www.worldcubeassociation.org/regulations/#article-12-notation',
    usage: 'The official meaning of the letters',
  },
  {
    title: 'Speedsolving Wiki: CFOP method',
    url: 'https://www.speedsolving.com/wiki/index.php/CFOP_method',
    usage: 'Further reading about F2L, OLL and PLL',
  },
]

/** Where the solving guide content comes from, with links. */
export function GuideSources() {
  return (
    <footer className="mt-16 border-t pt-8 text-sm">
      <h2 className="text-xl font-medium">Sources</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {GUIDE_SOURCES.map(({ title, url, usage }) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-4">
              {title}
            </a>
            <p className="text-muted-foreground">{usage}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-prose text-muted-foreground">
        The pictures and wording are our own. Zen Cube is not connected to
        Rubik’s or the World Cube Association.
      </p>
    </footer>
  )
}
