import { useEffect } from 'react'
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
  useEffect(() => {
    document.title = 'For Sreeparna · A Love Letter in Five Worlds'
    document.body.style.overflow = ''
  }, [])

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
          <p className="hero-bengali" lang="bn">
            আমি তোমায় ভালোবাসি
          </p>
          <div className="hero-divider" aria-hidden="true">
            <span />
            <i>✦</i>
            <span />
          </div>
        </header>

        <section className="letter-section" aria-label="A love letter for Sreeparna">
          <article className="letter-card">
            <div className="letter-corner letter-corner--tl" aria-hidden="true" />
            <div className="letter-corner letter-corner--tr" aria-hidden="true" />
            <div className="letter-corner letter-corner--bl" aria-hidden="true" />
            <div className="letter-corner letter-corner--br" aria-hidden="true" />

            <p className="letter-salutation">My dearest Sreeparna,</p>

            <div className="letter-body">
              <p>
                Sometimes plain words feel too small for the way you light up my world. You have
                this effortless way of turning ordinary hours into places I never want to leave —
                a laugh that softens the heaviest days, a warmth that feels like coming home, and
                a kindness that makes everything around you bloom a little brighter.
              </p>

              <p>
                So I gathered five small worlds and kept them here for you, all under one midnight
                sky. There is a quiet valley where flowers dream and fireflies drift through the
                dusk; a single rose woven out of <em>“I love you”</em> in a hundred and seventeen
                languages — because even one lifetime and one tongue will never be enough to tell
                you; four thousand birds gathering into a beating heart; a bouquet of thirty-six
                roses that will never wilt; and one tree that lives through every season, the way
                I want to live through every season with you.
              </p>

              <p>
                Whenever you miss me, whenever the world feels loud, or whenever you just want to
                watch something pretty unfold in the dark, come back here. Every petal, every
                spark of light, and every line of this little corner of the internet is yours.
              </p>
            </div>

            <footer className="letter-closing">
              <p className="letter-signoff">Always yours, in every season and every language,</p>
              <p className="letter-signature">Yours forever ♥</p>
            </footer>
          </article>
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
