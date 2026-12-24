'use client'

import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import PageIntro from '../components/PageIntro'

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

export default function Work() {
  return (
    <section className="route-page">
      <PageIntro index="01" eyebrow="Selected work" title="Complex problems, thoughtfully shipped." />
      <ProjectGrid />
    </section>
  )
}

