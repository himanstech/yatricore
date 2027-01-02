import { Bricolage_Grotesque, Roboto } from 'next/font/google';
import { SITE_URL, buildJsonLd, buildNextMetadata, getSeoForRoute } from '@/lib/seo';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
});

const homeSeo = getSeoForRoute('home');

export const metadata = {
  metadataBase: new URL(SITE_URL),
  ...buildNextMetadata(homeSeo),
  keywords: [
    'group trips India',
    'weekend getaways',
    'local experiences',
    'things to do India',
    'Yatra by HimansTech',
    'YatraCore',
  ],
};

const jsonLd = buildJsonLd(homeSeo);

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
    <html lang="en" className={`${bricolage.variable} ${roboto.variable}`} data-theme="dark" suppressHydrationWarning>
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
