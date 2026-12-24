'use client'

import { motion } from 'framer-motion'
import PageIntro from '../components/PageIntro'

const journey = [
  ['2021', 'SDE Intern', 'Learn to build'],
  ['2022', 'Software Engineer', 'Learn to own'],
  ['2023–24', 'MBA + Web3 × FinTech', 'Think beyond code'],
  ['2025', 'Infosys', 'Learn enterprise'],
  ['2026', 'Product × Business', 'Connect the dots'],
]

export default function About() {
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

