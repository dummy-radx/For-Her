import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import IframeExperience from './experiences/IframeExperience'

const HerGardenExperience = lazy(() => import('./experiences/her-garden/App'))
const LoveWordsFlowerExperience = lazy(() => import('./experiences/love-words-flower/App'))
const ParticleRoseBouquetExperience = lazy(() => import('./experiences/particle-rose-bouquet/App'))

function WorldFallback() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        background: '#07040a',
        color: 'rgba(255, 236, 240, 0.72)',
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontStyle: 'italic',
        fontSize: '22px',
        letterSpacing: '0.03em',
      }}
    >
      Opening world…
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<WorldFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/garden" element={<HerGardenExperience />} />
          <Route path="/language-of-love" element={<LoveWordsFlowerExperience />} />
          <Route path="/bouquet" element={<ParticleRoseBouquetExperience />} />
          <Route
            path="/heart"
            element={
              <IframeExperience
                src="/experiences/love-heart-td/index.html"
                title="4,000 Birds, One Heart"
                hint="4,000 birds · 460,000 particles · 117 languages"
              />
            }
          />
          <Route
            path="/seasons"
            element={
              <IframeExperience
                src="/experiences/one-tree-four-seasons/index.html"
                title="One Tree, Four Seasons"
                hint="Drag to orbit · Scroll to zoom · Space for next season"
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
