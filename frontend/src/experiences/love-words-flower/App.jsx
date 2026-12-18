import { useCallback, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import languages from './utils/languageData.json'
import { loadFonts } from './utils/fonts'
import { buildAtlas } from './utils/textAtlas'
import { buildFlower } from './utils/petalCoordinates'
import Experience from './components/Experience'
import ExperienceChrome, { CHROME_ICONS } from '../../components/ExperienceChrome'
import './styles.css'

const ORBIT_HINTS = [
  { icon: 'orbit', label: 'Drag to orbit' },
  { icon: 'zoom', label: 'Scroll to zoom' },
]

export default function LoveWordsFlowerExperience() {
  const [data, setData] = useState(null)
  const [playId, setPlayId] = useState(0)
  const [free, setFree] = useState(false)
  const [interacted, setInteracted] = useState(false)
  const [dragging, setDragging] = useState(false)

  const handleReplay = useCallback(() => {
    setFree(false)
    setInteracted(false)
    setPlayId((n) => n + 1)
  }, [])

  useEffect(() => {
    let active = true
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.title = 'The Language of Love · For Sreeparna'

    loadFonts().then((stacks) => {
      if (!active) return
      const atlas = buildAtlas(languages, stacks)
      const small = Math.min(window.innerWidth, window.innerHeight) < 700
      const t0 = performance.now()
      const flower = buildFlower(atlas.entries, { density: small ? 0.6 : 1 })
      console.info(`[flower] ${flower.count} sentences · ${flower.languages} languages · ${(performance.now() - t0) | 0} ms`)
      setData({ atlas, flower })
    })
    const onKey = (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code === 'KeyR' || e.key === 'r' || e.key === 'R') handleReplay()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      active = false
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [handleReplay])

  useEffect(() => {
    if (!free) {
      setDragging(false)
      return
    }
    let start = null
    const onDown = (e) => {
      if (e.target.closest?.('.exp-chrome')) return
      setDragging(true)
      start = { x: e.clientX, y: e.clientY }
    }
    const onMove = (e) => {
      if (!start) return
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) {
        setInteracted(true)
      }
    }
    const onUp = () => {
      setDragging(false)
      start = null
    }
    const onWheel = () => setInteracted(true)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('wheel', onWheel)
    }
  }, [free])

  return (
    <div className={`flower-shell ${free ? 'flower-shell--free' : ''} ${dragging ? 'flower-shell--dragging' : ''}`}>
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{ fov: 38, near: 0.05, far: 250, position: [3, 2, 4] }}
      >
        {data && (
          <Experience
            key={playId}
            atlas={data.atlas}
            flower={data.flower}
            playId={playId}
            onFreeChange={setFree}
          />
        )}
      </Canvas>
      <ExperienceChrome
        actions={[
          {
            id: 'replay',
            label: 'Replay',
            shortcut: 'R',
            title: 'Replay bloom (R)',
            icon: CHROME_ICONS.replay,
            onClick: handleReplay,
          },
        ]}
        hints={ORBIT_HINTS}
        hintsVisible={free && !interacted}
      />
    </div>
  )
}
