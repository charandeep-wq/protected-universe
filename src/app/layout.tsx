import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Protected Universe - Private Personal Cloud Storage',
  description: 'Production-quality personal cloud storage system for files, images, PDFs, and notes.',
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
