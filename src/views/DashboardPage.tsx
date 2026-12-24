import Dashboard from '../Dashboard'
import PageIntro from '../components/PageIntro'

export default function DashboardPage() {
  return (
    <section className="route-page">
      <PageIntro index="03" eyebrow="Dashboard" title="A look at what I’m building." />
      <Dashboard />
    </section>
  )
}

