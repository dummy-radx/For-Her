import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import languages from './utils/languageData.json'
import { loadFonts } from './utils/fonts'
import { buildAtlas } from './utils/textAtlas'
import { buildFlower } from './utils/petalCoordinates'
import Experience from './components/Experience'
import ExperienceChrome from '../../components/ExperienceChrome'
import './styles.css'

// No titles, captions, counts or controls on screen: the sentences are the only text.
// (Press R to replay the growth.)
export default function LoveWordsFlowerExperience() {
  const [data, setData] = useState(null)
  const [playId, setPlayId] = useState(0)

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
    const onKey = (e) => (e.key === 'r' || e.key === 'R') && setPlayId((n) => n + 1)
    window.addEventListener('keydown', onKey)
    return () => {
      active = false
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div className="flower-shell">
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{ fov: 38, near: 0.05, far: 250, position: [3, 2, 4] }}
      >
        {data && <Experience key={playId} atlas={data.atlas} flower={data.flower} playId={playId} />}
      </Canvas>
      <ExperienceChrome
        title="The Language of Love"
        hint="Drag to rotate · Scroll to zoom · Press R to bloom again"
      />
    </div>
  )
}
