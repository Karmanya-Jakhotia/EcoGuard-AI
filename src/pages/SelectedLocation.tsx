import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { PuneMapContainer } from '../components/PuneMapContainer';
import { getRiskBadgeClasses, getSiteById } from '../data/puneSites';

type LocationTab = 'overview' | 'environment' | 'community' | 'risk';

const TABS: { key: LocationTab; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'environment', label: 'Environment' },
  { key: 'community', label: 'Community' },
  { key: 'risk', label: 'Risk Assessment' },
];

export function SelectedLocation() {
  const { siteId } = useParams<{ siteId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const resolvedSiteId = siteId ?? searchParams.get('site') ?? 'hinjewadi';
  const site = getSiteById(resolvedSiteId);

  const [activeTab, setActiveTab] = useState<LocationTab>('overview');

  useEffect(() => {
    document.title = `Selected Location — ${site.name} — EcoGuard AI`;
  }, [site.name]);

  const overallBadge = getRiskBadgeClasses(site.overallRiskLevel);
  const gwTrendColor = getRiskBadgeClasses(site.environment.groundwaterTrendRisk).text;
  const gwRiskBadge = getRiskBadgeClasses(site.riskAssessment.groundwater.level);
  const heatRiskBadge = getRiskBadgeClasses(site.riskAssessment.heatIsland.level);
  const ecoRiskBadge = getRiskBadgeClasses(site.riskAssessment.ecological.level);

  const sparklineCoords = site.environment.sparklinePoints.trim().split(/\s+/);
  const observedLinePoints = sparklineCoords.slice(0, Math.max(2, sparklineCoords.length - 1)).join(' ');
  const projectedLinePoints = sparklineCoords.slice(-2).join(' ');
  const lastSparklinePoint = (sparklineCoords[sparklineCoords.length - 1] ?? '310,50').split(',');
  const lastSparklineX = Number(lastSparklinePoint[0] ?? 310);
  const lastSparklineY = Number(lastSparklinePoint[1] ?? 50);

  return (
    <AppShell activeSiteId={site.id}>
      {/* Main Split Workspace: Pune Map + Location Drawer */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin py-gutter-lg grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Left: Pune Geographical Map (~62% width) */}
        <section
          aria-label="Pune map with selected location"
          className="xl:col-span-7 relative min-h-[680px] rounded-md border border-light-outline-variant bg-light-surface-container-low shadow-card overflow-hidden"
        >
          <PuneMapContainer
            mode="detail"
            selectedSiteId={site.id}
            onSelectSite={(nextId) => navigate(`/location/${nextId}`)}
            heightClass="min-h-[680px] h-full"
          />

          <div className="absolute top-4 left-4 z-[600] bg-light-surface/95 backdrop-blur-sm border border-light-outline-variant rounded px-3 py-1.5 shadow-card">
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-brand-navy hover:text-brand-teal-deep transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px] text-brand-teal" aria-hidden="true">
                arrow_back
              </span>
              <span>All Pune locations</span>
            </Link>
          </div>
        </section>

        {/* Right: Selected Location Side Panel / Drawer (~38% width) */}
        <aside
          aria-label="Selected location environmental details"
          className="xl:col-span-5 bg-light-surface border border-light-outline-variant/80 rounded-md p-gutter-lg shadow-card flex flex-col justify-between gap-6"
        >
          <div className="flex flex-col gap-5">
            {/* Panel Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-light-surface-variant">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    role="status"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${overallBadge.container}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${overallBadge.dot}`}
                      aria-hidden="true"
                    />
                    <span className="font-label text-label-sm">
                      {site.overallVulnerabilityLabel}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant">
                    {site.coordinatesLabel}
                  </span>
                </div>
                <h1 className="font-headline text-headline-md text-brand-navy mt-1">
                  {site.name}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {site.corridor}
                </p>
              </div>

              <Link
                to="/explore"
                aria-label="Close location panel"
                className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low hover:text-brand-navy transition-colors duration-state-change shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </Link>
            </div>

            {/* Four Simple Tabs */}
            <div className="flex flex-col gap-5">
              <div
                role="tablist"
                aria-label="Location environmental sections"
                className="flex items-center gap-5 border-b border-light-surface-variant overflow-x-auto"
              >
                {TABS.map((tab, index) => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      id={`tab-${tab.key}`}
                      aria-selected={isActive}
                      aria-controls={`panel-${tab.key}`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setActiveTab(tab.key)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          const next = TABS[(index + 1) % TABS.length];
                          setActiveTab(next.key);
                          document.getElementById(`tab-${next.key}`)?.focus();
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          const prev = TABS[(index - 1 + TABS.length) % TABS.length];
                          setActiveTab(prev.key);
                          document.getElementById(`tab-${prev.key}`)?.focus();
                        }
                      }}
                      className={`pb-2.5 border-b-2 font-label text-label-md whitespace-nowrap transition-colors duration-state-change ${
                        isActive
                          ? 'border-light-primary text-brand-navy'
                          : 'border-transparent text-light-on-surface-variant hover:text-brand-navy'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab Panel 1: Overview */}
              {activeTab === 'overview' && (
                <div
                  role="tabpanel"
                  id="panel-overview"
                  aria-labelledby="tab-overview"
                  className="flex flex-col gap-4"
                >
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {site.summary}
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Water Metric Card — Blue (#3998D5) */}
                    <div className="p-3.5 rounded bg-light-background border border-light-surface-variant flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Groundwater Depth
                        </span>
                        <span
                          className="material-symbols-outlined text-[16px] text-env-water"
                          aria-hidden="true"
                        >
                          water_drop
                        </span>
                      </div>
                      <p className="font-metric text-metric-md text-brand-navy tabular-nums mt-0.5">
                        {site.overviewMetrics.groundwaterDepthM.toFixed(1)} m
                      </p>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        {site.overviewMetrics.groundwaterNote}
                      </span>
                    </div>

                    {/* Climate Metric Card — Amber (#E5A33B) */}
                    <div className="p-3.5 rounded bg-light-background border border-light-surface-variant flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Peak Summer Temp
                        </span>
                        <span
                          className="material-symbols-outlined text-[16px] text-env-climate"
                          aria-hidden="true"
                        >
                          thermostat
                        </span>
                      </div>
                      <p className="font-metric text-metric-md text-brand-navy tabular-nums mt-0.5">
                        {site.overviewMetrics.peakSummerTempC.toFixed(1)} °C
                      </p>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        {site.overviewMetrics.peakTempNote}
                      </span>
                    </div>

                    {/* Vegetation Metric Card — Green (#57966B) */}
                    <div className="p-3.5 rounded bg-light-background border border-light-surface-variant flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Green Cover (2 km)
                        </span>
                        <span
                          className="material-symbols-outlined text-[16px] text-env-vegetation"
                          aria-hidden="true"
                        >
                          park
                        </span>
                      </div>
                      <p className="font-metric text-metric-md text-brand-navy tabular-nums mt-0.5">
                        {site.overviewMetrics.greenCoverPct.toFixed(1)} %
                      </p>
                      <div className="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden my-0.5">
                        <div
                          className="h-full rounded-full bg-env-vegetation"
                          style={{ width: `${Math.min(100, site.overviewMetrics.greenCoverPct * 2.5)}%` }}
                        />
                      </div>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        {site.overviewMetrics.greenCoverNote}
                      </span>
                    </div>

                    {/* Community Metric Card — Purple (#8173B5) */}
                    <div className="p-3.5 rounded bg-light-background border border-light-surface-variant flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Nearby Population
                        </span>
                        <span
                          className="material-symbols-outlined text-[16px] text-env-community"
                          aria-hidden="true"
                        >
                          groups
                        </span>
                      </div>
                      <p className="font-metric text-metric-md text-brand-navy tabular-nums mt-0.5">
                        {site.overviewMetrics.nearbyPopulation.toLocaleString()}
                      </p>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        {site.overviewMetrics.populationNote}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-surface-variant font-mono text-[11px] text-light-on-surface-variant">
                      Illustrative Baseline (Demo)
                    </span>
                    <span className="font-body text-[12px] text-light-on-surface-variant">
                      Not live field measurements
                    </span>
                  </div>
                </div>
              )}

              {/* Tab Panel 2: Environment */}
              {activeTab === 'environment' && (
                <div
                  role="tabpanel"
                  id="panel-environment"
                  aria-labelledby="tab-environment"
                  className="flex flex-col gap-4"
                >
                  <div className="p-4 rounded bg-light-background border border-light-surface-variant flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded bg-env-water-soft text-env-water inline-flex items-center justify-center">
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            water_drop
                          </span>
                        </span>
                        <span className="font-title text-title-md text-brand-navy">
                          Groundwater Trend
                        </span>
                      </div>
                      <span className={`font-mono text-mono-sm tabular-nums ${gwTrendColor}`}>
                        {site.environment.groundwaterTrendLabel}
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 320 74"
                      className="w-full h-[74px] mt-1"
                      aria-label="Groundwater depth trend chart"
                    >
                      <line x1="10" y1="60" x2="310" y2="60" stroke="#DFE4DE" strokeWidth="1" />
                      <polyline
                        fill="none"
                        stroke="#3998D5"
                        strokeWidth="2.25"
                        points={observedLinePoints}
                      />
                      <polyline
                        fill="none"
                        stroke="#3998D5"
                        strokeWidth="2.25"
                        strokeDasharray="5,4"
                        points={projectedLinePoints}
                      />
                      <circle cx={lastSparklineX} cy={lastSparklineY} r="3.5" fill="#3998D5" />
                      <text x="10" y="72" fill="#50606C" fontSize="9.5" fontFamily="IBM Plex Mono">
                        Baseline (Demo)
                      </text>
                      <text x="234" y="72" fill="#1E6491" fontSize="9.5" fontFamily="IBM Plex Mono">
                        Model Trend
                      </text>
                    </svg>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {site.environment.aquiferNote}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between py-2.5 border-b border-light-surface-variant">
                      <span className="inline-flex items-center gap-2 font-body text-body-md text-light-on-surface-variant">
                        <span className="w-2 h-2 rounded-full bg-env-water" aria-hidden="true" />
                        Annual Rainfall
                      </span>
                      <span className="font-mono text-mono-sm text-brand-navy tabular-nums">
                        {site.environment.annualRainfallMm} mm
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5 border-b border-light-surface-variant">
                      <span className="inline-flex items-center gap-2 font-body text-body-md text-light-on-surface-variant">
                        <span className="w-2 h-2 rounded-full bg-env-vegetation" aria-hidden="true" />
                        Nearest Green Buffer
                      </span>
                      <span className="font-label text-label-lg text-brand-navy">
                        {site.environment.nearestGreenBuffer}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab Panel 3: Community */}
              {activeTab === 'community' && (
                <div
                  role="tabpanel"
                  id="panel-community"
                  aria-labelledby="tab-community"
                  className="flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between gap-2 pb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded bg-env-community-soft text-env-community inline-flex items-center justify-center">
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          groups
                        </span>
                      </span>
                      <span className="font-title text-title-md text-brand-navy">
                        Surrounding Communities
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-env-community-deep">
                      Illustrative Profile
                    </span>
                  </div>

                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {site.community.narrative}
                  </p>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between py-2.5 border-b border-light-surface-variant">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Population Density
                      </span>
                      <span className="font-mono text-mono-sm text-brand-navy tabular-nums">
                        {site.community.populationDensityLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5 border-b border-light-surface-variant">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Nearby Communities
                      </span>
                      <span className="font-label text-label-lg text-brand-navy">
                        {site.community.nearbyCommunities}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5 border-b border-light-surface-variant">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Urban Growth Rate (5 yr)
                      </span>
                      <span className="font-mono text-mono-sm text-env-community-deep tabular-nums">
                        {site.community.urbanGrowthRateLabel}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab Panel 4: Risk Assessment */}
              {activeTab === 'risk' && (
                <div
                  role="tabpanel"
                  id="panel-risk"
                  aria-labelledby="tab-risk"
                  className="flex flex-col gap-3"
                >
                  <div className="p-3 rounded bg-light-background border border-light-surface-variant flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-label text-label-lg text-brand-navy">
                      <span className="w-2 h-2 rounded-full bg-env-water" aria-hidden="true" />
                      Groundwater Vulnerability
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${gwRiskBadge.container}`}
                    >
                      {site.riskAssessment.groundwater.label}
                    </span>
                  </div>
                  <div className="p-3 rounded bg-light-background border border-light-surface-variant flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-label text-label-lg text-brand-navy">
                      <span className="w-2 h-2 rounded-full bg-env-climate" aria-hidden="true" />
                      Heat Island Sensitivity
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${heatRiskBadge.container}`}
                    >
                      {site.riskAssessment.heatIsland.label}
                    </span>
                  </div>
                  <div className="p-3 rounded bg-light-background border border-light-surface-variant flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-label text-label-lg text-brand-navy">
                      <span className="w-2 h-2 rounded-full bg-env-vegetation" aria-hidden="true" />
                      Ecological Sensitivity
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${ecoRiskBadge.container}`}
                    >
                      {site.riskAssessment.ecological.label}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant pt-1">
                    {site.riskAssessment.keyDriver}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Contextual Actions Footer */}
          <div className="pt-4 border-t border-light-surface-variant flex flex-col gap-3">
            <Link
              to={`/simulation?site=${site.id}`}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary shadow-card transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                science
              </span>
              <span className="font-label text-label-lg">What-if Simulation</span>
            </Link>

            <Link
              to={`/compare?site1=${site.id}`}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-surface text-brand-navy border border-light-outline-variant hover:border-brand-teal hover:bg-brand-teal-soft/50 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px] text-brand-teal" aria-hidden="true">
                compare_arrows
              </span>
              <span className="font-label text-label-lg">Compare with Other Sites</span>
            </Link>
          </div>
        </aside>
      </main>
    </AppShell>
  );
}
