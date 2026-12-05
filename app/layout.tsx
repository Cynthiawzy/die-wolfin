import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Playfair_Display, Inter, Italiana } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

// Dedicated to the "atelier.dollmoire" wordmark only — a more artistic,
// fashion-house display face than the Playfair Display used for every
// other heading on the site, per the client's request for something more
// distinctive specifically for the brand name.
const italiana = Italiana({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-italiana',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'atelier.dollmoire — Enter the Atelier',
  description:
    'atelier.dollmoire is a dark, high-fashion house. Step through the doors into the closet and the shop. Considered couture, leather, lace, and rare archive pieces.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0b0b0b',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`bg-background ${playfair.variable} ${inter.variable} ${italiana.variable}`}
    >
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
