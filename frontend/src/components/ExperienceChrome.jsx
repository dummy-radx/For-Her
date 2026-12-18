import { Link } from 'react-router-dom'
import './ExperienceChrome.css'

const HINT_ICONS = {
  drag: (
    <svg className="exp-hint-icon exp-hint-icon--drag" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M5 12l3-3M5 12l3 3M19 12l-3-3M19 12l-3 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.1" fill="currentColor" />
    </svg>
  ),
  orbit: (
    <svg className="exp-hint-icon exp-hint-icon--drag" viewBox="0 0 24 24" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="9" ry="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="36 8" />
      <path d="M18.5 8.8l2 1.2-1.8 1.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </svg>
  ),
  zoom: (
    <svg className="exp-hint-icon exp-hint-icon--scroll" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="7" y="3.5" width="10" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <line className="exp-scroll-dot" x1="12" y1="7.5" x2="12" y2="11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  tap: (
    <svg className="exp-hint-icon exp-hint-icon--tap" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3" fill="currentColor" />
      <circle className="exp-tap-ring" cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  ),
}

export const CHROME_ICONS = {
  replay: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 3v5h5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  pause: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6.5" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" />
      <rect x="13.7" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" />
    </svg>
  ),
  play: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.5 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  ),
  fullscreen: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
}

export default function ExperienceChrome({
  theme = 'dark',
  actions = null,
  hints = null,
  hintsVisible = true,
}) {
  return (
    <div className={`exp-chrome exp-chrome--${theme}`}>
      <Link to="/#worlds" className="exp-back-pill" aria-label="Back to home">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Back to home</span>
      </Link>

      {actions && actions.length > 0 && (
        <div className="exp-actions">
          {actions.map((action) => (
            <button
              key={action.id}
              type="button"
              className={`exp-action-pill ${action.iconOnly ? 'exp-action-pill--icon' : ''}`}
              onClick={(e) => {
                e.currentTarget.blur()
                action.onClick?.(e)
              }}
              aria-label={action.ariaLabel || action.label}
              aria-pressed={action.pressed}
              title={action.title || action.label}
            >
              {action.icon}
              {!action.iconOnly && <span>{action.label}</span>}
              {action.shortcut && <kbd className="exp-kbd">{action.shortcut}</kbd>}
            </button>
          ))}
        </div>
      )}

      {hints && hints.length > 0 && (
        <div
          className={`exp-hint-bar ${hintsVisible ? 'exp-hint-bar--visible' : ''}`}
          role="status"
          aria-live="polite"
        >
          {hints.map((hint, idx) => (
            <span key={hint.label} className="exp-hint-item">
              {idx > 0 && <span className="exp-hint-sep" aria-hidden="true">·</span>}
              {HINT_ICONS[hint.icon]}
              <span>{hint.label}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
