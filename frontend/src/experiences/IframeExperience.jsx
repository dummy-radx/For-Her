import { useEffect } from 'react'
import ExperienceChrome from '../components/ExperienceChrome'

export default function IframeExperience({ src, title, hint }) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.title = `${title} · For Sreeparna`
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [title])

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#040407' }}>
      <iframe
        src={src}
        title={title}
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block',
          background: '#040407',
        }}
        allow="fullscreen"
      />
      <ExperienceChrome title={title} hint={hint} />
    </div>
  )
}
