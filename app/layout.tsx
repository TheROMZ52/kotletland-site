import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/vazirmatn'
import '@fontsource/lalezar'
import '@fontsource-variable/pixelify-sans'
import './globals.css'
import Script from 'next/script'
import { JsonLd } from '@/components/json-ld'
import { SiteShell } from '@/components/site-shell'
import { StatusProvider } from '@/components/status-provider'
import { absoluteUrl, getSiteUrl } from '@/lib/site'
import { serverAddress, siteName, telegramBotUrl, telegramGroupUrl, telegramUrl } from '@/lib/data'

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} | سرور ماینکرفت فارسی`,
    template: `%s | ${siteName}`
  },
  description: 'NexvorDev، سرور ماینکرفت جاوا برای فارسی‌زبان‌ها: آدرس و وضعیت زنده‌ی سرور، اخبار، رنک‌های فروشگاه، رده‌بندی بازیکن‌ها و پشتیبانی. همین حالا وصل شو.',
  keywords: [
    'NexvorDev',
    'NexvorDev Minecraft',
    'سرور ماینکرفت',
    'سرور ماینکرفت فارسی',
    'سرور ماینکرافت',
    'سرور ماینکرفت ایرانی',
    'سرور ماینکرفت جاوا',
    'سرور SMP فارسی',
    'سرور بقا ماینکرفت',
    'آدرس سرور ماینکرفت',
    'وضعیت سرور ماینکرفت',
    'فروشگاه رنک ماینکرفت',
    'قوانین سرور ماینکرفت',
    'Minecraft Java server',
    'Persian Minecraft server',
    'Iranian Minecraft server',
    'Minecraft SMP',
    'Minecraft server IP'
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  verification: { google: 'ynimZ7ZQVADQJdJ0eYxdN-g2f6bg_2DFMbx4QSMCsSg' },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1
    }
  },
  openGraph: {
    type: 'website',
    locale: 'fa_IR',
    url: siteUrl,
    siteName,
    title: `${siteName} | سرور ماینکرفت فارسی`,
    description: 'سرور ماینکرفت جاوا برای فارسی‌زبان‌ها: وضعیت زنده، اخبار، رنک‌ها و رده‌بندی بازیکن‌ها.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: `${siteName}، سرور ماینکرفت فارسی` }]
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteName} | سرور ماینکرفت فارسی`,
    description: 'سرور ماینکرفت جاوا برای فارسی‌زبان‌ها: وضعیت زنده، اخبار، رنک‌ها و رده‌بندی بازیکن‌ها.',
    images: ['/og.png']
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#12091f'
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: siteName,
        alternateName: 'NexvorDev',
        url: siteUrl,
        logo: absoluteUrl('/logo.png'),
        description: 'NexvorDev، سرور ماینکرفت جاوا برای فارسی‌زبان‌ها.',
        sameAs: [telegramUrl, telegramGroupUrl, telegramBotUrl],
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: absoluteUrl('/support'), availableLanguage: ['fa', 'en'] }
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        name: siteName,
        url: siteUrl,
        description: 'وب‌سایت رسمی NexvorDev، سرور ماینکرفت فارسی.',
        inLanguage: 'fa-IR',
        publisher: { '@id': `${siteUrl}/#organization` },
        about: { '@type': 'VideoGame', name: 'Minecraft', gamePlatform: 'PC' }
      },
      {
        '@type': 'GameServer',
        '@id': `${siteUrl}/#server`,
        name: `${siteName} Minecraft Server`,
        url: siteUrl,
        description: `سرور ماینکرفت جاوا، آدرس اتصال: ${serverAddress}`,
        inLanguage: 'fa-IR',
        game: { '@type': 'VideoGame', name: 'Minecraft: Java Edition', gamePlatform: 'PC' },
        provider: { '@id': `${siteUrl}/#organization` }
      }
    ]
  }

  return (
    <html lang="fa-IR" dir="rtl">
      <body>
        <JsonLd data={structuredData} />
        <StatusProvider>
          <SiteShell>{children}</SiteShell>
        </StatusProvider>
        <Script
          src="https://savri.io/script.js"
          data-site-id="e79ff654-f39b-431b-b13e-c7c095b84a88"
          data-api="https://savri.io"
          strategy="lazyOnload"
        />
      </body>
    </html>
  )
}
