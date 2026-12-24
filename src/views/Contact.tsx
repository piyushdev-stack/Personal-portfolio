'use client'

import { motion } from 'framer-motion'
import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react'
import PageIntro from '../components/PageIntro'
import { githubProfileUrl, githubUsername } from '../profile'

export default function Contact() {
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

