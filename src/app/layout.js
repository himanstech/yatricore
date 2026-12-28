import { Inter } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'YatraCore — Discover Group Trips, Experiences & Things to Do',
  description:
    'Discover curated group trips, local social experiences, and weekend things to do across India. Transparent pricing with instant booking confirmation.',
  keywords: [
    'group trips India',
    'weekend getaways',
    'local experiences',
    'things to do Mumbai',
    'Delhi',
    'Kolkata',
    'Bengaluru',
    'YatraCore',
  ],
  robots: 'index, follow',
  alternates: {
    canonical: 'https://yatracore.in/',
  },
  openGraph: {
    type: 'website',
    title: 'YatraCore — Discover Group Trips, Experiences & Things to Do',
    description:
      'Book curated group trips, mixers, workshops, and city walks across India.',
    url: 'https://yatracore.in/',
    siteName: 'YatraCore',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'YatraCore',
  url: 'https://yatracore.in/',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <script
          id="json-ld-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
