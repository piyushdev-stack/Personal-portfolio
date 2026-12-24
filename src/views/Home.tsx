'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { siJavascript, siNextdotjs, siNodedotjs, siPostgresql, siReact, siSolidity, siTailwindcss, siTypescript } from 'simple-icons'

const rotatingWords = ['focused', 'fantastic', 'fun', 'interactive', 'amazing']
const techStack = [siTypescript, siJavascript, siNextdotjs, siReact, siNodedotjs, siSolidity, siTailwindcss, siPostgresql]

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

export default function Home() {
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
            <Link className="primary-button" href="/projects">Explore my work <ChevronRight size={20} /></Link>
            <Link className="text-link" href="/contact">Let&apos;s talk <ArrowUpRight size={17} /></Link>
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

