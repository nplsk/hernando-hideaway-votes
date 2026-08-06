import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import assets from './data/assets.json'
import { NameGate } from './components/NameGate'
import { GalleryCard, type GalleryItem } from './components/GalleryCard'
import { Lightbox } from './components/Lightbox'
import { Results } from './components/Results'
import { useVotes, type Category } from './hooks/useVotes'
import { loadVoter, saveVoter, type Voter } from './lib/voter'
import './App.css'

type Tab = Category | 'results'

const TABS: { id: Tab; label: string }[] = [
  { id: 'mockups', label: 'Mockups' },
  { id: 'sketches', label: 'Logo Sketches' },
  { id: 'shirts', label: 'Shirt Colors' },
  { id: 'results', label: 'Results' },
]

function encodeSrc(src: string) {
  return src
    .split('/')
    .map((part, i) => (i === 0 ? part : encodeURIComponent(part)))
    .join('/')
}

export default function App() {
  const [voter, setVoter] = useState<Voter | null>(() => loadVoter())
  const [tab, setTab] = useState<Tab>('mockups')
  const [familyFilter, setFamilyFilter] = useState('All')
  const [styleFilter, setStyleFilter] = useState('All')
  const [active, setActive] = useState<GalleryItem | null>(null)
  const [lightboxNav, setLightboxNav] = useState<GalleryItem[] | null>(null)

  const { votes, myVotes, counts, toggle, loading, error, voters } = useVotes(voter)

  const mockups = useMemo(
    () =>
      (assets.mockups as GalleryItem[]).map((m) => ({
        ...m,
        src: encodeSrc(m.src),
      })),
    [],
  )
  const sketches = useMemo(
    () =>
      (assets.sketches as GalleryItem[]).map((s) => ({
        ...s,
        src: encodeSrc(s.src),
      })),
    [],
  )
  const shirts = useMemo(
    () =>
      (assets.shirts as GalleryItem[]).map((s) => ({
        ...s,
        src: encodeSrc(s.src),
      })),
    [],
  )

  const families = useMemo(
    () => ['All', ...[...new Set(mockups.map((m) => m.family!).filter(Boolean))]],
    [mockups],
  )
  const styles = useMemo(
    () => ['All', ...[...new Set(shirts.map((s) => s.style!).filter(Boolean))]],
    [shirts],
  )

  const filteredMockups = useMemo(
    () =>
      familyFilter === 'All' ? mockups : mockups.filter((m) => m.family === familyFilter),
    [mockups, familyFilter],
  )
  const filteredShirts = useMemo(
    () => (styleFilter === 'All' ? shirts : shirts.filter((s) => s.style === styleFilter)),
    [shirts, styleFilter],
  )

  const allItems = useMemo(
    () => [...mockups, ...sketches, ...shirts],
    [mockups, sketches, shirts],
  )

  const myCount = myVotes.size
  const categoryForActive: Category =
    active?.id.startsWith('sketch-')
      ? 'sketches'
      : active?.id.startsWith('shirt-')
        ? 'shirts'
        : 'mockups'

  const openItem = (item: GalleryItem, navItems?: GalleryItem[]) => {
    setActive(item)
    setLightboxNav(navItems ?? null)
  }

  const closeLightbox = () => {
    setActive(null)
    setLightboxNav(null)
  }

  const lightboxItems =
    lightboxNav ??
    (categoryForActive === 'sketches'
      ? sketches
      : categoryForActive === 'shirts'
        ? filteredShirts
        : filteredMockups)

  if (!voter) {
    return (
      <NameGate
        onJoin={(name) => {
          setVoter(saveVoter(name))
        }}
      />
    )
  }

  return (
    <div className="app">
      <header className="top">
        <div className="top__brand">
          <div className="top__mark" aria-hidden="true">
            <img src="/logo-sketches/Artboard%205.svg" alt="" />
          </div>
          <div>
            <p className="top__eyebrow">Design vote</p>
            <h1>Hernando&apos;s Hideaway</h1>
          </div>
        </div>
        <div className="top__status">
          <span className="top__pill">
            Voting as <strong>{voter.name}</strong>
          </span>
          <span className="top__pill top__pill--soft">
            {myCount} pick{myCount === 1 ? '' : 's'} · {voters.length} voter
            {voters.length === 1 ? '' : 's'}
          </span>
        </div>
      </header>

      <nav className="tabs" aria-label="Gallery sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tabs__btn ${tab === t.id ? 'is-active' : ''}`}
            onClick={() => {
              setTab(t.id)
              closeLightbox()
            }}
          >
            {t.label}
            {t.id !== 'results' && (
              <span className="tabs__count">
                {t.id === 'mockups'
                  ? mockups.length
                  : t.id === 'sketches'
                    ? sketches.length
                    : shirts.length}
              </span>
            )}
          </button>
        ))}
      </nav>

      <main className="main">
        {error && <p className="banner banner--error">Couldn&apos;t sync votes: {error}</p>}
        {loading && <p className="banner">Loading live votes…</p>}

        <AnimatePresence mode="wait">
          {tab === 'mockups' && (
            <motion.section
              key="mockups"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <div className="section-head">
                <div>
                  <h2>Mockups</h2>
                  <p>How the marks look on garment-dyed blanks.</p>
                </div>
                <div className="filters" role="tablist" aria-label="Mockup families">
                  {families.map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`filters__chip ${familyFilter === f ? 'is-active' : ''}`}
                      onClick={() => setFamilyFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid">
                {filteredMockups.map((item) => (
                  <GalleryCard
                    key={item.id}
                    item={item}
                    voted={myVotes.has(item.id)}
                    count={counts.get(item.id) ?? 0}
                    onToggle={() => void toggle(item.id, 'mockups')}
                    onOpen={() => openItem(item)}
                  />
                ))}
              </div>
            </motion.section>
          )}

          {tab === 'sketches' && (
            <motion.section
              key="sketches"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <div className="section-head">
                <div>
                  <h2>Logo sketches</h2>
                  <p>Mark explorations — sun, waves, stamps, and type.</p>
                </div>
              </div>
              <div className="grid grid--sketches">
                {sketches.map((item) => (
                  <GalleryCard
                    key={item.id}
                    item={item}
                    sketch
                    voted={myVotes.has(item.id)}
                    count={counts.get(item.id) ?? 0}
                    onToggle={() => void toggle(item.id, 'sketches')}
                    onOpen={() => openItem(item)}
                  />
                ))}
              </div>
            </motion.section>
          )}

          {tab === 'shirts' && (
            <motion.section
              key="shirts"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <div className="section-head">
                <div>
                  <h2>Shirt colors</h2>
                  <p>Blank colorways across the blank styles we&apos;re considering.</p>
                </div>
                <div className="filters" role="tablist" aria-label="Shirt styles">
                  {styles.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`filters__chip ${styleFilter === s ? 'is-active' : ''}`}
                      onClick={() => setStyleFilter(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid">
                {filteredShirts.map((item) => (
                  <GalleryCard
                    key={item.id}
                    item={item}
                    voted={myVotes.has(item.id)}
                    count={counts.get(item.id) ?? 0}
                    onToggle={() => void toggle(item.id, 'shirts')}
                    onOpen={() => openItem(item)}
                  />
                ))}
              </div>
            </motion.section>
          )}

          {tab === 'results' && (
            <motion.section
              key="results"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <Results
                items={allItems}
                votes={votes}
                counts={counts}
                myVotes={myVotes}
                onOpen={openItem}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="foot">
        <p>Heart as many as you like in each section. Votes update live for everyone.</p>
      </footer>

      <Lightbox
        item={active}
        items={lightboxItems}
        sketch={active?.id.startsWith('sketch-')}
        voted={active ? myVotes.has(active.id) : false}
        count={active ? (counts.get(active.id) ?? 0) : 0}
        onClose={closeLightbox}
        onNavigate={setActive}
        onToggle={() => {
          if (!active) return
          void toggle(active.id, categoryForActive)
        }}
      />
    </div>
  )
}
