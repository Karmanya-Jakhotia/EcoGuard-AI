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
      <Navbar variant="landing" maxWidthClass="max-w-[1200px]" activeNav="home" />

      <main className="flex-1">
        {/* Main Hero Section */}
        <section className="max-w-[1200px] mx-auto px-page-margin py-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col items-start gap-6">
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  public
                </span>
                <span className="font-label text-label-sm">
                  Pune Metropolitan GIS Intelligence
                </span>
              </span>

              <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
                Smarter Infrastructure. Sustainable Cities.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Understand environmental vulnerability, explore geographical insights and assess
                the potential impact of data-centre development across Pune.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/explore"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">Explore Pune</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="bg-light-surface border border-light-surface-variant rounded-md p-3">
                <img
                  src="/assets/pune-hero-map.jpg"
                  alt="Minimalist cartographic map of Pune showing the Mula-Mutha river basin, road corridors, and green space polygons"
                  className="w-full h-[360px] object-cover rounded"
                />
                <figcaption className="pt-3 px-1 flex items-center justify-between gap-4">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    18.5204° N, 73.8567° E • Pune, Maharashtra
                  </span>
                  <span className="font-label text-label-sm text-light-primary">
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
                <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                  Environmental clarity before infrastructure commitment.
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  EcoGuard AI brings together hydrological, climatic, and urban growth datasets
                  into a single geographical workspace—helping environmental officers, urban
                  planners, and infrastructure teams evaluate where digital infrastructure fits
                  responsibly.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
                <Link
                  to="/explore"
                  className="bg-light-surface border border-light-surface-variant hover:border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-2 h-full transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-light-primary text-[22px]"
                    aria-hidden="true"
                  >
                    water_drop
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    Groundwater &amp; Climate
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Inspect monitoring station depths, seasonal rainfall patterns, and localized
                    urban heat baselines across Pune&apos;s watersheds.
                  </p>
                </Link>

                <Link
                  to="/explore"
                  className="bg-light-surface border border-light-surface-variant hover:border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-2 h-full transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-light-primary text-[22px]"
                    aria-hidden="true"
                  >
                    park
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    Population &amp; Green Cover
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Overlay ward-level population density, urban expansion corridors, and
                    protected parks to understand community exposure.
                  </p>
                </Link>

                <Link
                  to="/simulation"
                  className="bg-light-surface border border-light-surface-variant hover:border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-2 h-full transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-light-primary text-[22px]"
                    aria-hidden="true"
                  >
                    science
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    What-if Scenario Modelling
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Test proposed facility capacity, cooling technology, and water demand against
                    existing local environmental baselines.
                  </p>
                </Link>

                <Link
                  to="/compare"
                  className="bg-light-surface border border-light-surface-variant hover:border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-2 h-full transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-light-primary text-[22px]"
                    aria-hidden="true"
                  >
                    compare_arrows
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">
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
          <p className="font-label text-label-sm text-light-on-surface-variant">
            Illustrative spatial &amp; environmental datasets for planning exploration
          </p>
        </div>
      </footer>
    </div>
  );
}
