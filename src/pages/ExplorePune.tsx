import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import {
  PuneMapContainer,
  type MapLayerVisibility,
} from '../components/PuneMapContainer';

export function ExplorePune() {
  const navigate = useNavigate();
  const [layers, setLayers] = useState<MapLayerVisibility>({
    groundwater: true,
    population: false,
    parks: false,
    climate: false,
  });

  useEffect(() => {
    document.title = 'Explore Pune — EcoGuard AI';
  }, []);

  const toggleLayer = (key: keyof MapLayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="app" maxWidthClass="max-w-[1440px]" activeNav="explore" />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin py-gutter-lg flex flex-col gap-5">
        {/* Header Strip */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Explore Pune
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Select a location to explore its environmental conditions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/compare"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-surface text-light-primary border border-light-outline-variant hover:bg-light-secondary-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                compare_arrows
              </span>
              <span className="font-label text-label-lg">Compare Sites</span>
            </Link>
          </div>
        </div>

        {/* Primary Interactive Pune Map (~75% viewport centrepiece) */}
        <section
          aria-label="Interactive Pune environmental map"
          className="relative w-full min-h-[680px] rounded-md border border-light-outline-variant bg-light-surface-container-low overflow-hidden"
        >
          <PuneMapContainer
            mode="explore"
            layers={layers}
            onSelectSite={(siteId) => navigate(`/location/${siteId}`)}
            heightClass="min-h-[680px] h-[680px]"
          />

          {/* Small, Unobtrusive Map Layer Control (Top Right) */}
          <aside
            aria-label="Map environmental layers"
            className="absolute top-4 right-4 z-[600] w-64 bg-light-surface border border-light-outline-variant rounded-md p-gutter-md shadow-[0_4px_16px_rgba(26,28,26,0.06)]"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-light-surface-variant">
              <span className="font-label text-label-md text-light-on-surface">
                Map Layers
              </span>
              <span
                className="material-symbols-outlined text-[16px] text-light-on-surface-variant"
                aria-hidden="true"
              >
                layers
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layers.groundwater}
                  onChange={() => toggleLayer('groundwater')}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-md text-light-on-surface">
                  Groundwater stations
                </span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layers.population}
                  onChange={() => toggleLayer('population')}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-md text-light-on-surface">
                  Population distribution
                </span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layers.parks}
                  onChange={() => toggleLayer('parks')}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-md text-light-on-surface">
                  Parks &amp; green spaces
                </span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layers.climate}
                  onChange={() => toggleLayer('climate')}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-md text-light-on-surface">
                  Climate information
                </span>
              </label>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
