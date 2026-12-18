import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AmbientParticles from '../components/AmbientParticles'
import './HomePage.css'

const WORLDS = [
  {
    id: '01',
    to: '/garden',
    title: 'Her Garden',
    subtitle: 'Where flowers dream',
    description:
      'A sunlit valley that drifts into firefly twilight — wander the path, listen to the wind, and tap any flower to linger beside it.',
    meta: '3D Valley · Ambient Sound · Interactive',
    accent: 'rgba(134, 214, 178, 0.22)',
    borderAccent: 'rgba(155, 232, 198, 0.42)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 21V11" />
        <path d="M12 11C9.5 11 7.5 9 7.5 6.5S9.5 3 12 3s4.5 1 4.5 3.5S14.5 11 12 11Z" />
        <path d="M12 15c-3 0-5.5-1.6-6.5-4.5 2.8-.2 5 1.1 6.5 4.5Z" />
        <path d="M12 16.5c3 0 5.5-1.6 6.5-4.5-2.8-.2-5 1.1-6.5 4.5Z" />
      </svg>
    ),
  },
  {
    id: '02',
    to: '/language-of-love',
    title: 'The Language of Love',
    subtitle: '117 tongues, one blooming peony',
    description:
      'Twenty-three thousand whispers of "I love you" gather out of the dark, rise on a glowing stem, and open into a rose above a midnight mirror.',
    meta: '23,000 Sentences · 117 Scripts · GLSL',
    accent: 'rgba(255, 58, 94, 0.24)',
    borderAccent: 'rgba(255, 118, 146, 0.46)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3c2.2 2.4 3.5 5 3.5 7.5a3.5 3.5 0 1 1-7 0C8.5 8 9.8 5.4 12 3Z" />
        <path d="M12 14c-4.5 0-7.5-2.5-7.5-6 3 .5 5.4 2.2 7.5 6Z" />
        <path d="M12 14c4.5 0 7.5-2.5 7.5-6-3 .5-5.4 2.2-7.5 6Z" />
        <path d="M12 14v7" />
      </svg>
    ),
  },
  {
    id: '03',
    to: '/heart',
    title: '4,000 Birds, One Heart',
    subtitle: 'A constellation of wings',
    description:
      'Four thousand wireframe birds take flight and dissolve into 460,000 points of light, spelling love across a luminous beating heart.',
    meta: '460,000 Particles · 117 Languages',
    accent: 'rgba(255, 42, 67, 0.24)',
    borderAccent: 'rgba(255, 92, 114, 0.48)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20.5s-7.5-4.7-9.2-9.2C1.5 7.9 4 4.5 7.4 4.5c2 0 3.6 1.1 4.6 2.6 1-1.5 2.6-2.6 4.6-2.6 3.4 0 5.9 3.4 4.6 6.8-1.7 4.5-9.2 9.2-9.2 9.2Z" />
      </svg>
    ),
  },
  {
    id: '04',
    to: '/bouquet',
    title: 'A Bouquet of 36 Roses',
    subtitle: 'Starlight folded into petals',
    description:
      'Thirty-six crimson roses unfold from tiny buds over thirty quiet seconds — sculpted entirely from nearly half a million glowing particles.',
    meta: '36 Roses · 460,000 Particles',
    accent: 'rgba(220, 48, 86, 0.24)',
    borderAccent: 'rgba(244, 114, 146, 0.45)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8.5" r="3.5" />
        <circle cx="7.5" cy="11" r="2.6" />
        <circle cx="16.5" cy="11" r="2.6" />
        <path d="M9 13.5 12 21l3-7.5" />
      </svg>
    ),
  },
  {
    id: '05',
    to: '/seasons',
    title: 'One Tree, Four Seasons',
    subtitle: 'Every year, still growing toward you',
    description:
      'Watch a single tree rise from its roots and carry waves of light through winter snow, spring sakura, summer green, and autumn gold.',
    meta: 'Interactive Seasons · Moonlight & Lanterns',
    accent: 'rgba(244, 198, 132, 0.22)',
    borderAccent: 'rgba(246, 214, 156, 0.45)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 21V9" />
        <path d="M12 13 8 9.5" />
        <path d="M12 11.5 16 8.5" />
        <circle cx="12" cy="6.5" r="3.2" />
        <circle cx="7.5" cy="9" r="2.3" />
        <circle cx="16.5" cy="9" r="2.3" />
      </svg>
    ),
  },
]

export default function HomePage() {
  const [letterState, setLetterState] = useState('sealed') // 'sealed' | 'opening' | 'open'

  useEffect(() => {
    document.title = 'For Sreeparna · A Love Letter in Five Worlds'
    document.body.style.overflow = ''
  }, [])

  useEffect(() => {
    if (letterState !== 'opening') return
    const timer = window.setTimeout(() => {
      setLetterState('open')
    }, 820)
    return () => window.clearTimeout(timer)
  }, [letterState])

  const handleOpenLetter = () => {
    if (letterState === 'sealed') {
      setLetterState('opening')
    }
  }

  const handleResealLetter = () => {
    setLetterState('sealed')
  }

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <div className="home-root">
      <div className="home-aurora home-aurora--rose" aria-hidden="true" />
      <div className="home-aurora home-aurora--gold" aria-hidden="true" />
      <AmbientParticles />

      <main className="home-container">
        <header className="hero">
          <p className="hero-eyebrow">A QUIET LITTLE UNIVERSE · KEPT JUST FOR YOU</p>
          <h1 className="hero-title">For Sreeparna</h1>
          <div className="hero-divider" aria-hidden="true">
            <span />
            <i>✦</i>
            <span />
          </div>
        </header>

        <section className="letter-section" aria-label="A love letter for Sreeparna">
          {letterState !== 'open' ? (
            <div className={`envelope-stage envelope-stage--${letterState}`}>
              <button
                type="button"
                className="envelope-button"
                onClick={handleOpenLetter}
                aria-expanded={false}
                aria-label="Break the wax seal to open your love letter"
              >
                <div className="envelope" aria-hidden="true">
                  <div className="envelope-back" />

                  <div className="envelope-sheet">
                    <span className="envelope-sheet-salutation">My dearest Sreeparna,</span>
                    <span className="envelope-sheet-line" />
                    <span className="envelope-sheet-line envelope-sheet-line--mid" />
                    <span className="envelope-sheet-line envelope-sheet-line--short" />
                  </div>

                  <div className="envelope-pocket" />

                  <div className="envelope-flap-wrap">
                    <div className="envelope-flap" />
                  </div>

                  <div className="wax-seal">
                    <div className="wax-seal-ring" />
                    <svg className="wax-seal-heart" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 20.6s-7.4-4.7-9.1-9.1C1.7 8.1 4.2 4.8 7.5 4.8c2 0 3.5 1.1 4.5 2.5 1-1.4 2.5-2.5 4.5-2.5 3.3 0 5.8 3.3 4.6 6.7-1.7 4.4-9.1 9.1-9.1 9.1Z" />
                    </svg>
                  </div>

                  <div className="envelope-label">
                    <span className="envelope-to">For my dearest</span>
                    <span className="envelope-name">Sreeparna</span>
                  </div>
                </div>
              </button>

              <p className="envelope-hint">Tap the seal to open</p>
            </div>
          ) : (
            <article className="letter-card letter-card--revealed">
              <div className="letter-corner letter-corner--tl" aria-hidden="true" />
              <div className="letter-corner letter-corner--tr" aria-hidden="true" />
              <div className="letter-corner letter-corner--bl" aria-hidden="true" />
              <div className="letter-corner letter-corner--br" aria-hidden="true" />

              <p className="letter-salutation">My dearest Sreeparna,</p>

              <div className="letter-body">
                <p>
                  These last ten months with you have honestly been the happiest, warmest, and most
                  special months of my life. Every single day with you reminds me how lucky I am that
                  we found each other. You are my puchu, my cutu, my bubu, my princess, my wifey, and
                  my whole heart. Just hearing your laugh or seeing your smile can turn my entire day
                  around, and loving you feels like the easiest, most natural thing I have ever done.
                </p>

                <p>
                  I also want to say I am truly sorry for the times I made you feel distant by
                  missing the little things that mean so much to you. You deserve to feel adored,
                  heard, and cherished in every tiny detail, never left wondering for even a second.
                  I always try my best to keep you happy, and I promise you that I am going to be
                  better. I want to pay closer attention to all the little things you love, to show
                  up for you in the ways that make your eyes light up, and to never let you feel
                  anything less than completely loved.
                </p>

                <p>
                  Because the truth is, I know in my heart that we are meant to be. Not just for
                  these past ten months, not just for right now, but for forever. So I put together
                  these five little worlds here just for you, my love. A quiet garden where flowers
                  dream, a rose made out of <em>“I love you”</em> in 117 languages, four thousand
                  birds coming together to form a heart, a bouquet of thirty six roses that will
                  never fade, and one tree living through every season, just like I want to spend
                  every season of my life right beside you.
                </p>

                <p>
                  Whenever you miss me, whenever you want to smile, or whenever you just want to be
                  reminded of how deeply you are loved, come right back here. I love you more than
                  words could ever hold, and I will choose you again and again, forever.
                </p>
              </div>

              <footer className="letter-closing">
                <button
                  type="button"
                  className="letter-reseal-btn"
                  onClick={handleResealLetter}
                >
                  Seal again
                </button>
                <div className="letter-closing-sign">
                  <p className="letter-signoff">Always and forever yours,</p>
                  <p className="letter-signature">Yours forever, Ishan ♥</p>
                </div>
              </footer>
            </article>
          )}
        </section>

        <section className="worlds-section" aria-labelledby="worlds-heading">
          <div className="worlds-header">
            <p className="worlds-eyebrow">STEP INSIDE</p>
            <h2 id="worlds-heading" className="worlds-title">
              Five worlds, blooming for you
            </h2>
            <p className="worlds-lead">
              Choose any doorway below — each opens its own interactive 3D world.
            </p>
          </div>

          <div className="worlds-grid">
            {WORLDS.map((world) => (
              <Link
                key={world.id}
                to={world.to}
                className="world-card"
                onMouseMove={handleCardMove}
                style={{
                  '--card-accent': world.accent,
                  '--card-border': world.borderAccent,
                }}
              >
                <div className="world-card-top">
                  <span className="world-num">{world.id}</span>
                  <span className="world-icon" aria-hidden="true">
                    {world.icon}
                  </span>
                </div>

                <div className="world-card-body">
                  <h3 className="world-title">{world.title}</h3>
                  <p className="world-subtitle">{world.subtitle}</p>
                  <p className="world-desc">{world.description}</p>
                </div>

                <div className="world-card-footer">
                  <span className="world-meta">{world.meta}</span>
                  <span className="world-enter">
                    Enter <span aria-hidden="true">→</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <footer className="home-footer">
          <p>Made with all my heart for Sreeparna</p>
        </footer>
      </main>
    </div>
  )
}
