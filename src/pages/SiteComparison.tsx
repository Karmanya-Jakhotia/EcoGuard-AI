import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import {
  PUNE_SITES,
  getRiskBadgeClasses,
  getSiteById,
  type PuneSite,
} from '../data/puneSites';

export function SiteComparison() {
  const [searchParams] = useSearchParams();
  const initialFirst = getSiteById(searchParams.get('site1')).id;
  const initialSecond = initialFirst === 'kharadi' ? 'hinjewadi' : 'kharadi';
  const initialThird = initialFirst === 'chakan' ? 'baner' : 'chakan';

  const [site1Id, setSite1Id] = useState<string>(initialFirst);
  const [site2Id, setSite2Id] = useState<string>(initialSecond);
  const [site3Id, setSite3Id] = useState<string>(initialThird);

  useEffect(() => {
    document.title = 'Site Comparison — EcoGuard AI';
  }, []);

  const comparedSites = useMemo<PuneSite[]>(() => {
    const list: PuneSite[] = [getSiteById(site1Id), getSiteById(site2Id)];
    if (site3Id !== 'none') {
      list.push(getSiteById(site3Id));
    }
    return list;
  }, [site1Id, site2Id, site3Id]);

  const colWidthClass = comparedSites.length === 3 ? 'w-1/4' : 'w-1/3';

  return (
    <AppShell activeSiteId={site1Id}>
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-page-margin py-gutter-xl flex flex-col gap-8">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-light-surface-variant">
          <div className="flex flex-col gap-2">
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-brand-teal-deep hover:text-brand-navy transition-colors duration-state-change w-fit"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to Pune Map</span>
            </Link>
            <h1 className="font-headline text-headline-lg text-brand-navy">
              Site Comparison
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Compare environmental vulnerability and baseline conditions across two or three
              Pune locations.
            </p>
          </div>

          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant text-brand-navy shadow-card"
          >
            <span className="font-mono text-[11px]">Illustrative Baseline Data</span>
          </span>
        </div>

        {/* Site Selector Controls */}
        <section
          aria-label="Select locations to compare"
          className="bg-light-surface border border-light-outline-variant/80 rounded-md p-gutter-lg shadow-card grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-brand-navy">Location 1</span>
            <select
              value={site1Id}
              onChange={(e) => setSite1Id(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-brand-navy focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {PUNE_SITES.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-brand-navy">Location 2</span>
            <select
              value={site2Id}
              onChange={(e) => setSite2Id(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-brand-navy focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {PUNE_SITES.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-brand-navy">
              Location 3 (Optional)
            </span>
            <select
              value={site3Id}
              onChange={(e) => setSite3Id(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-brand-navy focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="none">None (compare 2 sites)</option>
              {PUNE_SITES.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </label>
        </section>

        {/* Clean Comparison Table */}
        <section
          aria-label="Environmental comparison table"
          className="bg-light-surface border border-light-outline-variant/80 rounded-md shadow-card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-surface-variant">
                  <th
                    className={`py-4 px-6 font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant ${colWidthClass}`}
                  >
                    Environmental Factor
                  </th>
                  {comparedSites.map((site, idx) => (
                    <th
                      key={`${site.id}-${idx}`}
                      className={`py-4 px-6 font-title text-title-md text-brand-navy ${colWidthClass}`}
                    >
                      <Link
                        to={`/location/${site.id}`}
                        className="hover:text-brand-teal-deep hover:underline transition-colors duration-state-change"
                      >
                        {site.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-variant">
                <tr>
                  <td className="py-4 px-6 font-label text-label-lg text-brand-navy">
                    <span className="inline-flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-env-water shrink-0" aria-hidden="true" />
                      Groundwater vulnerability
                    </span>
                  </td>
                  {comparedSites.map((site, idx) => (
                    <td
                      key={`gw-${site.id}-${idx}`}
                      className="py-4 px-6 font-body text-body-md text-light-on-surface-variant tabular-nums"
                    >
                      {site.comparison.groundwaterVulnerability}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-label text-label-lg text-brand-navy">
                    <span className="inline-flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-env-climate shrink-0" aria-hidden="true" />
                      Heat vulnerability
                    </span>
                  </td>
                  {comparedSites.map((site, idx) => (
                    <td
                      key={`heat-${site.id}-${idx}`}
                      className="py-4 px-6 font-body text-body-md text-light-on-surface-variant tabular-nums"
                    >
                      {site.comparison.heatVulnerability}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-label text-label-lg text-brand-navy">
                    <span className="inline-flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-env-community shrink-0" aria-hidden="true" />
                      Nearby population
                    </span>
                  </td>
                  {comparedSites.map((site, idx) => (
                    <td
                      key={`pop-${site.id}-${idx}`}
                      className="py-4 px-6 font-body text-body-md text-light-on-surface-variant tabular-nums"
                    >
                      {site.comparison.nearbyPopulation}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-label text-label-lg text-brand-navy">
                    <span className="inline-flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-env-vegetation shrink-0" aria-hidden="true" />
                      Green-space availability
                    </span>
                  </td>
                  {comparedSites.map((site, idx) => (
                    <td
                      key={`green-${site.id}-${idx}`}
                      className="py-4 px-6 font-body text-body-md text-light-on-surface-variant tabular-nums"
                    >
                      {site.comparison.greenSpaceAvailability}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-label text-label-lg text-brand-navy">
                    Overall environmental assessment
                  </td>
                  {comparedSites.map((site, idx) => {
                    const badge = getRiskBadgeClasses(site.comparison.overallRiskLevel);
                    return (
                      <td key={`ass-${site.id}-${idx}`} className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm ${badge.container}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} aria-hidden="true" />
                          {site.comparison.overallAssessment}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Ready to test facility size and cooling technology on a specific zone?
          </p>
          <Link
            to={`/simulation?site=${site1Id}`}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary shadow-card transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              science
            </span>
            <span className="font-label text-label-lg">Open What-if Simulation</span>
          </Link>
        </div>
      </main>
    </AppShell>
  );
}
