import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Playfair_Display, Inter, Italiana, Pirata_One } from 'next/font/google'
import { CookieConsent } from '@/components/cookie-consent'
import { GA_MEASUREMENT_ID } from '@/lib/analytics'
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

// A readable blackletter face, used sparingly (the Archive carousel's
// product link) to echo the gothic wordmark logo without dropping into
// an unreadable traditional Fraktur.
const pirataOne = Pirata_One({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-pirata',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ATELIER DOLLMOIRE',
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
      className={`bg-background ${playfair.variable} ${inter.variable} ${italiana.variable} ${pirataOne.variable}`}
    >
      <body className="antialiased">
        {GA_MEASUREMENT_ID && (
          <>
            {/* Consent defaults to denied — GDPR requires this set before
                gtag.js itself loads, so it's its own beforeInteractive
                script rather than part of the config call below. The
                cookie banner (rendered after children) flips it to
                granted only once the visitor accepts. */}
            <Script id="ga-consent-default" strategy="beforeInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('consent', 'default', {
                  analytics_storage: 'denied',
                  wait_for_update: 500
                });
                window.gtag = gtag;
              `}
            </Script>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`
                window.gtag('js', new Date());
                window.gtag('config', '${GA_MEASUREMENT_ID}');
              `}
            </Script>
          </>
        )}
        {children}
        {GA_MEASUREMENT_ID && <CookieConsent />}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
