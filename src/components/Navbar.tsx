import { Link } from 'react-router-dom';

interface NavbarProps {
  variant?: 'landing' | 'app';
  maxWidthClass?: 'max-w-[1200px]' | 'max-w-[1440px]';
  activeNav?: 'home' | 'explore' | 'about';
}

export function Navbar({
  variant = 'app',
  maxWidthClass = 'max-w-[1440px]',
  activeNav = 'explore',
}: NavbarProps) {
  const isLanding = variant === 'landing';

  return (
    <header
      className={`sticky top-0 z-30 border-b border-light-surface-variant ${
        isLanding ? 'bg-light-background' : 'bg-light-surface'
      }`}
    >
      <div
        className={`${maxWidthClass} mx-auto px-page-margin h-16 flex items-center justify-between gap-6`}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-light-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded"
        >
          <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              eco
            </span>
          </span>
          <span className="font-headline text-title-md text-light-on-surface tracking-tight">
            EcoGuard AI
          </span>
        </Link>

        {isLanding ? (
          <nav aria-label="Primary navigation" className="flex items-center gap-8">
            <Link
              to="/"
              className="font-label text-label-lg text-light-primary border-b-2 border-light-primary py-1"
            >
              Home
            </Link>
            <a
              href="#about"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change py-1"
            >
              About
            </a>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Explore Pune</span>
            </Link>
          </nav>
        ) : (
          <nav aria-label="Primary navigation" className="flex items-center gap-8">
            <Link
              to="/"
              className={`font-label text-label-lg transition-colors duration-state-change py-1 ${
                activeNav === 'home'
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Home
            </Link>
            <Link
              to="/explore"
              className={`font-label text-label-lg transition-colors duration-state-change py-1 ${
                activeNav === 'explore'
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Explore
            </Link>
            <Link
              to="/#about"
              className={`font-label text-label-lg transition-colors duration-state-change py-1 ${
                activeNav === 'about'
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              About
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
