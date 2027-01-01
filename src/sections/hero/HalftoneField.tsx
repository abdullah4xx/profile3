import { useEffect, useRef } from 'react'
import { createHalftone, type Halftone } from './halftone'

export default function HalftoneField({ rest }: { rest: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const engineRef = useRef<Halftone | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const engine = createHalftone(canvas)
    engineRef.current = engine
    return () => {
      engine.destroy()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    engineRef.current?.setRest(rest)
  }, [rest])

  return <canvas className="hero__field" ref={canvasRef} aria-hidden="true" />
}
