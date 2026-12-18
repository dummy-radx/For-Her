import { useCallback, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene'
import ExperienceChrome, { CHROME_ICONS } from '../../components/ExperienceChrome'
import './styles.css'

/*
  Portrait 1080×1920 stage, always rendered at exactly that resolution (scaled to fit the window).
  Hidden keys:  E export MP4 (30 fps)   R restart   Space pause   F fullscreen
  URL:  ?t=21 freeze at 21 s    ?q=0.5 particle density (1 = full)
*/
function useStage() {
  const calc = () => {
    let h = window.innerHeight, w = (h * 9) / 16
    if (w > window.innerWidth) { w = window.innerWidth; h = (w * 16) / 9 }
    return { w: Math.floor(w), h: Math.floor(h), dpr: 1920 / Math.floor(h) }
  }
  const [s, set] = useState(calc)
  useEffect(() => {
    const on = () => set(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return s
}

export default function ParticleRoseBouquetExperience() {
  const stage = useStage()
  const q = new URLSearchParams(window.location.search)
  const density = q.has('q') ? Number(q.get('q')) : 1
  const [playId, setPlayId] = useState(0)
  const [paused, setPaused] = useState(false)
  const [exportReq, setExportReq] = useState(null)
  const [progress, setProgress] = useState(null)

  const togglePause = useCallback(() => setPaused((p) => !p), [])
  const handleReplay = useCallback(() => {
    setPaused(false)
    setPlayId((n) => n + 1)
  }, [])
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen?.()
  }, [])

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.title = 'A Bouquet of 50 Sunflowers · For Sreeparna'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    const on = (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); togglePause() }
      else if (e.code === 'KeyR' || e.key === 'r' || e.key === 'R') handleReplay()
      else if (e.code === 'KeyF' || e.key === 'f' || e.key === 'F') toggleFullscreen()
      else if ((e.code === 'KeyE' || e.key === 'e' || e.key === 'E') && progress === null) { setProgress(0); setExportReq({ fps: q.has('xfps') ? Number(q.get('xfps')) : e.shiftKey ? 60 : 30, id: Date.now() }) }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [progress, togglePause, handleReplay, toggleFullscreen])

  return (
    <div className="bouquet-shell">
      <div className="stage">
        <div className="bouquet-canvas-wrap" style={{ width: stage.w, height: stage.h }}>
          <Canvas
            dpr={stage.dpr}
            gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
            camera={{ fov: 38, near: 0.1, far: 200, position: [0, 1, 30] }}
          >
            <Scene
              key={playId}
              density={density}
              playId={playId}
              paused={paused}
              exportRequest={exportReq}
              onExportProgress={setProgress}
              onStats={(s) => { window.__bouquetStats = s; console.info('[bouquet]', s.roses + s.foliage + s.dust, 'particles', s) }}
            />
          </Canvas>
        </div>
        {progress !== null && <div className="progress" style={{ transform: `scaleX(${progress})` }} />}
      </div>
      <ExperienceChrome
        actions={[
          {
            id: 'pause',
            label: paused ? 'Resume' : 'Pause',
            shortcut: 'Space',
            title: paused ? 'Resume bloom (Space)' : 'Pause bloom (Space)',
            pressed: paused,
            icon: paused ? CHROME_ICONS.play : CHROME_ICONS.pause,
            onClick: togglePause,
          },
          {
            id: 'replay',
            label: 'Replay',
            shortcut: 'R',
            title: 'Replay bloom (R)',
            icon: CHROME_ICONS.replay,
            onClick: handleReplay,
          },
          {
            id: 'fullscreen',
            label: 'Fullscreen',
            ariaLabel: 'Toggle fullscreen',
            title: 'Fullscreen (F)',
            iconOnly: true,
            icon: CHROME_ICONS.fullscreen,
            onClick: toggleFullscreen,
          },
        ]}
      />
    </div>
  )
}
