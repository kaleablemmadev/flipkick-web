'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const ITEMS: { href: string; label: string; icon: ReactNode }[] = [
  {
    href: '/', label: 'Home',
    icon: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  },
  {
    href: '/reveal', label: 'Play',
    icon: <><rect x="4" y="3" width="16" height="18" rx="3" /><path d="M9 12l2 2 4-4" /></>,
  },
  {
    href: '/communities', label: 'Communities',
    icon: <><circle cx="9" cy="8" r="3.5" /><circle cx="17" cy="9" r="2.5" /><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5M15 20c.3-2 1.7-3.5 3.8-3.7" /></>,
  },
];

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
}

export default function Nav() {
  const pathname = usePathname() ?? '/';
  return (
    <>
      <header className="topnav">
        <Link href="/" className="brand" aria-label="Flipkick home">Flipkick</Link>
        <nav aria-label="Primary" className="topnav-links">
          {ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={`tlink ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <nav aria-label="Primary mobile" className="tabbar">
        {ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} className={`tab ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{item.icon}</svg>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
