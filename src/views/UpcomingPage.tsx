import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import PageIntro from '../components/PageIntro'

export default function UpcomingPage({ index, title, description }: { index: string; title: string; description: string }) {
  return (
    <section className="route-page">
      <PageIntro index={index} eyebrow={title} title={title} />
      <div className="empty-page"><p>{description}</p><Link className="text-link" href="/contact">Get in touch <ArrowUpRight size={17} /></Link></div>
    </section>
  )
}

