import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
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
  const lastSparklinePoint = (sparklineCoords[sparklineCoords.length - 1] ?? '310,50').split(',');
  const lastSparklineX = Number(lastSparklinePoint[0] ?? 310);
  const lastSparklineY = Number(lastSparklinePoint[1] ?? 50);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="app" maxWidthClass="max-w-[1440px]" activeNav="explore" />

      {/* Main Split Workspace: Pune Map + Location Drawer */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-page-margin py-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Pune Geographical Map (~62% width) */}
        <section
          aria-label="Pune map with selected location"
          className="lg:col-span-7 relative min-h-[680px] rounded-md border border-light-outline-variant bg-light-surface-container-low overflow-hidden"
        >
          <PuneMapContainer
            mode="detail"
            selectedSiteId={site.id}
            onSelectSite={(nextId) => navigate(`/location/${nextId}`)}
            heightClass="min-h-[680px] h-full"
          />

          <div className="absolute top-4 left-4 z-[600] bg-light-surface border border-light-outline-variant rounded px-3 py-1.5 shadow-sm">
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>All Pune locations</span>
            </Link>
          </div>
        </section>

        {/* Right: Selected Location Side Panel / Drawer (~38% width) */}
        <aside
          aria-label="Selected location environmental details"
          className="lg:col-span-5 bg-light-surface border border-light-surface-variant rounded-md p-gutter-lg flex flex-col justify-between gap-6"
        >
          <div className="flex flex-col gap-5">
            {/* Panel Header */}
            <div className="flex items-start justify-between gap-3">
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
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {site.coordinatesLabel}
                  </span>
                </div>
                <h1 className="font-headline text-headline-md text-light-on-surface mt-1">
                  {site.name}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {site.corridor}
                </p>
              </div>

              <Link
                to="/explore"
                aria-label="Close location panel"
                className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change shrink-0"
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
                          ? 'border-light-primary text-light-primary'
                          : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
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
                    <div className="p-3 rounded bg-light-background border border-light-surface-variant">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Groundwater Depth
                      </span>
                      <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                        {site.overviewMetrics.groundwaterDepthM.toFixed(1)} m
                      </p>
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        {site.overviewMetrics.groundwaterNote}
                      </span>
                    </div>

                    <div className="p-3 rounded bg-light-background border border-light-surface-variant">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Peak Summer Temp
                      </span>
                      <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                        {site.overviewMetrics.peakSummerTempC.toFixed(1)} °C
                      </p>
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        {site.overviewMetrics.peakTempNote}
                      </span>
                    </div>

                    <div className="p-3 rounded bg-light-background border border-light-surface-variant">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Green Cover (2 km)
                      </span>
                      <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                        {site.overviewMetrics.greenCoverPct.toFixed(1)} %
                      </p>
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        {site.overviewMetrics.greenCoverNote}
                      </span>
                    </div>

                    <div className="p-3 rounded bg-light-background border border-light-surface-variant">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Nearby Population
                      </span>
                      <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                        {site.overviewMetrics.nearbyPopulation.toLocaleString()}
                      </p>
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        {site.overviewMetrics.populationNote}
                      </span>
                    </div>
                  </div>

                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Illustrative demonstration metrics for prototype exploration.
                  </p>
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
                      <span className="font-title text-title-md text-light-on-surface">
                        Groundwater Trend (Illustrative)
                      </span>
                      <span className={`font-mono text-mono-sm tabular-nums ${gwTrendColor}`}>
                        {site.environment.groundwaterTrendLabel}
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 320 64"
                      className="w-full h-16 mt-1"
                      aria-label="Groundwater depth trend chart"
                    >
                      <polyline
                        fill="none"
                        stroke="#1B4332"
                        strokeWidth="2"
                        points={site.environment.sparklinePoints}
                      />
                      <circle
                        cx={lastSparklineX}
                        cy={lastSparklineY}
                        r="3.5"
                        fill="#1B4332"
                      />
                    </svg>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {site.environment.aquiferNote}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between py-2 border-b border-light-surface-variant">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Annual Rainfall
                      </span>
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                        {site.environment.annualRainfallMm} mm
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-light-surface-variant">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Nearest Green Buffer
                      </span>
                      <span className="font-label text-label-lg text-light-on-surface">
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
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {site.community.narrative}
                  </p>
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between py-2 border-b border-light-surface-variant">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Population Density
                      </span>
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                        {site.community.populationDensityLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-light-surface-variant">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Nearby Communities
                      </span>
                      <span className="font-label text-label-lg text-light-on-surface">
                        {site.community.nearbyCommunities}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-light-surface-variant">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Urban Growth Rate (5 yr)
                      </span>
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums">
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
                    <span className="font-label text-label-lg text-light-on-surface">
                      Groundwater Vulnerability
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${gwRiskBadge.container}`}
                    >
                      {site.riskAssessment.groundwater.label}
                    </span>
                  </div>
                  <div className="p-3 rounded bg-light-background border border-light-surface-variant flex items-center justify-between">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Heat Island Sensitivity
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${heatRiskBadge.container}`}
                    >
                      {site.riskAssessment.heatIsland.label}
                    </span>
                  </div>
                  <div className="p-3 rounded bg-light-background border border-light-surface-variant flex items-center justify-between">
                    <span className="font-label text-label-lg text-light-on-surface">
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
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                science
              </span>
              <span className="font-label text-label-lg">What-if Simulation</span>
            </Link>

            <Link
              to={`/compare?site1=${site.id}`}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-surface text-light-primary border border-light-outline-variant hover:bg-light-secondary-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                compare_arrows
              </span>
              <span className="font-label text-label-lg">Compare with Other Sites</span>
            </Link>
          </div>
        </aside>
      </main>
    </div>
  );
}
