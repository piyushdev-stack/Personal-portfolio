import type { Metadata, Viewport } from 'next'
import AppShell from '../components/AppShell'
import '../styles.css'

export const metadata: Metadata = {
  title: 'Piyush Thakur — Software Engineer',
  description: 'Piyush Thakur — Software Engineer, FinTech builder and product thinker.',
}

export const viewport: Viewport = {
  themeColor: '#f4f6f8',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><AppShell>{children}</AppShell></body>
    </html>
  )
}
