import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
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
    terrain3d: true,
    buildings3d: true,
  });

  useEffect(() => {
    document.title = 'Explore Pune — EcoGuard AI';
  }, []);

  const toggleLayer = (key: keyof MapLayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <AppShell>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin py-gutter-lg flex flex-col gap-5">
        {/* Header Strip */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-3 border-b border-light-surface-variant">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-wider text-brand-teal-deep">
              Regional 3D GIS Workspace • Illustrative Baselines
            </span>
            <h1 className="font-headline text-headline-lg text-brand-navy">
              Explore Pune
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Select a location to explore its environmental conditions. Right-click or Ctrl+drag to tilt in 3D.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/compare"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-surface text-brand-navy border border-light-outline-variant hover:border-brand-teal hover:bg-brand-teal-soft/50 shadow-card transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px] text-brand-teal" aria-hidden="true">
                compare_arrows
              </span>
              <span className="font-label text-label-lg">Compare Sites</span>
            </Link>
          </div>
        </div>

        {/* Primary Interactive 3D Pune Map (~75% viewport centrepiece) */}
        <section
          aria-label="Interactive Pune environmental map"
          className="relative w-full min-h-[680px] rounded-md border border-light-outline-variant bg-light-surface-container-low shadow-card overflow-hidden"
        >
          <PuneMapContainer
            mode="explore"
            layers={layers}
            onSelectSite={(siteId) => navigate(`/location/${siteId}`)}
            heightClass="min-h-[680px] h-[680px]"
          />

          {/* Small, Unobtrusive Map Layer Control & Legend (Top Right) */}
          <aside
            aria-label="Map environmental layers"
            className="absolute top-4 right-4 z-[600] w-[272px] bg-light-surface/95 backdrop-blur-sm border border-light-outline-variant rounded-md p-gutter-md shadow-float"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-light-surface-variant">
              <span className="font-mono text-[11px] uppercase tracking-wider text-brand-navy">
                Map Layers
              </span>
              <span
                className="material-symbols-outlined text-[16px] text-brand-teal"
                aria-hidden="true"
              >
                layers
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="flex items-center justify-between gap-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={layers.groundwater}
                    onChange={() => toggleLayer('groundwater')}
                    className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-body-md text-brand-navy">
                    Groundwater stations
                  </span>
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full border-2 border-env-water bg-white shrink-0"
                  aria-hidden="true"
                />
              </label>

              <label className="flex items-center justify-between gap-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={layers.population}
                    onChange={() => toggleLayer('population')}
                    className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-body-md text-brand-navy">
                    Population distribution
                  </span>
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full bg-env-community/80 shrink-0"
                  aria-hidden="true"
                />
              </label>

              <label className="flex items-center justify-between gap-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={layers.parks}
                    onChange={() => toggleLayer('parks')}
                    className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-body-md text-brand-navy">
                    Parks &amp; green spaces
                  </span>
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full bg-env-vegetation shrink-0"
                  aria-hidden="true"
                />
              </label>

              <label className="flex items-center justify-between gap-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={layers.climate}
                    onChange={() => toggleLayer('climate')}
                    className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-body-md text-brand-navy">
                    Climate information
                  </span>
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full bg-env-climate shrink-0"
                  aria-hidden="true"
                />
              </label>
            </div>

            {/* 3D Terrain & Building Extrusion Controls */}
            <div className="mt-3 pt-2.5 border-t border-light-surface-variant flex flex-col gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant">
                3D Elevation &amp; Structures
              </span>
              <label className="flex items-center justify-between gap-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={layers.terrain3d ?? true}
                    onChange={() => toggleLayer('terrain3d')}
                    className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-body-md text-brand-navy">
                    3D Terrain elevation
                  </span>
                </span>
                <span
                  className="material-symbols-outlined text-[15px] text-brand-teal"
                  aria-hidden="true"
                >
                  terrain
                </span>
              </label>

              <label className="flex items-center justify-between gap-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={layers.buildings3d ?? true}
                    onChange={() => toggleLayer('buildings3d')}
                    className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-body-md text-brand-navy">
                    3D Building extrusion
                  </span>
                </span>
                <span
                  className="material-symbols-outlined text-[15px] text-brand-navy"
                  aria-hidden="true"
                >
                  apartment
                </span>
              </label>
            </div>

            <div className="mt-3 pt-2.5 border-t border-light-surface-variant flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-light-on-surface-variant">
                <span className="w-2 h-2 rounded-full bg-brand-navy" aria-hidden="true" />
                Candidate sites
              </span>
              <span className="font-mono text-[11px] text-light-on-surface-variant">
                Demo layers
              </span>
            </div>
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
