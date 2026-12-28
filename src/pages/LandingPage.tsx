import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

export function LandingPage() {
  const location = useLocation();

  useEffect(() => {
    document.title = 'EcoGuard AI — Smarter Infrastructure. Sustainable Cities.';
  }, []);

  useEffect(() => {
    if (location.hash === '#about') {
      const el = document.getElementById('about');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar maxWidthClass="max-w-[1200px]" />

      <main className="flex-1">
        {/* Main Hero Section */}
        <section className="max-w-[1200px] mx-auto px-page-margin py-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col items-start gap-6">
              <span
                role="status"
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-teal-soft border border-brand-teal/20 text-brand-teal-deep"
              >
                <span className="material-symbols-outlined text-[15px] text-brand-teal" aria-hidden="true">
                  public
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider">
                  Pune Metropolitan GIS Intelligence
                </span>
              </span>

              <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-brand-navy text-balance">
                Smarter Infrastructure. Sustainable Cities.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Understand environmental vulnerability, explore geographical insights and assess
                the potential impact of data-centre development across Pune.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/explore"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary shadow-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">Explore Pune</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="bg-light-surface border border-light-outline-variant/80 rounded-md p-3 shadow-card">
                <img
                  src="/assets/pune-hero-map.jpg"
                  alt="Minimalist cartographic map of Pune showing the Mula-Mutha river basin, road corridors, and green space polygons"
                  className="w-full h-[360px] object-cover rounded"
                />
                <figcaption className="pt-3 px-1 flex items-center justify-between gap-4 border-t border-light-surface-variant/70 mt-3">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    18.5204° N, 73.8567° E • Pune, Maharashtra
                  </span>
                  <span className="font-label text-label-sm text-brand-teal-deep">
                    Basin &amp; Corridor View
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Platform Introduction */}
        <section
          id="about"
          className="border-t border-light-surface-variant bg-light-surface-container-low"
        >
          <div className="max-w-[1200px] mx-auto px-page-margin py-section">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-brand-teal-deep">
                  Analytical Overview
                </span>
                <h2 className="font-headline text-headline-lg text-brand-navy text-balance">
                  Environmental clarity before infrastructure commitment.
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  EcoGuard AI brings together hydrological, climatic, and urban growth datasets
                  into a single geographical workspace—helping environmental officers, urban
                  planners, and infrastructure teams evaluate where digital infrastructure fits
                  responsibly.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
                <Link
                  to="/explore"
                  className="bg-light-surface border border-light-outline-variant/80 hover:border-env-water/60 rounded-md p-gutter-lg shadow-card flex flex-col gap-3 h-full transition-colors duration-state-change"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded bg-env-water-soft text-env-water inline-flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        water_drop
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-env-water-deep">Hydrology &amp; Heat</span>
                  </div>
                  <h3 className="font-title text-title-md text-brand-navy">
                    Groundwater &amp; Climate
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Inspect monitoring station depths, seasonal rainfall patterns, and localized
                    urban heat baselines across Pune&apos;s watersheds.
                  </p>
                </Link>

                <Link
                  to="/explore"
                  className="bg-light-surface border border-light-outline-variant/80 hover:border-env-vegetation/60 rounded-md p-gutter-lg shadow-card flex flex-col gap-3 h-full transition-colors duration-state-change"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded bg-env-vegetation-soft text-env-vegetation inline-flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        park
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-env-vegetation-deep">Ecology &amp; Urban</span>
                  </div>
                  <h3 className="font-title text-title-md text-brand-navy">
                    Population &amp; Green Cover
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Overlay ward-level population density, urban expansion corridors, and
                    protected parks to understand community exposure.
                  </p>
                </Link>

                <Link
                  to="/simulation"
                  className="bg-light-surface border border-light-outline-variant/80 hover:border-env-climate/70 rounded-md p-gutter-lg shadow-card flex flex-col gap-3 h-full transition-colors duration-state-change"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded bg-env-climate-soft text-env-climate inline-flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        science
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-env-climate-deep">Scenario Model</span>
                  </div>
                  <h3 className="font-title text-title-md text-brand-navy">
                    What-if Scenario Modelling
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Test proposed facility capacity, cooling technology, and water demand against
                    existing local environmental baselines.
                  </p>
                </Link>

                <Link
                  to="/compare"
                  className="bg-light-surface border border-light-outline-variant/80 hover:border-env-community/60 rounded-md p-gutter-lg shadow-card flex flex-col gap-3 h-full transition-colors duration-state-change"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded bg-env-community-soft text-env-community inline-flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        compare_arrows
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-env-community-deep">Site Screening</span>
                  </div>
                  <h3 className="font-title text-title-md text-brand-navy">
                    Multi-site Comparison
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Compare candidate locations side by side across groundwater stress, heat
                    vulnerability, and green-space availability.
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-light-surface-variant bg-light-background">
        <div className="max-w-[1200px] mx-auto px-page-margin py-6 flex flex-wrap items-center justify-between gap-4">
          <p className="font-body text-body-md text-light-on-surface-variant">
            EcoGuard AI • Environmental Intelligence Prototype for Pune, Maharashtra
          </p>
          <p className="font-mono text-[11px] text-light-on-surface-variant">
            Illustrative spatial &amp; environmental datasets for planning exploration
          </p>
        </div>
      </footer>
    </div>
  );
}
