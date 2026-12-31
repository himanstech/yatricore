import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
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

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('yc_theme');
    document.documentElement.dataset.theme = (t === 'light' || t === 'dark') ? t : 'dark';
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${playfair.variable}`} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <script
          id="json-ld-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
