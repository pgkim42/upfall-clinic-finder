import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link className="site-header__brand" href="/">
          업폴 데모클리닉
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
