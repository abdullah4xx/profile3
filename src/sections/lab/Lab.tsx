import { useI18n } from '../../i18n'
import { copy } from './copy'
import Weight from './Weight'
import Pendulum from './Pendulum'
import Lattice from './Lattice'
import './lab.css'

export default function Lab() {
  const { locale } = useI18n()
  const c = copy[locale] ?? copy.en

  return (
    <section className="lab section" id="lab" aria-labelledby="lab-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="lab-title">{c.title}</h2>
          <span className="count">{c.count}</span>
        </div>

        <p className="lab__lead reveal">{c.lead}</p>

        <div className="lab__grid">
          <div className="lab__wide reveal">
            <Weight index="01" c={c.weight} />
          </div>
          <div className="lab__half reveal">
            <Pendulum index="02" c={c.pendulum} />
          </div>
          <div className="lab__half reveal" style={{ transitionDelay: '90ms' }}>
            <Lattice index="03" c={c.lattice} />
          </div>
        </div>
      </div>
    </section>
  )
}
