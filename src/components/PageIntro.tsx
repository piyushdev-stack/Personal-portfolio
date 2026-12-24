'use client'

import { motion } from 'framer-motion'

export default function PageIntro({ index, eyebrow, title }: { index: string; eyebrow: string; title: string }) {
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

