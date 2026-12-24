'use client'

import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { Footer, Navigation, SpotifyPlayer } from './SiteChrome'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  const pathname = usePathname()

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <main>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
      <Navigation dark={dark} setDark={setDark} />
      <div className="shell">{children}</div>
      <Footer />
      <SpotifyPlayer />
    </main>
  )
}
