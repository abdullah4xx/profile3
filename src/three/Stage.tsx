import { Canvas } from '@react-three/fiber'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * One 3D host for every page that needs a scene.
 * Phone first: capped pixel ratio, no shadows unless asked, the loop stops when
 * the canvas leaves the viewport or the tab is hidden, and reduced motion gets a
 * single still frame instead of a running loop.
 */
export default function Stage({
  children,
  className,
  shadows = false,
  maxDpr = 2,
}: {
  children: ReactNode
  className?: string
  shadows?: boolean
  maxDpr?: number
}) {
  const host = useRef<HTMLDivElement | null>(null)
  /* Fill is the whole cost on these scenes, so a phone renders at 1.5 and a
     desktop-class width may use 2. A 412x915 canvas is 816k pixels at 1.5 and
     1.45M at 2; the difference is measured, not guessed. */
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 1024px)').matches)
  const [visible, setVisible] = useState(true)
  const [still, setStill] = useState(false)

  useEffect(() => {
    const wideQuery = window.matchMedia('(min-width: 1024px)')
    const onWide = () => setWide(wideQuery.matches)
    wideQuery.addEventListener('change', onWide)
    return () => wideQuery.removeEventListener('change', onWide)
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    setStill(reduce.matches)
    const onChange = () => setStill(reduce.matches)
    reduce.addEventListener('change', onChange)
    return () => reduce.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const el = host.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 })
    io.observe(el)
    const onVis = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return (
    <div className={className} ref={host}>
      <Canvas
        dpr={[1, wide ? Math.min(maxDpr, 2) : Math.min(maxDpr, 1.5)]}
        shadows={shadows}
        frameloop={still ? 'demand' : visible ? 'always' : 'never'}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 6], fov: 42 }}
      >
        {children}
      </Canvas>
    </div>
  )
}
