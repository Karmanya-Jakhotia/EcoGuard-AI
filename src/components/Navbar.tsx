import { Link } from 'react-router-dom';

interface NavbarProps {
  maxWidthClass?: 'max-w-[1200px]' | 'max-w-[1440px]';
}

/**
 * Horizontal top navigation bar used exclusively on the EcoGuard AI Homepage.
 */
export function Navbar({ maxWidthClass = 'max-w-[1200px]' }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-light-outline-variant/70 bg-light-background/95 backdrop-blur-sm">
      <div
        className={`${maxWidthClass} mx-auto px-page-margin h-16 flex items-center justify-between gap-6`}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded shrink-0"
        >
          <span className="w-8 h-8 rounded bg-brand-navy text-white inline-flex items-center justify-center shadow-card">
            <span
              className="material-symbols-outlined text-[18px] text-brand-teal-soft"
              aria-hidden="true"
            >
              eco
            </span>
          </span>
          <span className="font-headline text-[22px] leading-none font-semibold text-brand-navy tracking-tight">
            EcoGuard AI
          </span>
        </Link>

        <nav aria-label="Primary horizontal navigation" className="flex items-center gap-5 sm:gap-7">
          <Link
            to="/"
            className="font-label text-label-lg text-brand-navy border-b-2 border-light-primary py-1"
          >
            Home
          </Link>
          <Link
            to="/explore"
            className="hidden sm:inline-block font-label text-label-lg text-light-on-surface-variant hover:text-brand-navy transition-colors duration-state-change py-1"
          >
            Explore
          </Link>
          <Link
            to="/simulation"
            className="hidden md:inline-block font-label text-label-lg text-light-on-surface-variant hover:text-brand-navy transition-colors duration-state-change py-1"
          >
            Simulation
          </Link>
          <Link
            to="/compare"
            className="hidden md:inline-block font-label text-label-lg text-light-on-surface-variant hover:text-brand-navy transition-colors duration-state-change py-1"
          >
            Compare
          </Link>
          <a
            href="#about"
            className="font-label text-label-lg text-light-on-surface-variant hover:text-brand-navy transition-colors duration-state-change py-1"
          >
            About
          </a>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary shadow-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change shrink-0"
          >
            <span className="font-label text-label-lg">Explore Pune</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
