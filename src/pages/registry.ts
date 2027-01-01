export type PageId = 'p1' | 'p2' | 'p3' | 'p4' | 'p5' | 'p6'

export const pages: { id: PageId; href: string; label: string }[] = [
  { id: 'p1', href: '/1', label: 'One' },
  { id: 'p2', href: '/2', label: 'Two' },
  { id: 'p3', href: '/3', label: 'Three' },
  { id: 'p4', href: '/4', label: 'Four' },
  { id: 'p5', href: '/5', label: 'Five' },
  { id: 'p6', href: '/6', label: 'Six · all 3D' },
]
