import { useEffect, useRef } from 'react'
import ExperienceChrome from '../components/ExperienceChrome'

export default function IframeExperience({ src, title }) {
  const iframeRef = useRef(null)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.title = `${title} · For Sreeparna`

    const onKeyDown = (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      const isSpace = e.code === 'Space' || e.key === ' '
      const isR = e.code === 'KeyR' || e.key === 'r' || e.key === 'R'
      if (!isSpace && !isR) return
      if (isSpace) e.preventDefault()
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'exp-keydown', code: e.code, key: e.key },
        window.location.origin
      )
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [title])

  const handleLoad = () => {
    iframeRef.current?.contentWindow?.focus()
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#040407' }}>
      <iframe
        ref={iframeRef}
        src={src}
        title={title}
        onLoad={handleLoad}
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block',
          background: '#040407',
        }}
        allow="fullscreen"
      />
      <ExperienceChrome />
    </div>
  )
}
