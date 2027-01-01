import type { ReactNode } from 'react'

type PlateProps = {
  index: string
  title: string
  note: string
  hint: string
  stage: ReactNode
  controls?: ReactNode
  readout?: ReactNode
}

export default function Plate({ index, title, note, hint, stage, controls, readout }: PlateProps) {
  return (
    <article className="plate">
      <div className="plate__head">
        <span className="plate__num mono">{index}</span>
        <h3 className="plate__title">{title}</h3>
        {readout ? <p className="plate__read mono">{readout}</p> : null}
      </div>
      <p className="plate__note">{note}</p>
      <div className="plate__stage">{stage}</div>
      <div className="plate__foot">
        <p className="plate__hint" id={`lab-hint-${index}`}>
          {hint}
        </p>
        {controls ? <div className="plate__controls">{controls}</div> : null}
      </div>
    </article>
  )
}
