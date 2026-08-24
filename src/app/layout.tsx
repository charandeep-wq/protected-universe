import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://protected-universe.vercel.app'),
  title: {
    default: 'Protected Universe - Private Personal Cloud Storage & Notes',
    template: '%s | Protected Universe',
  },
  description:
    'Protected Universe is a secure personal cloud storage web application. Store, organize, search, and preview your files, images, PDFs, and notes safely from any device.',
  keywords: [
    'Protected Universe',
    'Protected World',
    'protected universe',
    'protected world',
    'private cloud storage',
    'personal cloud vault',
    'secure file storage',
    'online notes manager',
    'encrypted storage web app',
  ],
  authors: [{ name: 'Protected Universe Team' }],
  creator: 'Protected Universe',
  publisher: 'Protected Universe',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://protected-universe.vercel.app',
    title: 'Protected Universe - Private Personal Cloud Storage & Notes',
    description:
      'Store, organize, search, and preview your personal files, images, PDFs, and notes safely from any device.',
    siteName: 'Protected Universe',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Protected Universe - Private Personal Cloud Storage',
    description:
      'Store, organize, search, and preview your personal files, images, PDFs, and notes safely.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-[#0b0f19] text-slate-100" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
