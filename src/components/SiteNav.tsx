'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function SiteNav() {
  const pathname = usePathname();
  const inDirectory = pathname === '/clinics' || pathname.startsWith('/clinics/');
  return (
    <nav aria-label="주요 메뉴">
      <ul className="site-nav">
        <li>
          <Link href="/" aria-current={pathname === '/' ? 'page' : undefined}>지점 검색</Link>
        </li>
        <li>
          <Link href="/clinics" aria-current={inDirectory ? 'page' : undefined}>전체 지점</Link>
        </li>
      </ul>
    </nav>
  );
}
