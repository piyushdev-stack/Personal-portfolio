import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { ArrowUpRight, ChevronRight, Github, Linkedin, Mail, Menu, Moon, Sun, X } from 'lucide-react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import {
  siJavascript,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siReact,
  siSolidity,
  siTailwindcss,
  siTypescript,
} from 'simple-icons'
import Dashboard from './Dashboard'
import { githubProfileUrl, githubUsername } from './profile'

const projects = [
  {
    number: '01',
    eyebrow: 'Web3 / FinTech',
    title: 'Asset Tokenisation',
    text: 'Fractional ownership of real-world assets through blockchain.',
    tags: ['Solidity', 'React', 'Web3.js'],
  },
  {
    number: '02',
    eyebrow: 'FinTech / Smart Contracts',
    title: 'DeFi Lending Protocol',
    text: 'Decentralized lending with dynamic rates and automated risk management.',
    tags: ['Solidity', 'TypeScript', 'Hardhat'],
  },
  {
    number: '03',
    eyebrow: 'Web3 / Commerce',
    title: 'NFT Marketplace',
    text: 'A scalable digital asset marketplace with filtering and royalty support.',
    tags: ['Next.js', 'IPFS', 'PostgreSQL'],
  },
]

const journey = [
  ['2021', 'SDE Intern', 'Learn to build'],
  ['2022', 'Software Engineer', 'Learn to own'],
  ['2023–24', 'MBA + Web3 × FinTech', 'Think beyond code'],
  ['2025', 'Infosys', 'Learn enterprise'],
  ['2026', 'Product × Business', 'Connect the dots'],
]

const rotatingWords = ['focused', 'fantastic', 'fun', 'interactive', 'amazing']
const techStack = [siTypescript, siJavascript, siNextdotjs, siReact, siNodedotjs, siSolidity, siTailwindcss, siPostgresql]
const spotifyTrackUrl = 'https://open.spotify.com/track/07q0QVgO56EorrSGHC48y3'

function SpotifyPlayer() {
  return (
    <aside className="spotify-bar" aria-label="Featured song">
      <div className="spotify-bar-content">
        <iframe
          title="Spotify player: I Was Made For Lovin' You"
          src="https://open.spotify.com/embed/track/07q0QVgO56EorrSGHC48y3"
          width="100%"
          height="80"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        />
        <a href={spotifyTrackUrl} target="_blank" rel="noreferrer">
          Open in Spotify <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </aside>
  )
}

function RotatingWord() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % rotatingWords.length)
    }, 3000)
    return () => window.clearInterval(timer)
  }, [])

  const word = rotatingWords[index]

  return (
    <>
      <span className="sr-only">focused</span>
      <span className="rotating-word" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.span
            key={word}
            className="rotating-word-text"
            initial="hidden"
            animate="visible"
            exit={{
              position: 'absolute',
              left: 0,
              top: 0,
              x: 40,
              y: -40,
              scale: 2,
              opacity: 0,
              filter: 'blur(8px)',
              zIndex: 1,
              transition: { type: 'spring', stiffness: 100, damping: 10 },
            }}
            variants={{
              hidden: { opacity: 0, y: 10 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { type: 'spring', stiffness: 100, damping: 10, staggerChildren: 0.035 },
              },
            }}
          >
            {Array.from(word, (letter, letterIndex) => (
              <motion.span
                className="rotating-letter"
                key={`${letterIndex}-${letter}`}
                variants={{
                  hidden: { opacity: 0, y: 10, filter: 'blur(8px)' },
                  visible: {
                    opacity: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    transition: { type: 'spring', stiffness: 200, damping: 20 },
                  },
                }}
              >
                {letter}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
      </span>
    </>
  )
}

function Navigation({ dark, setDark }: { dark: boolean; setDark: (value: boolean) => void }) {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const links = [
    { label: 'Blog', path: '/blog' },
    { label: 'Projects', path: '/projects' },
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Guestbook', path: '/guestbook' },
    { label: 'Endorsements', path: '/endorsements' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ]

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <motion.nav
      className="nav"
      aria-label="Main navigation"
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setMenuOpen(false)
      }}
    >
      <Link className="brand" to="/" aria-label="Piyush Thakur home">
        <svg className="brand-logo" viewBox="0 0 595 842" aria-hidden="true">
          <defs>
            <clipPath id="brand-hand-clip">
              <path d="M450 203V120H590V280H503Q465 257 450 226Z" />
            </clipPath>
            <mask id="brand-body-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="595" height="842">
              <rect width="595" height="842" fill="white" />
              <path d="M450 203V120H590V280H503Q465 257 450 226Z" fill="black" />
            </mask>
          </defs>
          <image href="/builder-logo.png" width="595" height="842" mask="url(#brand-body-mask)" />
          <motion.g
            className="brand-logo-hand"
            style={{ transformBox: 'view-box', originX: 478 / 595, originY: 245 / 842 }}
            animate={{ rotate: [0, 0, -12, 10, -12, 10, 0, 0] }}
            transition={{ duration: 4, times: [0, 0.45, 0.5, 0.57, 0.65, 0.72, 0.75, 1], repeat: Infinity, ease: 'easeInOut' }}
          >
            <image href="/builder-logo.png" width="595" height="842" clipPath="url(#brand-hand-clip)" />
          </motion.g>
        </svg>
        <strong>Piyush Thakur</strong>
      </Link>
      <div id="nav-links" className={`nav-links${menuOpen ? ' nav-links-open' : ''}`}>
        {links.map(({ label, path }) => {
          const active = location.pathname === path || (path === '/projects' && location.pathname === '/work')
          return <Link key={path} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined} to={path} onClick={() => setMenuOpen(false)}>{label}</Link>
        })}
      </div>
      <div className="nav-actions">
        <button
          className="icon-button"
          type="button"
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-pressed={dark}
          onClick={() => setDark(!dark)}
        >
          {dark ? <Moon size={24} /> : <Sun size={24} />}
        </button>
      </div>
      <button className="icon-button menu-button" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="nav-links" onClick={() => setMenuOpen((open) => !open)}>
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
    </motion.nav>
  )
}

function Footer() {
  return (
    <footer className="footer shell">
      <p>© 2026 Piyush Thakur</p>
      <div>
        <a href="mailto:hello@piyushthakur.com" aria-label="Email"><Mail size={18} /></a>
        <a href="https://linkedin.com/in/piyushthakur" aria-label="LinkedIn"><Linkedin size={18} /></a>
        <a href={githubProfileUrl} aria-label="GitHub"><Github size={18} /></a>
      </div>
    </footer>
  )
}

function PageIntro({ index, eyebrow, title }: { index: string; eyebrow: string; title: string }) {
  return (
    <motion.header
      className="page-intro"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <p>{index} / {eyebrow}</p>
      <h1>{title}</h1>
    </motion.header>
  )
}

function ProjectGrid() {
  return (
    <div className="project-grid route-project-grid">
      {projects.map((project, index) => (
        <motion.article
          className="project-card"
          key={project.title}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 + index * 0.1, duration: 0.65 }}
          whileHover={{ y: -7 }}
        >
          <div className="project-top">
            <span>{project.number}</span>
            <button type="button" aria-label={`View ${project.title}`}><ArrowUpRight size={20} /></button>
          </div>
          <div className={`project-art art-${index + 1}`}>
            <div className="art-orbit" />
            <div className="art-panel"><span /><span /><span /></div>
          </div>
          <p className="eyebrow">{project.eyebrow}</p>
          <h3>{project.title}</h3>
          <p className="project-text">{project.text}</p>
          <div className="tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        </motion.article>
      ))}
    </div>
  )
}

function Home() {
  return (
    <>
      <section className="hero" id="top">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.p className="kicker" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.18 }}>
            Software Engineer · Product Thinker
          </motion.p>
          <motion.h1 initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.18 } } }}>
            <motion.span className="headline-line" variants={{ hidden: { opacity: 0, y: 48 }, visible: { opacity: 1, y: 0, transition: { duration: 0.75 } } }}>
              Building technology.
            </motion.span>
            <motion.span className="headline-line" variants={{ hidden: { opacity: 0, y: 48 }, visible: { opacity: 1, y: 0, transition: { duration: 0.75 } } }}>
              Understanding <em>products.</em>
            </motion.span>
          </motion.h1>
          <motion.p className="intro" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.62 }}>
            I connect engineering with FinTech, Web3 and business strategy—turning complex ideas into <RotatingWord />, useful digital products.
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.78 }}>
            <Link className="primary-button" to="/projects">Explore my work <ChevronRight size={20} /></Link>
            <Link className="text-link" to="/contact">Let&apos;s talk <ArrowUpRight size={17} /></Link>
          </motion.div>
          <motion.div className="hero-tech-stack" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
            <p>Tech stack</p>
            <ul>
              {techStack.map((icon) => (
                <li key={icon.slug} title={icon.title}>
                  <svg viewBox="0 0 24 24" role="img" aria-label={icon.title}>
                    <path d={icon.path} />
                  </svg>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      </section>

      <section className="signal-grid" aria-label="Professional highlights">
        <motion.article className="signal-card signal-wide" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} whileHover={{ y: -6 }}>
          <p className="card-label">My north star</p>
          <h2>Technology should create clarity, not complexity.</h2>
        </motion.article>
        <motion.article className="signal-card metric" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.78 }} whileHover={{ y: -6 }}>
          <strong>5+</strong><p>Years building across web and Web3</p>
        </motion.article>
        <motion.article className="signal-card stack" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.86 }}>
          <p className="card-label">Core stack</p>
          <div>{['React', 'Next.js', 'Node.js', 'Solidity', 'PostgreSQL'].map((item) => <span key={item}>{item}</span>)}</div>
        </motion.article>
      </section>
    </>
  )
}

function Work() {
  return (
    <section className="route-page">
      <PageIntro index="01" eyebrow="Selected work" title="Complex problems, thoughtfully shipped." />
      <ProjectGrid />
    </section>
  )
}

function UpcomingPage({ index, title, description }: { index: string; title: string; description: string }) {
  return (
    <section className="route-page">
      <PageIntro index={index} eyebrow={title} title={title} />
      <div className="empty-page"><p>{description}</p><Link className="text-link" to="/contact">Get in touch <ArrowUpRight size={17} /></Link></div>
    </section>
  )
}

function DashboardPage() {
  return (
    <section className="route-page">
      <PageIntro index="03" eyebrow="Dashboard" title="A look at what I’m building." />
      <Dashboard />
    </section>
  )
}

function About() {
  return (
    <section className="route-page">
      <PageIntro index="02" eyebrow="About" title="Engineering depth. Product perspective." />
      <motion.figure className="about-portrait" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.15 }}>
        <img src="/piyush.jpg" alt="Piyush Thakur" />
        <figcaption>Based in India · Open to meaningful problems</figcaption>
      </motion.figure>
      <div className="timeline">
        {journey.map(([year, role, lesson]) => (
          <motion.article className="timeline-item" key={year} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <time>{year}</time><div><h3>{role}</h3><p>{lesson}</p></div>
          </motion.article>
        ))}
      </div>
      <div className="about-grid route-about-grid">
        {[
          ['Engineering depth', 'Full-stack experience across React, Node.js and blockchain systems.'],
          ['FinTech & Web3', 'Tokenization, DeFi protocols, NFT marketplaces and smart contracts.'],
          ['Business thinking', 'MBA in Business Analytics & FinTech, with a focus on product impact.'],
          ['Leadership', 'Mentoring, technical training and ownership of enterprise initiatives.'],
        ].map(([title, text], index) => (
          <article key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>
        ))}
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="route-page contact-route">
      <PageIntro index="03" eyebrow="Contact" title="Let’s build something that matters." />
      <motion.div className="contact-grid" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <a className="contact-primary" href="mailto:hello@piyushthakur.com">
          <Mail size={24} /><div><span>Email</span><strong>hello@piyushthakur.com</strong></div><ArrowUpRight size={22} />
        </a>
        <a href="https://linkedin.com/in/piyushthakur" target="_blank" rel="noreferrer">
          <Linkedin size={22} /><div><span>LinkedIn</span><strong>piyushthakur</strong></div><ArrowUpRight size={20} />
        </a>
        <a href={githubProfileUrl} target="_blank" rel="noreferrer">
          <Github size={22} /><div><span>GitHub</span><strong>{githubUsername}</strong></div><ArrowUpRight size={20} />
        </a>
      </motion.div>
    </section>
  )
}

function App() {
  const [dark, setDark] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  const location = useLocation()

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  return (
    <main>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
      <Navigation dark={dark} setDark={setDark} />
      <div className="shell">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Work />} />
          <Route path="/projects" element={<Work />} />
          <Route path="/blog" element={<UpcomingPage index="01" title="Blog" description="Posts are coming soon." />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/guestbook" element={<UpcomingPage index="04" title="Guestbook" description="The guestbook is not connected yet. In the meantime, you can get in touch directly." />} />
          <Route path="/endorsements" element={<UpcomingPage index="05" title="Endorsements" description="Endorsements will be added here soon." />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </div>
      <Footer />
      <SpotifyPlayer />
    </main>
  )
}

export default App
