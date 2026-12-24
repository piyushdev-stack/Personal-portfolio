'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Github, Linkedin, Mail, Menu, Moon, Sun, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { githubProfileUrl } from '../profile'

const spotifyTrackUrl = 'https://open.spotify.com/track/07q0QVgO56EorrSGHC48y3'

export function SpotifyPlayer() {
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

export function Navigation({ dark, setDark }: { dark: boolean; setDark: (value: boolean) => void }) {
  const pathname = usePathname()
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
  }, [pathname])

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
      <Link className="brand" href="/" aria-label="Piyush Thakur home">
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
          const active = pathname === path || (path === '/projects' && pathname === '/work')
          return <Link key={path} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined} href={path} onClick={() => setMenuOpen(false)}>{label}</Link>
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

export function Footer() {
  return (
    <footer className="footer shell">
      <p>© 2026 Piyush Thakur <Link className="footer-studio" href="/studio">Studio sign in</Link></p>
      <div>
        <a href="mailto:hello@piyushthakur.com" aria-label="Email"><Mail size={18} /></a>
        <a href="https://linkedin.com/in/piyushthakur" aria-label="LinkedIn"><Linkedin size={18} /></a>
        <a href={githubProfileUrl} aria-label="GitHub"><Github size={18} /></a>
      </div>
    </footer>
  )
}

