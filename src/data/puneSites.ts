export type RiskLevel = 'low' | 'moderate' | 'high';

export interface PuneSite {
  id: string;
  name: string;
  shortName: string;
  corridor: string;
  coordinates: [number, number]; // [lat, lng]
  coordinatesLabel: string;
  overallVulnerabilityLabel: string;
  overallRiskLevel: RiskLevel;
  summary: string;
  overviewMetrics: {
    groundwaterDepthM: number;
    groundwaterNote: string;
    peakSummerTempC: number;
    peakTempNote: string;
    greenCoverPct: number;
    greenCoverNote: string;
    nearbyPopulation: number;
    populationNote: string;
  };
  environment: {
    groundwaterTrendLabel: string;
    groundwaterTrendRisk: RiskLevel;
    sparklinePoints: string;
    aquiferNote: string;
    annualRainfallMm: number;
    nearestGreenBuffer: string;
  };
  community: {
    narrative: string;
    populationDensityLabel: string;
    nearbyCommunities: string;
    urbanGrowthRateLabel: string;
  };
  riskAssessment: {
    groundwater: { label: string; level: RiskLevel };
    heatIsland: { label: string; level: RiskLevel };
    ecological: { label: string; level: RiskLevel };
    keyDriver: string;
  };
  comparison: {
    groundwaterVulnerability: string;
    heatVulnerability: string;
    nearbyPopulation: string;
    greenSpaceAvailability: string;
    overallAssessment: string;
    overallRiskLevel: RiskLevel;
  };
  simulationDefaults: {
    capacityMw: number;
    waterMld: number;
    cooling: CoolingTechnology;
    landHa: number;
    baseExposedPop2km: number;
  };
}

export type CoolingTechnology = 'evaporative' | 'hybrid' | 'air';

export const PUNE_CENTER: [number, number] = [18.56, 73.8567];
export const PUNE_DEFAULT_ZOOM = 11;

/**
 * Clearly labelled illustrative demonstration data for frontend prototyping.
 * Not live sensor or official field measurements.
 */
export const PUNE_SITES: PuneSite[] = [
  {
    id: 'hinjewadi',
    name: 'Hinjewadi Phase II',
    shortName: 'Hinjewadi Phase II',
    corridor: 'Mulshi Taluka • Western IT & Industrial Corridor',
    coordinates: [18.5913, 73.7389],
    coordinatesLabel: '18.5913° N, 73.7389° E',
    overallVulnerabilityLabel: 'Moderate Vulnerability',
    overallRiskLevel: 'moderate',
    summary:
      "Rapidly urbanizing peri-urban technology zone on Pune's western fringe. Seasonal groundwater drawdown and rising impervious surface cover make water-intensive cooling a primary planning consideration.",
    overviewMetrics: {
      groundwaterDepthM: 14.8,
      groundwaterNote: 'Pre-monsoon baseline',
      peakSummerTempC: 36.2,
      peakTempNote: 'Apr–May mean max',
      greenCoverPct: 18.4,
      greenCoverNote: 'Fragmented scrub & hill',
      nearbyPopulation: 142000,
      populationNote: 'Within 5 km radius',
    },
    environment: {
      groundwaterTrendLabel: '-1.4 m / 5 yr',
      groundwaterTrendRisk: 'moderate',
      sparklinePoints: '10,18 75,24 140,30 205,36 270,46 310,50',
      aquiferNote:
        'Basalt aquifer recharge depends heavily on June–September monsoon inflows (760 mm annual average).',
      annualRainfallMm: 760,
      nearestGreenBuffer: 'Mula River & Baner Hill (3.1 km)',
    },
    community: {
      narrative:
        'Adjacent residential clusters in Maan, Marunji, and Wakad rely on a mix of municipal pipelines and borewell extraction during dry summer months.',
      populationDensityLabel: '4,850 / km²',
      nearbyCommunities: 'Maan, Marunji, Wakad',
      urbanGrowthRateLabel: '+14.2 % built-up',
    },
    riskAssessment: {
      groundwater: { label: 'Moderate-High', level: 'moderate' },
      heatIsland: { label: 'Moderate', level: 'moderate' },
      ecological: { label: 'Low-Moderate', level: 'low' },
      keyDriver:
        'Key driver: High summer water demand from existing commercial campuses competes with local aquifer recovery. Closed-loop or hybrid cooling is recommended.',
    },
    comparison: {
      groundwaterVulnerability: 'Moderate-High (14.8 m bgl)',
      heatVulnerability: 'Moderate (36.2 °C peak)',
      nearbyPopulation: '142,000 (5 km radius)',
      greenSpaceAvailability: '18.4 % (scrub & river buffer)',
      overallAssessment: 'Moderate • Hybrid cooling advised',
      overallRiskLevel: 'moderate',
    },
    simulationDefaults: {
      capacityMw: 25,
      waterMld: 1.8,
      cooling: 'evaporative',
      landHa: 4.5,
      baseExposedPop2km: 22100,
    },
  },
  {
    id: 'kharadi',
    name: 'Kharadi EON Zone',
    shortName: 'Kharadi EON',
    corridor: 'Haveli Taluka • Eastern IT & Mula-Mutha Corridor',
    coordinates: [18.5515, 73.9477],
    coordinatesLabel: '18.5515° N, 73.9477° E',
    overallVulnerabilityLabel: 'Elevated Vulnerability',
    overallRiskLevel: 'high',
    summary:
      'High-density eastern IT and residential corridor bordering the Mula-Mutha river plain. Elevated daytime surface heat and substantial nearby residential density warrant careful waste-heat and water management.',
    overviewMetrics: {
      groundwaterDepthM: 12.1,
      groundwaterNote: 'Pre-monsoon baseline',
      peakSummerTempC: 37.8,
      peakTempNote: 'Apr–May mean max',
      greenCoverPct: 11.2,
      greenCoverNote: 'Low urban canopy',
      nearbyPopulation: 218000,
      populationNote: 'Within 5 km radius',
    },
    environment: {
      groundwaterTrendLabel: '-1.1 m / 5 yr',
      groundwaterTrendRisk: 'moderate',
      sparklinePoints: '10,22 75,26 140,29 205,35 270,40 310,44',
      aquiferNote:
        'Alluvial river-margin soils allow moderate seasonal recharge, though impervious concrete surfaces reduce local infiltration.',
      annualRainfallMm: 710,
      nearestGreenBuffer: 'Mula-Mutha Riparian Belt (1.8 km)',
    },
    community: {
      narrative:
        'Dense apartment townships across Kharadi, Viman Nagar, and Wagholi experience strong summer heat-island retention and peak utility load.',
      populationDensityLabel: '7,420 / km²',
      nearbyCommunities: 'Kharadi, Chandan Nagar, Wagholi',
      urbanGrowthRateLabel: '+16.8 % built-up',
    },
    riskAssessment: {
      groundwater: { label: 'Moderate', level: 'moderate' },
      heatIsland: { label: 'High', level: 'high' },
      ecological: { label: 'Moderate', level: 'moderate' },
      keyDriver:
        'Key driver: Dense surrounding urban fabric and limited tree canopy amplify localized exhaust heat. Air-cooled or heat-recovery configurations should be evaluated.',
    },
    comparison: {
      groundwaterVulnerability: 'Moderate (12.1 m bgl)',
      heatVulnerability: 'High (37.8 °C peak)',
      nearbyPopulation: '218,000 (5 km radius)',
      greenSpaceAvailability: '11.2 % (low urban canopy)',
      overallAssessment: 'Elevated • High urban exposure',
      overallRiskLevel: 'high',
    },
    simulationDefaults: {
      capacityMw: 30,
      waterMld: 2.1,
      cooling: 'hybrid',
      landHa: 4.0,
      baseExposedPop2km: 34500,
    },
  },
  {
    id: 'chakan',
    name: 'Chakan MIDC',
    shortName: 'Chakan MIDC',
    corridor: 'Khed Taluka • Northern Industrial Corridor',
    coordinates: [18.7606, 73.8636],
    coordinatesLabel: '18.7606° N, 73.8636° E',
    overallVulnerabilityLabel: 'Moderate Vulnerability',
    overallRiskLevel: 'moderate',
    summary:
      'Established northern industrial estate with lower surrounding residential density, making large campus footprints easier to buffer—but deeper summer groundwater tables require water-conservative cooling.',
    overviewMetrics: {
      groundwaterDepthM: 17.6,
      groundwaterNote: 'Pre-monsoon baseline',
      peakSummerTempC: 38.1,
      peakTempNote: 'Apr–May mean max',
      greenCoverPct: 14.6,
      greenCoverNote: 'Industrial buffer & scrub',
      nearbyPopulation: 64500,
      populationNote: 'Within 5 km radius',
    },
    environment: {
      groundwaterTrendLabel: '-2.1 m / 5 yr',
      groundwaterTrendRisk: 'high',
      sparklinePoints: '10,14 75,22 140,32 205,40 270,50 310,56',
      aquiferNote:
        'Semi-arid northern plateau experiences lower annual rainfall (640 mm) and higher dry-season borewell stress.',
      annualRainfallMm: 640,
      nearestGreenBuffer: 'Bhama River Corridor (5.4 km)',
    },
    community: {
      narrative:
        'Industrial zoning buffers residential settlements in Chakan town and Mahalunge, reducing direct urban heat exposure while rural water supply remains sensitive.',
      populationDensityLabel: '1,920 / km²',
      nearbyCommunities: 'Chakan, Mahalunge, Nighoje',
      urbanGrowthRateLabel: '+11.5 % built-up',
    },
    riskAssessment: {
      groundwater: { label: 'High', level: 'high' },
      heatIsland: { label: 'High', level: 'high' },
      ecological: { label: 'Low', level: 'low' },
      keyDriver:
        'Key driver: Deep pre-monsoon groundwater levels restrict evaporative water abstraction. Closed-loop air cooling or recycled industrial water is strongly advised.',
    },
    comparison: {
      groundwaterVulnerability: 'High (17.6 m bgl)',
      heatVulnerability: 'High (38.1 °C peak)',
      nearbyPopulation: '64,500 (5 km radius)',
      greenSpaceAvailability: '14.6 % (industrial buffer)',
      overallAssessment: 'Moderate • Water-restricted',
      overallRiskLevel: 'moderate',
    },
    simulationDefaults: {
      capacityMw: 40,
      waterMld: 1.4,
      cooling: 'air',
      landHa: 6.5,
      baseExposedPop2km: 11200,
    },
  },
  {
    id: 'magarpatta',
    name: 'Magarpatta / Hadapsar',
    shortName: 'Magarpatta / Hadapsar',
    corridor: 'Hadapsar Ward • South-Eastern Planned Corridor',
    coordinates: [18.5158, 73.9272],
    coordinatesLabel: '18.5158° N, 73.9272° E',
    overallVulnerabilityLabel: 'Low-Moderate Vulnerability',
    overallRiskLevel: 'low',
    summary:
      'Mixed commercial and planned township district featuring stronger canal-fed recharge and landscaped green belts, offering balanced environmental baselines for moderate-scale facilities.',
    overviewMetrics: {
      groundwaterDepthM: 10.4,
      groundwaterNote: 'Pre-monsoon baseline',
      peakSummerTempC: 36.5,
      peakTempNote: 'Apr–May mean max',
      greenCoverPct: 21.0,
      greenCoverNote: 'Planned green belt',
      nearbyPopulation: 195000,
      populationNote: 'Within 5 km radius',
    },
    environment: {
      groundwaterTrendLabel: '-0.6 m / 5 yr',
      groundwaterTrendRisk: 'low',
      sparklinePoints: '10,28 75,30 140,31 205,34 270,36 310,38',
      aquiferNote:
        'Mutha right-bank canal proximity and rainwater harvesting across planned blocks help stabilize shallow water tables.',
      annualRainfallMm: 735,
      nearestGreenBuffer: 'Aditi Garden & Empress Belt (2.6 km)',
    },
    community: {
      narrative:
        'Well-serviced urban infrastructure across Magarpatta, Amanora, and Hadapsar with high municipal coverage and active residential associations.',
      populationDensityLabel: '6,380 / km²',
      nearbyCommunities: 'Magarpatta, Hadapsar, Mundhwa',
      urbanGrowthRateLabel: '+9.4 % built-up',
    },
    riskAssessment: {
      groundwater: { label: 'Low-Moderate', level: 'low' },
      heatIsland: { label: 'Moderate', level: 'moderate' },
      ecological: { label: 'Low', level: 'low' },
      keyDriver:
        'Key driver: Relatively favourable groundwater baseline; site planning should focus on acoustic shielding and preserving township green corridors.',
    },
    comparison: {
      groundwaterVulnerability: 'Low-Moderate (10.4 m bgl)',
      heatVulnerability: 'Moderate (36.5 °C peak)',
      nearbyPopulation: '195,000 (5 km radius)',
      greenSpaceAvailability: '21.0 % (planned green belt)',
      overallAssessment: 'Favourable • Lower water stress',
      overallRiskLevel: 'low',
    },
    simulationDefaults: {
      capacityMw: 20,
      waterMld: 1.5,
      cooling: 'hybrid',
      landHa: 3.5,
      baseExposedPop2km: 31200,
    },
  },
  {
    id: 'baner',
    name: 'Baner–Balewadi',
    shortName: 'Baner–Balewadi',
    corridor: 'Western Urban Corridor • Baner Hill & Mula Basin',
    coordinates: [18.5679, 73.7707],
    coordinatesLabel: '18.5679° N, 73.7707° E',
    overallVulnerabilityLabel: 'Low-Moderate Vulnerability',
    overallRiskLevel: 'low',
    summary:
      'Cooler western corridor flanked by Baner-Pashan biodiversity hills and the Mula river. Preserving hill-slope buffers and tree cover is essential to maintain its natural microclimate advantage.',
    overviewMetrics: {
      groundwaterDepthM: 13.2,
      groundwaterNote: 'Pre-monsoon baseline',
      peakSummerTempC: 35.4,
      peakTempNote: 'Apr–May mean max',
      greenCoverPct: 23.5,
      greenCoverNote: 'Hill & river corridor',
      nearbyPopulation: 168000,
      populationNote: 'Within 5 km radius',
    },
    environment: {
      groundwaterTrendLabel: '-0.9 m / 5 yr',
      groundwaterTrendRisk: 'low',
      sparklinePoints: '10,24 75,27 140,30 205,33 270,37 310,41',
      aquiferNote:
        'Higher western rainfall (815 mm) and vegetated hill slopes support recharge when hill-base runoff zones remain permeable.',
      annualRainfallMm: 815,
      nearestGreenBuffer: 'Baner–Pashan Tekdi Reserve (1.2 km)',
    },
    community: {
      narrative:
        'Rapidly growing residential and commercial neighbourhoods in Baner, Balewadi, and Sus prioritize green-space conservation and flood-free stormwater drainage.',
      populationDensityLabel: '5,240 / km²',
      nearbyCommunities: 'Baner, Balewadi, Pashan',
      urbanGrowthRateLabel: '+13.1 % built-up',
    },
    riskAssessment: {
      groundwater: { label: 'Moderate', level: 'moderate' },
      heatIsland: { label: 'Low-Moderate', level: 'low' },
      ecological: { label: 'Moderate', level: 'moderate' },
      keyDriver:
        'Key driver: Proximity to Baner-Pashan hill reserve requires strict setback adherence and low-footprint site design to protect biodiversity corridors.',
    },
    comparison: {
      groundwaterVulnerability: 'Moderate (13.2 m bgl)',
      heatVulnerability: 'Low-Moderate (35.4 °C peak)',
      nearbyPopulation: '168,000 (5 km radius)',
      greenSpaceAvailability: '23.5 % (hill & river corridor)',
      overallAssessment: 'Favourable • Preserve hill buffer',
      overallRiskLevel: 'low',
    },
    simulationDefaults: {
      capacityMw: 20,
      waterMld: 1.4,
      cooling: 'hybrid',
      landHa: 3.0,
      baseExposedPop2km: 26800,
    },
  },
];

export function getSiteById(id?: string | null): PuneSite {
  return PUNE_SITES.find((site) => site.id === id) ?? PUNE_SITES[0];
}

export function getRiskBadgeClasses(level: RiskLevel): {
  container: string;
  dot: string;
  text: string;
} {
  switch (level) {
    case 'low':
      return {
        container:
          'bg-risk-low-container text-on-risk-low-container border border-env-vegetation/25',
        dot: 'bg-env-vegetation',
        text: 'text-env-vegetation-deep',
      };
    case 'high':
      return {
        container:
          'bg-risk-high-container text-on-risk-high-container border border-risk-high/25',
        dot: 'bg-risk-high',
        text: 'text-risk-high',
      };
    case 'moderate':
    default:
      return {
        container:
          'bg-risk-moderate-container text-on-risk-moderate-container border border-env-climate/30',
        dot: 'bg-env-climate',
        text: 'text-env-climate-deep',
      };
  }
}

/**
 * Demonstrative overlay geometry placeholders for the Pune Leaflet map container.
 * Full separate environmental GIS layers will be wired in the next stage.
 */
export const DEMO_MAP_LAYERS = {
  groundwaterStations: [
    { id: 'gw-1', label: 'Maan-Hinjewadi Well (Demo)', coords: [18.584, 73.752] as [number, number], depth: '14.8 m bgl' },
    { id: 'gw-2', label: 'Pimpri-Chinchwad Station (Demo)', coords: [18.629, 73.799] as [number, number], depth: '13.5 m bgl' },
    { id: 'gw-3', label: 'Chakan Plateau Well (Demo)', coords: [18.748, 73.875] as [number, number], depth: '17.6 m bgl' },
    { id: 'gw-4', label: 'Kharadi Riparian Well (Demo)', coords: [18.545, 73.938] as [number, number], depth: '12.1 m bgl' },
    { id: 'gw-5', label: 'Hadapsar Canal Station (Demo)', coords: [18.508, 73.935] as [number, number], depth: '10.4 m bgl' },
  ],
  populationClusters: [
    { id: 'pop-1', label: 'Shivajinagar–Core Pune (Demo)', coords: [18.5308, 73.8475] as [number, number], radiusM: 3200 },
    { id: 'pop-2', label: 'Pimpri-Chinchwad Belt (Demo)', coords: [18.6298, 73.7997] as [number, number], radiusM: 3000 },
    { id: 'pop-3', label: 'Kharadi–Viman Nagar (Demo)', coords: [18.556, 73.928] as [number, number], radiusM: 2600 },
    { id: 'pop-4', label: 'Hadapsar–Magarpatta (Demo)', coords: [18.512, 73.925] as [number, number], radiusM: 2500 },
    { id: 'pop-5', label: 'Wakad–Hinjewadi Fringe (Demo)', coords: [18.595, 73.76] as [number, number], radiusM: 2200 },
  ],
  parksAndGreenSpaces: [
    {
      id: 'park-1',
      label: 'Vetal Tekdi / ARAI Hills (Demo)',
      coords: [18.526, 73.816] as [number, number],
      radiusM: 1700,
    },
    {
      id: 'park-2',
      label: 'Baner–Pashan Biodiversity Hill (Demo)',
      coords: [18.552, 73.791] as [number, number],
      radiusM: 1400,
    },
    {
      id: 'park-3',
      label: 'Empress Garden & Koregaon Belt (Demo)',
      coords: [18.522, 73.896] as [number, number],
      radiusM: 1300,
    },
    {
      id: 'park-4',
      label: 'Taljai Forest Park (Demo)',
      coords: [18.477, 73.844] as [number, number],
      radiusM: 1500,
    },
  ],
  climateHeatZones: [
    { id: 'clim-1', label: 'Central Urban Heat Zone (Demo)', coords: [18.525, 73.856] as [number, number], radiusM: 3600 },
    { id: 'clim-2', label: 'Eastern Corridor Warm Pocket (Demo)', coords: [18.553, 73.942] as [number, number], radiusM: 2800 },
    { id: 'clim-3', label: 'Northern Industrial Heat Zone (Demo)', coords: [18.758, 73.864] as [number, number], radiusM: 2900 },
    { id: 'clim-4', label: 'Western Peri-Urban Corridor (Demo)', coords: [18.59, 73.742] as [number, number], radiusM: 2500 },
  ],
};
