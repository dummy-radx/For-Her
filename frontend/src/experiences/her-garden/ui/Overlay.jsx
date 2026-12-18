import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useValley } from '../store'
import { setAmbience } from '../audio/ambience'

const Icon = {
  back: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" /></svg>,
  soundOn: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" /></svg>,
  soundOff: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9.5l5 5M22 9.5l-5 5" fill="none" /></svg>,
  full: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" /></svg>,
  drag: (
    <svg className="cue-icon cue-icon--drag" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M5 12l3-3M5 12l3 3M19 12l-3-3M19 12l-3 3" fill="none" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  ),
  scroll: (
    <svg className="cue-icon cue-icon--scroll" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="7" y="3.5" width="10" height="17" rx="5" fill="none" />
      <line className="cue-scroll-dot" x1="12" y1="7.5" x2="12" y2="11" fill="none" />
    </svg>
  ),
  tap: (
    <svg className="cue-icon cue-icon--tap" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="2.8" />
      <circle className="cue-tap-ring" cx="12" cy="12" r="7.5" fill="none" />
    </svg>
  ),
}

export default function Overlay() {
  const { started, scrolled, focus, sound, set } = useValley()
  const [interacted, setInteracted] = useState(false)
  const toggleSound = () => { setAmbience(!sound); set({ sound: !sound }) }
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())

  useEffect(() => {
    if (!started || interacted) return
    let dragStart = null
    const dismiss = () => setInteracted(true)
    const onDown = (e) => {
      if (e.target.closest?.('.ui')) return
      dragStart = { x: e.clientX, y: e.clientY }
    }
    const onMove = (e) => {
      if (!dragStart) return
      if (Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 18) dismiss()
    }
    const onUp = () => { dragStart = null }
    const onWheel = () => dismiss()
    const onKey = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(e.key)) dismiss()
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
    }
  }, [started, interacted])

  useEffect(() => {
    if (focus) setInteracted(true)
  }, [focus])

  const showCues = started && !interacted && !focus

  return (
    <div className="ui">
      <header className="bar">
        <Link to="/#worlds" className="pill back-home" title="Back to home">
          {Icon.back}<span>Back to home</span>
        </Link>
        <nav>
          <button className="pill icon" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Mute sound' : 'Play sound'} title={sound ? 'Sound on' : 'Sound off'}>
            {sound ? Icon.soundOn : Icon.soundOff}
          </button>
          <button className="pill icon" onClick={toggleFull} aria-label="Fullscreen" title="Fullscreen">{Icon.full}</button>
        </nav>
      </header>

      <div className={`garden-cues ${showCues ? 'on' : ''}`} role="status" aria-live="polite">
        <span className="garden-cue-item">{Icon.drag}<span>Drag to look</span></span>
        <span className="garden-cue-sep" aria-hidden="true">·</span>
        <span className="garden-cue-item">{Icon.scroll}<span>Scroll to wander</span></span>
        <span className="garden-cue-sep" aria-hidden="true">·</span>
        <span className="garden-cue-item">{Icon.tap}<span>Tap a flower</span></span>
      </div>

      {started && (
        <div className="journey" aria-hidden="true">
          <span style={{ transform: `scaleY(${Math.max(0.06, scrolled)})` }} />
        </div>
      )}

      <div className={`focus-card ${focus ? 'on' : ''}`}>
        {focus && (
          <button className="pill" onClick={() => set({ focus: null })}>Return to the path</button>
        )}
      </div>
    </div>
  )
}
