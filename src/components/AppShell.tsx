import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

interface AppShellProps {
  children: ReactNode;
  activeSiteId?: string;
}

interface SidebarItem {
  key: 'home' | 'explore' | 'location' | 'simulation' | 'compare' | 'about';
  label: string;
  to: string;
  icon: string;
  accentClass: string;
}

/**
 * Vertical sidebar navigation layout used on all EcoGuard AI workspace pages
 * (Explore Pune, Selected Location, What-if Simulation, and Site Comparison).
 */
export function AppShell({ children, activeSiteId }: AppShellProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const path = location.pathname;
  const activeKey: SidebarItem['key'] = path.startsWith('/location')
    ? 'location'
    : path.startsWith('/simulation')
      ? 'simulation'
      : path.startsWith('/compare')
        ? 'compare'
        : path.startsWith('/explore')
          ? 'explore'
          : 'home';

  const navItems: SidebarItem[] = [
    {
      key: 'home',
      label: 'Home',
      to: '/',
      icon: 'home',
      accentClass: 'text-brand-teal',
    },
    {
      key: 'explore',
      label: 'Explore Pune',
      to: '/explore',
      icon: 'map',
      accentClass: 'text-brand-teal',
    },
    {
      key: 'location',
      label: 'Location Details',
      to: `/location/${activeSiteId ?? 'hinjewadi'}`,
      icon: 'location_on',
      accentClass: 'text-env-water',
    },
    {
      key: 'simulation',
      label: 'What-if Simulation',
      to: activeSiteId ? `/simulation?site=${activeSiteId}` : '/simulation',
      icon: 'science',
      accentClass: 'text-env-climate',
    },
    {
      key: 'compare',
      label: 'Site Comparison',
      to: activeSiteId ? `/compare?site1=${activeSiteId}` : '/compare',
      icon: 'compare_arrows',
      accentClass: 'text-env-community',
    },
    {
      key: 'about',
      label: 'About',
      to: '/#about',
      icon: 'info',
      accentClass: 'text-env-vegetation',
    },
  ];

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Workspace vertical navigation" className="flex-1 px-3 py-4 flex flex-col gap-1">
      <span className="px-3 pb-2 font-mono text-[10px] uppercase tracking-widest text-light-on-surface-variant">
        Workspace
      </span>
      {navItems.map((item) => {
        const isActive = activeKey === item.key;
        return (
          <Link
            key={item.key}
            to={item.to}
            onClick={onNavigate}
            aria-current={isActive ? 'page' : undefined}
            className={`group flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-md transition-colors duration-state-change ${
              isActive
                ? 'bg-brand-teal-soft text-brand-navy border-l-2 border-light-primary pl-[10px]'
                : 'text-light-on-surface-variant hover:bg-light-background hover:text-brand-navy'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[18px] transition-colors duration-state-change ${
                isActive ? 'text-light-primary' : `${item.accentClass} opacity-80 group-hover:opacity-100`
              }`}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background">
      {/* Persistent Desktop Vertical Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 xl:w-64 shrink-0 bg-light-surface border-r border-light-outline-variant/80 sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center border-b border-light-surface-variant">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded"
          >
            <span className="w-8 h-8 rounded bg-brand-navy text-white inline-flex items-center justify-center shadow-card shrink-0">
              <span
                className="material-symbols-outlined text-[18px] text-brand-teal-soft"
                aria-hidden="true"
              >
                eco
              </span>
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-[21px] leading-none font-semibold text-brand-navy tracking-tight">
                EcoGuard AI
              </span>
              <span className="font-mono text-[10px] text-light-on-surface-variant mt-0.5">
                Pune GIS Platform
              </span>
            </div>
          </Link>
        </div>

        {renderNavLinks()}

        {/* Subtle Domain Legend & Prototype Footer */}
        <div className="px-5 py-4 border-t border-light-surface-variant flex flex-col gap-2.5">
          <div className="flex items-center gap-2" aria-label="Environmental domain indicators">
            <span className="w-2 h-2 rounded-full bg-env-water" title="Water & Groundwater" />
            <span className="w-2 h-2 rounded-full bg-env-vegetation" title="Vegetation & Ecology" />
            <span className="w-2 h-2 rounded-full bg-env-climate" title="Climate & Temperature" />
            <span className="w-2 h-2 rounded-full bg-env-community" title="Population & Community" />
          </div>
          <p className="font-mono text-[10px] leading-relaxed text-light-on-surface-variant">
            Pune, Maharashtra
            <br />
            Illustrative Demo Data
          </p>
        </div>
      </aside>

      {/* Mobile Compact Header + Slide-down Vertical Drawer (< lg) */}
      <div className="lg:hidden sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant/80">
        <div className="px-4 h-14 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2 text-brand-navy">
            <span className="w-7 h-7 rounded bg-brand-navy text-white inline-flex items-center justify-center">
              <span
                className="material-symbols-outlined text-[16px] text-brand-teal-soft"
                aria-hidden="true"
              >
                eco
              </span>
            </span>
            <span className="font-headline text-[20px] leading-none font-semibold text-brand-navy">
              EcoGuard AI
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle workspace navigation"
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-background text-brand-navy hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-light-surface-variant bg-light-surface shadow-float">
            {renderNavLinks(() => setMobileMenuOpen(false))}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">{children}</div>
    </div>
  );
}
