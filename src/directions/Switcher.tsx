import { useLocation } from '../lib/router'
import './switcher.css'

const options = [
  { id: '1', href: '/', label: 'One' },
  { id: '2', href: '/b', label: 'Two' },
  { id: '3', href: '/c', label: 'Three' },
]

export default function Switcher() {
  const { path } = useLocation()
  const current = path.startsWith('/b') ? '/b' : path.startsWith('/c') ? '/c' : '/'
  return (
    <nav className="sw" aria-label="Directions">
      {options.map((o) => (
        <a key={o.id} className={`sw__i${current === o.href ? ' is-on' : ''}`} href={o.href}>
          <span className="sw__n">{o.id}</span>
          <span className="sw__t">{o.label}</span>
        </a>
      ))}
    </nav>
  )
}
