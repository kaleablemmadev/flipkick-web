import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import Nav from '@/components/Nav';
import Backdrop from '@/components/Backdrop';
import './globals.css';

export const metadata: Metadata = { title: 'Flipkick', description: 'Fantasy Premier League, reimagined.' };
export const viewport: Viewport = { themeColor: '#070a14' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <Backdrop />
        <Nav />
        <main id="main" className="page">{children}</main>
      </body>
    </html>
  );
}
