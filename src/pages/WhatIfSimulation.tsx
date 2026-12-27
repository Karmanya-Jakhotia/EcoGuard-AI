import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import {
  PUNE_SITES,
  getSiteById,
  type CoolingTechnology,
} from '../data/puneSites';

interface SimulationInputs {
  capacityMw: number;
  waterMld: number;
  cooling: CoolingTechnology;
  landHa: number;
}

function computeSimulation(
  inputs: SimulationInputs,
  siteBaseline: ReturnType<typeof getSiteById>
) {
  const cap = Number.isFinite(inputs.capacityMw) && inputs.capacityMw > 0 ? inputs.capacityMw : 25;
  const water = Number.isFinite(inputs.waterMld) && inputs.waterMld > 0 ? inputs.waterMld : 1.8;
  const land = Number.isFinite(inputs.landHa) && inputs.landHa > 0 ? inputs.landHa : 4.5;

  const pue = inputs.cooling === 'air' ? 1.48 : inputs.cooling === 'hybrid' ? 1.3 : 1.35;
  const effWater =
    inputs.cooling === 'air'
      ? water * 0.15
      : inputs.cooling === 'hybrid'
        ? water * 0.55
        : water;

  const gwIncreasePct = Math.round(effWater * 10);
  const heatDelta = Number((cap * (inputs.cooling === 'air' ? 0.045 : 0.036)).toFixed(1));
  const totalEnergyMw = Number((cap * pue).toFixed(1));
  const exposedPop = Math.round(
    siteBaseline.simulationDefaults.baseExposedPop2km + land * 1400
  );

  const projectedGwDepth = Number(
    (siteBaseline.overviewMetrics.groundwaterDepthM + effWater * 0.72).toFixed(1)
  );
  const projectedTemp = Number(
    (siteBaseline.overviewMetrics.peakSummerTempC + heatDelta).toFixed(1)
  );
  const projectedGreenCover = Number(
    Math.max(5, siteBaseline.overviewMetrics.greenCoverPct - land * 0.13).toFixed(1)
  );

  return {
    effWaterMld: effWater,
    annualMillionLitres: Math.round(effWater * 365),
    gwIncreasePct,
    gwPressureLabel: gwIncreasePct > 15 ? 'Elevated' : 'Moderate',
    gwPressureHigh: gwIncreasePct > 15,
    heatDelta,
    totalEnergyMw,
    exposedPop,
    projectedGwDepth,
    projectedTemp,
    projectedGreenCover,
    landHa: land,
  };
}

interface SimulationFormDraft {
  capacityMw: string;
  waterMld: string;
  cooling: CoolingTechnology;
  landHa: string;
}

function toDraft(site: ReturnType<typeof getSiteById>): SimulationFormDraft {
  return {
    capacityMw: String(site.simulationDefaults.capacityMw),
    waterMld: String(site.simulationDefaults.waterMld),
    cooling: site.simulationDefaults.cooling,
    landHa: String(site.simulationDefaults.landHa),
  };
}

function parseDraft(
  draft: SimulationFormDraft,
  site: ReturnType<typeof getSiteById>
): SimulationInputs {
  const cap = parseFloat(draft.capacityMw);
  const water = parseFloat(draft.waterMld);
  const land = parseFloat(draft.landHa);
  return {
    capacityMw:
      Number.isFinite(cap) && cap > 0 ? cap : site.simulationDefaults.capacityMw,
    waterMld:
      Number.isFinite(water) && water > 0 ? water : site.simulationDefaults.waterMld,
    cooling: draft.cooling,
    landHa: Number.isFinite(land) && land > 0 ? land : site.simulationDefaults.landHa,
  };
}

export function WhatIfSimulation() {
  const [searchParams, setSearchParams] = useSearchParams();
  const siteParam = searchParams.get('site');
  const initialSite = getSiteById(siteParam);

  const [siteId, setSiteId] = useState<string>(initialSite.id);
  const site = useMemo(() => getSiteById(siteId), [siteId]);

  const [formInputs, setFormInputs] = useState<SimulationFormDraft>(() =>
    toDraft(initialSite)
  );

  const [submittedInputs, setSubmittedInputs] = useState<SimulationInputs>({
    capacityMw: initialSite.simulationDefaults.capacityMw,
    waterMld: initialSite.simulationDefaults.waterMld,
    cooling: initialSite.simulationDefaults.cooling,
    landHa: initialSite.simulationDefaults.landHa,
  });

  useEffect(() => {
    if (!siteParam) return;
    const paramSite = getSiteById(siteParam);
    if (paramSite.id !== siteId) {
      setSiteId(paramSite.id);
      setFormInputs(toDraft(paramSite));
      setSubmittedInputs({
        capacityMw: paramSite.simulationDefaults.capacityMw,
        waterMld: paramSite.simulationDefaults.waterMld,
        cooling: paramSite.simulationDefaults.cooling,
        landHa: paramSite.simulationDefaults.landHa,
      });
    }
  }, [siteParam, siteId]);

  useEffect(() => {
    document.title = `What-if Simulation — ${site.name} — EcoGuard AI`;
  }, [site.name]);

  const handleSiteChange = (nextSiteId: string) => {
    const nextSite = getSiteById(nextSiteId);
    setSiteId(nextSite.id);
    setSearchParams({ site: nextSite.id }, { replace: true });
    setFormInputs(toDraft(nextSite));
    setSubmittedInputs({
      capacityMw: nextSite.simulationDefaults.capacityMw,
      waterMld: nextSite.simulationDefaults.waterMld,
      cooling: nextSite.simulationDefaults.cooling,
      landHa: nextSite.simulationDefaults.landHa,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseDraft(formInputs, site);
    setFormInputs({
      capacityMw: String(parsed.capacityMw),
      waterMld: String(parsed.waterMld),
      cooling: parsed.cooling,
      landHa: String(parsed.landHa),
    });
    setSubmittedInputs(parsed);
  };

  const results = useMemo(
    () => computeSimulation(submittedInputs, site),
    [submittedInputs, site]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="app" maxWidthClass="max-w-[1200px]" activeNav="explore" />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-page-margin py-gutter-xl flex flex-col gap-8">
        {/* Breadcrumb & Heading */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Link
              to={`/location/${site.id}`}
              className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline w-fit"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to {site.name}</span>
            </Link>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              What-if Simulation
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Explore the potential environmental implications of a proposed data centre.
            </p>
          </div>

          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container"
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              info
            </span>
            <span className="font-label text-label-sm">
              Illustrative Prototype Estimates
            </span>
          </span>
        </div>

        {/* Two-Column Simulation Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Scenario Parameters Form */}
          <section
            aria-label="Proposed data-centre parameters"
            className="lg:col-span-5 bg-light-surface border border-light-surface-variant rounded-md p-gutter-lg flex flex-col gap-5"
          >
            <div className="pb-3 border-b border-light-surface-variant flex flex-col gap-2">
              <div>
                <h2 className="font-title text-title-md text-light-on-surface">
                  Scenario Parameters
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Target site: {site.name}, Pune
                </p>
              </div>
              <label className="flex flex-col gap-1">
                <span className="sr-only">Select target site</span>
                <select
                  aria-label="Target Pune site"
                  value={site.id}
                  onChange={(e) => handleSiteChange(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-background px-3 py-1.5 font-label text-label-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  {PUNE_SITES.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Capacity (MW) */}
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Data-centre capacity (MW)
                </span>
                <input
                  type="number"
                  min={5}
                  max={150}
                  step={1}
                  value={formInputs.capacityMw}
                  onChange={(e) =>
                    setFormInputs((prev) => ({
                      ...prev,
                      capacityMw: e.target.value,
                    }))
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  IT load capacity (5–150 MW)
                </span>
              </label>

              {/* Daily Water Consumption */}
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Estimated daily water consumption (MLD)
                </span>
                <input
                  type="number"
                  min={0.1}
                  max={10}
                  step={0.1}
                  value={formInputs.waterMld}
                  onChange={(e) =>
                    setFormInputs((prev) => ({
                      ...prev,
                      waterMld: e.target.value,
                    }))
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Million litres per day for cooling &amp; humidification
                </span>
              </label>

              {/* Cooling Technology */}
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Cooling technology
                </span>
                <select
                  value={formInputs.cooling}
                  onChange={(e) =>
                    setFormInputs((prev) => ({
                      ...prev,
                      cooling: e.target.value as CoolingTechnology,
                    }))
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  <option value="evaporative">Evaporative Water-Cooled</option>
                  <option value="hybrid">Hybrid Liquid-Air Cooling</option>
                  <option value="air">Closed-Loop Air-Cooled</option>
                </select>
              </label>

              {/* Land Requirement */}
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Land requirement (Hectares)
                </span>
                <input
                  type="number"
                  min={1}
                  max={40}
                  step={0.5}
                  value={formInputs.landHa}
                  onChange={(e) =>
                    setFormInputs((prev) => ({
                      ...prev,
                      landHa: e.target.value,
                    }))
                  }
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Total campus footprint including substations
                </span>
              </label>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">Run Simulation</span>
                </button>
              </div>
            </form>
          </section>

          {/* Right: Simulation Results & Baseline Comparison */}
          <section aria-label="Simulation results" className="lg:col-span-7 flex flex-col gap-6">
            {/* Key Impact Readouts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
              <article className="bg-light-surface border border-light-surface-variant rounded-md p-gutter-lg flex flex-col gap-1.5 h-full">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Estimated Water Demand
                </span>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {results.effWaterMld.toFixed(2)} MLD
                </p>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  ~{results.annualMillionLitres.toLocaleString()} million litres annually
                </span>
              </article>

              <article className="bg-light-surface border border-light-surface-variant rounded-md p-gutter-lg flex flex-col gap-1.5 h-full">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Potential Groundwater Pressure
                </span>
                <p
                  className={`font-headline text-headline-md tabular-nums ${
                    results.gwPressureHigh ? 'text-risk-moderate' : 'text-risk-low'
                  }`}
                >
                  {results.gwPressureLabel} (+{results.gwIncreasePct}%)
                </p>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Projected summer aquifer draw
                </span>
              </article>

              <article className="bg-light-surface border border-light-surface-variant rounded-md p-gutter-lg flex flex-col gap-1.5 h-full">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Potential Heat-Related Impact
                </span>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  +{results.heatDelta.toFixed(1)} °C
                </p>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Localized exhaust &amp; surface warmth
                </span>
              </article>

              <article className="bg-light-surface border border-light-surface-variant rounded-md p-gutter-lg flex flex-col gap-1.5 h-full">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Energy Demand &amp; Exposed Population
                </span>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {results.totalEnergyMw.toFixed(1)} MW
                </p>
                <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                  ~{results.exposedPop.toLocaleString()} residents within 2 km buffer
                </span>
              </article>
            </div>

            {/* Baseline vs Simulated Scenario Comparison */}
            <div className="bg-light-surface border border-light-surface-variant rounded-md p-gutter-lg flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-title text-title-md text-light-on-surface">
                  Baseline vs. Simulated Scenario
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Illustrative Comparison
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-surface-variant">
                      <th className="py-2.5 pr-4 font-label text-label-md text-light-on-surface-variant">
                        Indicator
                      </th>
                      <th className="py-2.5 px-4 font-label text-label-md text-light-on-surface-variant">
                        Existing Baseline
                      </th>
                      <th className="py-2.5 pl-4 font-label text-label-md text-light-primary">
                        Simulated Scenario
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-surface-variant">
                    <tr>
                      <td className="py-3 pr-4 font-body text-body-md text-light-on-surface">
                        Pre-monsoon Groundwater Depth
                      </td>
                      <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant tabular-nums">
                        {site.overviewMetrics.groundwaterDepthM.toFixed(1)} m bgl
                      </td>
                      <td className="py-3 pl-4 font-label text-label-lg text-light-on-surface tabular-nums">
                        {results.projectedGwDepth.toFixed(1)} m bgl (projected)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-body text-body-md text-light-on-surface">
                        Peak Ambient Temperature
                      </td>
                      <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant tabular-nums">
                        {site.overviewMetrics.peakSummerTempC.toFixed(1)} °C
                      </td>
                      <td className="py-3 pl-4 font-label text-label-lg text-light-on-surface tabular-nums">
                        {results.projectedTemp.toFixed(1)} °C (local microclimate)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-body text-body-md text-light-on-surface">
                        Permeable Green Cover
                      </td>
                      <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant tabular-nums">
                        {site.overviewMetrics.greenCoverPct.toFixed(1)} %
                      </td>
                      <td className="py-3 pl-4 font-label text-label-lg text-light-on-surface tabular-nums">
                        {results.projectedGreenCover.toFixed(1)} % (-
                        {results.landHa.toFixed(1)} ha footprint)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="font-body text-label-sm text-light-on-surface-variant pt-1">
                Note: Figures are illustrative prototype calculations designed to demonstrate
                relative trade-offs between cooling systems and site capacity.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
