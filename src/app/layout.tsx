import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';

/*
 * Fonts are self-hosted by next/font at build time (no runtime request to
 * Google), subset, preloaded and served with font-display: swap, so text
 * paints immediately and swaps without layout shift. Previously the CSS
 * named these families but nothing ever loaded them, so every visitor got
 * Arial/Georgia fallbacks.
 */
const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});
const serif = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  preload: false,
  variable: '--font-mono',
  display: 'swap',
});

const siteUrl = 'https://official-pam.vercel.app';
const title = 'official_pam — Mechatronics & ML Engineer';
const description =
  'John Pam Emmanuel — final-year Mechatronics Engineering student at FUT Minna, ML/AI engineer and PTDF scholar. Pipeline leak detection, agricultural robotics, RAG and computer vision.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: '%s — official_pam' },
  description,
  applicationName: 'official_pam',
  authors: [{ name: 'John Pam Emmanuel', url: siteUrl }],
  creator: 'John Pam Emmanuel',
  keywords: [
    'John Pam Emmanuel',
    'official_pam',
    'mechatronics engineering',
    'machine learning',
    'artificial intelligence',
    'computer vision',
    'full stack development',
    'Nigeria',
  ],
  alternates: {
    canonical: '/en',
    languages: { en: '/en', de: '/de' },
  },
  openGraph: {
    type: 'website',
    siteName: 'official_pam',
    title,
    description,
    url: siteUrl,
    locale: 'en_GB',
    alternateLocale: ['de_DE'],
    images: [{ url: '/images/pam-portrait.png', alt: 'John Pam Emmanuel' }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    creator: '@official_pam8',
    images: ['/images/pam-portrait.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#000000',
  colorScheme: 'dark light',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>
        {/* Every fresh open starts in dark mode, whatever was saved before
            or the system prefers. Light applies only when the visitor
            toggles it during this session. Set before first paint so
            there is never a flash of light. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{localStorage.removeItem('pam-theme')}catch(e){}var d=document.documentElement;d.dataset.theme='dark';d.style.colorScheme='dark';var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content','#000000')",
          }}
        />
        {children}
      </body>
    </html>
  );
}
