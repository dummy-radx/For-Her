import { Link } from 'react-router-dom'
import './ExperienceChrome.css'

export default function ExperienceChrome({ title, hint, theme = 'dark' }) {
  return (
    <div className={`exp-chrome exp-chrome--${theme}`}>
      <Link to="/" className="exp-back-pill" aria-label="Return to Sreeparna's letter">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Back to letter</span>
      </Link>
      {title && <div className="exp-title-tag">{title}</div>}
      {hint && <div className="exp-hint-pill">{hint}</div>}
    </div>
  )
}
