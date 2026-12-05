// Sections shown in the top navigation, in order.
export const NAV = [
  { path: '/projects', label: 'Projects' },
  { path: '/work', label: 'Work' },
  { path: '/writing', label: 'Writing' },
  { path: '/speaking', label: 'Speaking' },
  { path: '/playground', label: 'Playground' },
  { path: '/archive', label: 'Archive' },
  { path: '/about', label: 'About' },
]

const TITLES = {
  '/experience': 'Experience',
  '/skills': 'Skills',
  '/achievements': 'Achievements',
  '/contact': 'Résumé & contact',
}

export function titleFor(pathname) {
  const hit = NAV.find((n) => pathname.startsWith(n.path))
  if (hit) return hit.label
  return Object.entries(TITLES).find(([p]) => pathname.startsWith(p))?.[1]
}
