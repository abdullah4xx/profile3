import { useLocation } from '../lib/router'
import { pages } from '../pages/registry'
import './switcher.css'

export default function Switcher() {
  const { path } = useLocation()
  const clean = path.replace(/\/+$/, '') || '/'
  return (
    <nav className="sw" aria-label="Directions">
      <a className={"sw__i" + (clean === "/" ? " is-on" : "")} href="/">
        <span className="sw__n">0</span>
        <span className="sw__t">Current</span>
      </a>
      {pages.map((p) => (
        <a key={p.id} className={"sw__i" + (clean === p.href ? " is-on" : "")} href={p.href}>
          <span className="sw__n">{p.id.replace('p', '')}</span>
          <span className="sw__t">{p.label}</span>
        </a>
      ))}
    </nav>
  )
}
