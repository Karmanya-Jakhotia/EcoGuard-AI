import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import maplibregl, {
  type GeoJSONSource,
  type Map as MapLibreMap,
  type Marker as MapLibreMarker,
  type StyleSpecification,
} from 'maplibre-gl';
import {
  DEMO_MAP_LAYERS,
  PUNE_CENTER,
  PUNE_DEFAULT_ZOOM,
  PUNE_SITES,
  type PuneSite,
} from '../data/puneSites';

export interface MapLayerVisibility {
  groundwater: boolean;
  population: boolean;
  parks: boolean;
  climate: boolean;
  terrain3d?: boolean;
  buildings3d?: boolean;
}

interface PuneMapContainerProps {
  mode: 'explore' | 'detail';
  selectedSiteId?: string;
  onSelectSite: (siteId: string) => void;
  layers?: MapLayerVisibility;
  className?: string;
  heightClass?: string;
}

type MapStatus = 'loading' | 'ready' | 'missing-key' | 'invalid-key' | 'error';

const TERRAIN_SOURCE_ID = 'maptiler-terrain-rgb';
const HILLSHADE_LAYER_ID = 'ecoguard-terrain-hillshade';
const BUILDINGS_3D_LAYER_ID = 'ecoguard-3d-buildings';

const PARKS_SOURCE_ID = 'ecoguard-parks-src';
const POPULATION_SOURCE_ID = 'ecoguard-population-src';
const CLIMATE_SOURCE_ID = 'ecoguard-climate-src';
const GROUNDWATER_SOURCE_ID = 'ecoguard-groundwater-src';
const BUFFER_SOURCE_ID = 'ecoguard-site-buffer-src';

function getConfiguredApiKey(): string | null {
  const raw = import.meta.env.VITE_MAPTILER_API_KEY?.trim() ?? '';
  if (!raw) return null;
  const lower = raw.toLowerCase();
  if (
    lower.includes('your_maptiler') ||
    lower.includes('your-maptiler') ||
    lower.includes('replace_me') ||
    lower === 'undefined' ||
    lower === 'null' ||
    raw.length < 8
  ) {
    return null;
  }
  return raw;
}

function toLngLat([lat, lng]: [number, number]): [number, number] {
  return [lng, lat];
}

/**
 * Generates a geodesic circular GeoJSON polygon ring ([lng, lat][]) for draping
 * buffer zones and environmental layers accurately over 3D terrain.
 */
function createGeodesicCircle(
  centerLatLng: [number, number],
  radiusMeters: number,
  steps = 64
): [number, number][] {
  const [lat, lng] = centerLatLng;
  const earthRadius = 6378137;
  const latRad = (lat * Math.PI) / 180;
  const ring: [number, number][] = [];

  for (let i = 0; i <= steps; i += 1) {
    const angle = (i / steps) * 2 * Math.PI;
    const dLat = (radiusMeters * Math.cos(angle)) / earthRadius;
    const dLng =
      (radiusMeters * Math.sin(angle)) / (earthRadius * Math.cos(latRad));
    ring.push([lng + (dLng * 180) / Math.PI, lat + (dLat * 180) / Math.PI]);
  }
  return ring;
}

function buildParksGeoJson(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: DEMO_MAP_LAYERS.parksAndGreenSpaces.map((park) => ({
      type: 'Feature',
      properties: { id: park.id, label: park.label, category: 'Parks & green spaces' },
      geometry: {
        type: 'Polygon',
        coordinates: [createGeodesicCircle(park.coords, park.radiusM)],
      },
    })),
  };
}

function buildPopulationGeoJson(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: DEMO_MAP_LAYERS.populationClusters.map((cluster) => ({
      type: 'Feature',
      properties: {
        id: cluster.id,
        label: cluster.label,
        category: 'Population distribution',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [createGeodesicCircle(cluster.coords, cluster.radiusM)],
      },
    })),
  };
}

function buildClimateGeoJson(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: DEMO_MAP_LAYERS.climateHeatZones.map((zone) => ({
      type: 'Feature',
      properties: { id: zone.id, label: zone.label, category: 'Climate & heat zone' },
      geometry: {
        type: 'Polygon',
        coordinates: [createGeodesicCircle(zone.coords, zone.radiusM)],
      },
    })),
  };
}

function buildGroundwaterGeoJson(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: DEMO_MAP_LAYERS.groundwaterStations.map((station) => ({
      type: 'Feature',
      properties: {
        id: station.id,
        label: `${station.label} • ${station.depth}`,
        category: 'Groundwater station',
      },
      geometry: {
        type: 'Point',
        coordinates: toLngLat(station.coords),
      },
    })),
  };
}

function buildSiteBufferGeoJson(site?: PuneSite): GeoJSON.FeatureCollection {
  if (!site) {
    return { type: 'FeatureCollection', features: [] };
  }
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { id: site.id, label: `${site.name} — 2 km assessment buffer` },
        geometry: {
          type: 'Polygon',
          coordinates: [createGeodesicCircle(site.coordinates, 2000)],
        },
      },
    ],
  };
}

function createSiteMarkerElement(
  site: PuneSite,
  isSelected: boolean,
  isDetailMode: boolean,
  onClick: () => void
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', `Inspect ${site.name}`);
  button.style.background = 'transparent';
  button.style.border = 'none';
  button.style.padding = '0';
  button.style.cursor = 'pointer';

  const labelText = isDetailMode && !isSelected ? site.shortName : site.name;

  if (isDetailMode && !isSelected) {
    button.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
        <span style="white-space:nowrap;padding:2px 8px;border-radius:6px;background:#FFFFFF;border:1px solid #CDD5D1;color:#50606C;font-family:Manrope,sans-serif;font-size:12px;font-weight:500;line-height:14px;box-shadow:0 1px 4px rgba(23,43,58,0.08);">
          ${labelText}
        </span>
        <span style="width:12px;height:12px;border-radius:9999px;background:#4C6070;border:2px solid #FFFFFF;box-shadow:0 1px 3px rgba(23,43,58,0.2);"></span>
      </div>
    `;
  } else {
    const borderColor = isSelected ? '#159D98' : '#CDD5D1';
    const textColor = isSelected ? '#0E6663' : '#172B3A';
    const dotBg = isSelected ? '#159D98' : '#172B3A';
    const dotSize = isSelected ? 18 : 15;

    button.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:5px;">
        <span style="white-space:nowrap;padding:4px 10px;border-radius:6px;background:#FFFFFF;border:1px solid ${borderColor};color:${textColor};font-family:Manrope,sans-serif;font-size:12px;font-weight:600;line-height:14px;box-shadow:0 2px 8px rgba(23,43,58,0.12);">
          ${labelText}
        </span>
        <span style="width:${dotSize}px;height:${dotSize}px;border-radius:9999px;background:${dotBg};border:2.5px solid #FFFFFF;box-shadow:0 2px 6px rgba(23,43,58,0.26);"></span>
      </div>
    `;
  }

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    onClick();
  });

  return button;
}

/**
 * Harmonizes MapTiler vector basemap layers (water bodies, parks/green spaces, roads)
 * with EcoGuard AI's calm environmental palette without breaking style filters.
 */
function harmonizeVectorBasemap(map: MapLibreMap) {
  const style = map.getStyle();
  if (!style?.layers) return;

  for (const layer of style.layers) {
    const id = layer.id.toLowerCase();
    const sourceLayer =
      'source-layer' in layer && typeof layer['source-layer'] === 'string'
        ? layer['source-layer'].toLowerCase()
        : '';

    try {
      // Water bodies & rivers (Mula-Mutha, Khadakwasla, Pashan Lake)
      if (layer.type === 'fill' && (sourceLayer === 'water' || id.includes('water'))) {
        map.setPaintProperty(layer.id, 'fill-color', '#C5E1F2');
      } else if (
        layer.type === 'line' &&
        (sourceLayer === 'waterway' || id.includes('waterway') || id.includes('river'))
      ) {
        map.setPaintProperty(layer.id, 'line-color', '#8CC4E6');
      }
      // Parks & vegetation landcover
      else if (
        layer.type === 'fill' &&
        (sourceLayer === 'park' ||
          id.includes('park') ||
          id.includes('wood') ||
          id.includes('forest') ||
          id.includes('grass') ||
          id.includes('green'))
      ) {
        map.setPaintProperty(layer.id, 'fill-color', '#DCECE1');
      }
      // Subtle road refinement so arterial corridors stay crisp
      else if (
        layer.type === 'line' &&
        sourceLayer === 'transportation' &&
        (id.includes('motorway') || id.includes('trunk') || id.includes('primary')) &&
        !id.includes('casing')
      ) {
        map.setPaintProperty(layer.id, 'line-color', '#FFFFFF');
      }
    } catch {
      // Ignore layers whose paint expressions do not accept direct overrides
    }
  }
}

function findBuildingVectorSource(style: StyleSpecification): {
  sourceId: string | null;
  sourceLayer: string;
  firstSymbolLayerId?: string;
} {
  let firstSymbolLayerId: string | undefined;
  let detectedSource: string | null = null;
  let detectedSourceLayer = 'building';

  for (const layer of style.layers ?? []) {
    if (
      !firstSymbolLayerId &&
      layer.type === 'symbol' &&
      layer.layout &&
      'text-field' in layer.layout
    ) {
      firstSymbolLayerId = layer.id;
    }
    if (
      !detectedSource &&
      'source' in layer &&
      typeof layer.source === 'string' &&
      'source-layer' in layer &&
      typeof layer['source-layer'] === 'string' &&
      layer['source-layer'].toLowerCase().includes('building')
    ) {
      detectedSource = layer.source;
      detectedSourceLayer = layer['source-layer'];
    }
  }

  if (!detectedSource && style.sources) {
    for (const [id, src] of Object.entries(style.sources)) {
      if (src.type === 'vector') {
        detectedSource = id;
        break;
      }
    }
  }

  return {
    sourceId: detectedSource,
    sourceLayer: detectedSourceLayer,
    firstSymbolLayerId,
  };
}

function computeScaleLabel(zoom: number): string {
  // Ground meters per pixel at Pune's latitude (~18.56° N) for a 60 px scale bar
  const metersPerPixel = (156543.03392 * Math.cos((18.56 * Math.PI) / 180)) / Math.pow(2, zoom);
  const meters = metersPerPixel * 64;
  if (meters >= 1000) {
    const km = meters / 1000;
    if (km >= 10) return `${Math.round(km / 5) * 5} km`;
    if (km >= 2) return `${Math.round(km)} km`;
    return `${km.toFixed(1)} km`;
  }
  const roundedM = Math.max(50, Math.round(meters / 50) * 50);
  return `${roundedM} m`;
}

export function PuneMapContainer({
  mode,
  selectedSiteId,
  onSelectSite,
  layers = {
    groundwater: true,
    population: false,
    parks: false,
    climate: false,
    terrain3d: true,
    buildings3d: true,
  },
  className = '',
  heightClass = 'min-h-[680px] h-[680px]',
}: PuneMapContainerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<MapLibreMarker[]>([]);
  const onSelectSiteRef = useRef(onSelectSite);
  onSelectSiteRef.current = onSelectSite;

  const apiKey = useMemo(() => getConfiguredApiKey(), []);
  const [retryCount, setRetryCount] = useState(0);
  const [mapStatus, setMapStatus] = useState<MapStatus>(
    apiKey ? 'loading' : 'missing-key'
  );
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [is3DEnabled, setIs3DEnabled] = useState<boolean>(true);
  const [zoomLevel, setZoomLevel] = useState<number>(
    mode === 'detail' ? 13.4 : PUNE_DEFAULT_ZOOM + 0.4
  );
  const [styleLoaded, setStyleLoaded] = useState<boolean>(false);

  const selectedSite = useMemo(
    () => PUNE_SITES.find((s) => s.id === selectedSiteId),
    [selectedSiteId]
  );

  const initialCamera = useMemo(() => {
    if (mode === 'detail' && selectedSite) {
      return {
        center: toLngLat(selectedSite.coordinates),
        zoom: 13.4,
        pitch: 50,
        bearing: -14,
      };
    }
    return {
      center: toLngLat(PUNE_CENTER),
      zoom: PUNE_DEFAULT_ZOOM + 0.4,
      pitch: 42,
      bearing: -10,
    };
  }, [mode, selectedSite]);

  const terrainActive = is3DEnabled && (layers.terrain3d ?? true);
  const buildingsActive = is3DEnabled && (layers.buildings3d ?? true);

  // Initialize MapLibre GL JS with MapTiler vector basemap + 3D Terrain RGB + 3D buildings
  useEffect(() => {
    if (!apiKey) {
      setMapStatus('missing-key');
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    const abortController = new AbortController();
    setMapStatus('loading');
    setErrorMessage('');
    setStyleLoaded(false);

    const styleUrl = `https://api.maptiler.com/maps/streets-v2-light/style.json?key=${encodeURIComponent(
      apiKey
    )}`;

    async function initMap() {
      try {
        // Preflight style JSON fetch to detect invalid/unauthorized API keys cleanly
        const response = await fetch(styleUrl, { signal: abortController.signal });
        if (response.status === 401 || response.status === 403) {
          if (!cancelled) {
            setMapStatus('invalid-key');
            setErrorMessage(
              `MapTiler rejected the API key (HTTP ${response.status}). Verify VITE_MAPTILER_API_KEY and allowed origins.`
            );
          }
          return;
        }
        if (!response.ok) {
          if (!cancelled) {
            setMapStatus('error');
            setErrorMessage(
              `Unable to load MapTiler basemap style (HTTP ${response.status}).`
            );
          }
          return;
        }

        const styleJson = (await response.json()) as StyleSpecification;
        if (cancelled || !containerRef.current) return;

        const map = new maplibregl.Map({
          container: containerRef.current,
          style: styleJson,
          center: initialCamera.center,
          zoom: initialCamera.zoom,
          minZoom: 9.5,
          maxZoom: 18,
          pitch: initialCamera.pitch,
          bearing: initialCamera.bearing,
          maxPitch: 68,
          attributionControl: false,
        });

        mapRef.current = map;

        const popup = new maplibregl.Popup({
          closeButton: false,
          closeOnClick: false,
          offset: 10,
          className: 'ecoguard-maplibre-popup',
        });

        map.on('zoom', () => {
          setZoomLevel(map.getZoom());
        });

        map.on('error', (event) => {
          const err = event.error as { status?: number; message?: string } | undefined;
          if (err?.status === 401 || err?.status === 403) {
            if (!cancelled) {
              setMapStatus('invalid-key');
              setErrorMessage(
                'MapTiler returned an authorization error while fetching tiles. Check VITE_MAPTILER_API_KEY.'
              );
            }
          }
        });

        map.on('load', () => {
          if (cancelled) return;

          // 1. Harmonize basemap roads, parks, and water bodies to EcoGuard palette
          harmonizeVectorBasemap(map);

          // 2. Add MapTiler Terrain RGB 3D elevation source + subtle hillshade
          if (!map.getSource(TERRAIN_SOURCE_ID)) {
            map.addSource(TERRAIN_SOURCE_ID, {
              type: 'raster-dem',
              url: `https://api.maptiler.com/tiles/terrain-rgb-v2/tiles.json?key=${encodeURIComponent(
                apiKey!
              )}`,
              tileSize: 256,
              maxzoom: 14,
            });
          }

          const { sourceId, sourceLayer, firstSymbolLayerId } =
            findBuildingVectorSource(map.getStyle());

          if (!map.getLayer(HILLSHADE_LAYER_ID)) {
            map.addLayer(
              {
                id: HILLSHADE_LAYER_ID,
                type: 'hillshade',
                source: TERRAIN_SOURCE_ID,
                paint: {
                  'hillshade-shadow-color': '#172B3A',
                  'hillshade-highlight-color': '#FFFFFF',
                  'hillshade-accent-color': '#57966B',
                  'hillshade-exaggeration': 0.22,
                },
              },
              firstSymbolLayerId
            );
          }

          map.setTerrain({
            source: TERRAIN_SOURCE_ID,
            exaggeration: 1.45,
          });

          // 3. Add 3D Building Extrusion layer from MapTiler vector tiles
          if (sourceId && !map.getLayer(BUILDINGS_3D_LAYER_ID)) {
            map.addLayer(
              {
                id: BUILDINGS_3D_LAYER_ID,
                type: 'fill-extrusion',
                source: sourceId,
                'source-layer': sourceLayer,
                minzoom: 12,
                paint: {
                  'fill-extrusion-color': [
                    'interpolate',
                    ['linear'],
                    ['coalesce', ['get', 'render_height'], ['get', 'height'], 8],
                    0,
                    '#E8ECEA',
                    20,
                    '#D4DFE5',
                    55,
                    '#B5C7D3',
                  ],
                  'fill-extrusion-height': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    12,
                    0,
                    12.6,
                    ['coalesce', ['get', 'render_height'], ['get', 'height'], 10],
                  ],
                  'fill-extrusion-base': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    12,
                    0,
                    12.6,
                    ['coalesce', ['get', 'render_min_height'], ['get', 'min_height'], 0],
                  ],
                  'fill-extrusion-opacity': 0.82,
                },
              },
              firstSymbolLayerId
            );
          }

          // 4. Add Environmental Impact GeoJSON Sources & Domain-Coloured Layers
          map.addSource(PARKS_SOURCE_ID, {
            type: 'geojson',
            data: buildParksGeoJson(),
          });
          map.addLayer(
            {
              id: 'ecoguard-parks-fill',
              type: 'fill',
              source: PARKS_SOURCE_ID,
              paint: {
                'fill-color': '#57966B',
                'fill-opacity': 0.28,
              },
            },
            firstSymbolLayerId
          );
          map.addLayer(
            {
              id: 'ecoguard-parks-line',
              type: 'line',
              source: PARKS_SOURCE_ID,
              paint: {
                'line-color': '#57966B',
                'line-width': 1.5,
              },
            },
            firstSymbolLayerId
          );

          map.addSource(POPULATION_SOURCE_ID, {
            type: 'geojson',
            data: buildPopulationGeoJson(),
          });
          map.addLayer(
            {
              id: 'ecoguard-population-fill',
              type: 'fill',
              source: POPULATION_SOURCE_ID,
              paint: {
                'fill-color': '#8173B5',
                'fill-opacity': 0.2,
              },
            },
            firstSymbolLayerId
          );
          map.addLayer(
            {
              id: 'ecoguard-population-line',
              type: 'line',
              source: POPULATION_SOURCE_ID,
              paint: {
                'line-color': '#8173B5',
                'line-width': 1.25,
              },
            },
            firstSymbolLayerId
          );

          map.addSource(CLIMATE_SOURCE_ID, {
            type: 'geojson',
            data: buildClimateGeoJson(),
          });
          map.addLayer(
            {
              id: 'ecoguard-climate-fill',
              type: 'fill',
              source: CLIMATE_SOURCE_ID,
              paint: {
                'fill-color': '#E5A33B',
                'fill-opacity': 0.2,
              },
            },
            firstSymbolLayerId
          );
          map.addLayer(
            {
              id: 'ecoguard-climate-line',
              type: 'line',
              source: CLIMATE_SOURCE_ID,
              paint: {
                'line-color': '#E5A33B',
                'line-width': 1.5,
                'line-dasharray': [3, 2],
              },
            },
            firstSymbolLayerId
          );

          map.addSource(GROUNDWATER_SOURCE_ID, {
            type: 'geojson',
            data: buildGroundwaterGeoJson(),
          });
          map.addLayer({
            id: 'ecoguard-groundwater-points',
            type: 'circle',
            source: GROUNDWATER_SOURCE_ID,
            paint: {
              'circle-radius': 6.5,
              'circle-color': '#FFFFFF',
              'circle-stroke-color': '#3998D5',
              'circle-stroke-width': 2.5,
            },
          });

          // Selected site 2 km assessment buffer ring (detail mode)
          map.addSource(BUFFER_SOURCE_ID, {
            type: 'geojson',
            data: buildSiteBufferGeoJson(selectedSite),
          });
          map.addLayer(
            {
              id: 'ecoguard-buffer-fill',
              type: 'fill',
              source: BUFFER_SOURCE_ID,
              paint: {
                'fill-color': '#159D98',
                'fill-opacity': 0.1,
              },
            },
            firstSymbolLayerId
          );
          map.addLayer(
            {
              id: 'ecoguard-buffer-line',
              type: 'line',
              source: BUFFER_SOURCE_ID,
              paint: {
                'line-color': '#159D98',
                'line-width': 1.75,
                'line-dasharray': [4, 3],
              },
            },
            firstSymbolLayerId
          );

          // Interactive hover tooltips for all environmental layers
          const interactiveLayers = [
            'ecoguard-groundwater-points',
            'ecoguard-parks-fill',
            'ecoguard-population-fill',
            'ecoguard-climate-fill',
          ];

          for (const layerId of interactiveLayers) {
            map.on('mousemove', layerId, (e) => {
              const feature = e.features?.[0];
              const label = feature?.properties?.label;
              if (!label) return;
              map.getCanvas().style.cursor = 'pointer';
              popup.setLngLat(e.lngLat).setText(String(label)).addTo(map);
            });

            map.on('mouseleave', layerId, () => {
              map.getCanvas().style.cursor = '';
              popup.remove();
            });
          }

          setStyleLoaded(true);
          setMapStatus('ready');
          map.resize();
        });
      } catch (err) {
        if (cancelled || abortController.signal.aborted) return;
        setMapStatus('error');
        setErrorMessage(
          err instanceof Error
            ? `Unable to connect to MapTiler: ${err.message}`
            : 'Unable to connect to MapTiler tile service.'
        );
      }
    }

    initMap();

    return () => {
      cancelled = true;
      abortController.abort();
      for (const marker of markersRef.current) {
        marker.remove();
      }
      markersRef.current = [];
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // Only re-initialize map instance when API key, mode, or manual retry changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, mode, retryCount]);

  // Synchronize environmental impact layer & 3D terrain/building visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleLoaded) return;

    const setVis = (layerId: string, visible: boolean) => {
      if (map.getLayer(layerId)) {
        map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
      }
    };

    const isExplore = mode === 'explore';
    setVis('ecoguard-parks-fill', isExplore && layers.parks);
    setVis('ecoguard-parks-line', isExplore && layers.parks);
    setVis('ecoguard-population-fill', isExplore && layers.population);
    setVis('ecoguard-population-line', isExplore && layers.population);
    setVis('ecoguard-climate-fill', isExplore && layers.climate);
    setVis('ecoguard-climate-line', isExplore && layers.climate);
    setVis('ecoguard-groundwater-points', isExplore && layers.groundwater);

    setVis('ecoguard-buffer-fill', mode === 'detail' && Boolean(selectedSite));
    setVis('ecoguard-buffer-line', mode === 'detail' && Boolean(selectedSite));

    // Toggle 3D Terrain RGB elevation and hillshade
    if (map.getSource(TERRAIN_SOURCE_ID)) {
      map.setTerrain(
        terrainActive ? { source: TERRAIN_SOURCE_ID, exaggeration: 1.45 } : null
      );
    }
    setVis(HILLSHADE_LAYER_ID, terrainActive);
    setVis(BUILDINGS_3D_LAYER_ID, buildingsActive);
  }, [
    styleLoaded,
    mode,
    layers.parks,
    layers.population,
    layers.climate,
    layers.groundwater,
    terrainActive,
    buildingsActive,
    selectedSite,
  ]);

  // Smoothly fly camera & update 2 km buffer ring when selected site changes in detail mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleLoaded) return;

    const bufferSource = map.getSource(BUFFER_SOURCE_ID) as GeoJSONSource | undefined;
    if (bufferSource) {
      bufferSource.setData(
        mode === 'detail' ? buildSiteBufferGeoJson(selectedSite) : buildSiteBufferGeoJson()
      );
    }

    if (mode === 'detail' && selectedSite) {
      map.flyTo({
        center: toLngLat(selectedSite.coordinates),
        zoom: 13.4,
        pitch: is3DEnabled ? 50 : 0,
        bearing: is3DEnabled ? -14 : 0,
        duration: 750,
        essential: true,
      });
    }
  }, [styleLoaded, mode, selectedSite, is3DEnabled]);

  // Render interactive Pune candidate site markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleLoaded) return;

    for (const marker of markersRef.current) {
      marker.remove();
    }
    markersRef.current = [];

    const nextMarkers = PUNE_SITES.map((site) => {
      const isSelected = site.id === selectedSiteId;
      const el = createSiteMarkerElement(site, isSelected, mode === 'detail', () =>
        onSelectSiteRef.current(site.id)
      );
      return new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat(toLngLat(site.coordinates))
        .addTo(map);
    });

    markersRef.current = nextMarkers;
  }, [styleLoaded, selectedSiteId, mode]);

  // Resize observer so MapLibre always fills container cleanly across sidebar/viewport changes
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      mapRef.current?.resize();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const handleZoomIn = useCallback(() => {
    mapRef.current?.zoomIn({ duration: 220 });
  }, []);

  const handleZoomOut = useCallback(() => {
    mapRef.current?.zoomOut({ duration: 220 });
  }, []);

  const handleToggle3D = useCallback(() => {
    setIs3DEnabled((prev) => {
      const next = !prev;
      const map = mapRef.current;
      if (map) {
        map.easeTo({
          pitch: next ? (mode === 'detail' ? 50 : 42) : 0,
          bearing: next ? (mode === 'detail' ? -14 : -10) : 0,
          duration: 450,
        });
      }
      return next;
    });
  }, [mode]);

  const handleResetView = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: initialCamera.center,
      zoom: initialCamera.zoom,
      pitch: is3DEnabled ? initialCamera.pitch : 0,
      bearing: is3DEnabled ? initialCamera.bearing : 0,
      duration: 600,
    });
  }, [initialCamera, is3DEnabled]);

  const scaleLabel = useMemo(() => computeScaleLabel(zoomLevel), [zoomLevel]);

  const showFallback =
    mapStatus === 'missing-key' ||
    mapStatus === 'invalid-key' ||
    mapStatus === 'error';

  return (
    <div className={`relative w-full isolate ${heightClass} ${className}`}>
      {/* MapLibre GL JS WebGL Canvas */}
      <div
        ref={containerRef}
        aria-label="Interactive 3D Pune environmental map"
        className="ecoguard-maplibre-canvas absolute inset-0 w-full h-full z-0"
      />

      {/* Subtle Loading Indicator */}
      {mapStatus === 'loading' && (
        <div className="absolute inset-0 z-[520] flex items-center justify-center bg-light-surface-container-low/80 backdrop-blur-[1px] pointer-events-none">
          <div className="flex items-center gap-2.5 bg-light-surface border border-light-outline-variant rounded-md px-4 py-2.5 shadow-card">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-teal animate-pulse" />
            <span className="font-mono text-mono-sm text-brand-navy">
              Loading Pune 3D terrain &amp; vector basemap…
            </span>
          </div>
        </div>
      )}

      {/* Graceful Missing / Invalid API Key Fallback */}
      {showFallback && (
        <div className="absolute inset-0 z-[550] flex items-center justify-center bg-light-background/95 p-6">
          <div className="max-w-lg w-full bg-light-surface border border-light-outline-variant rounded-md p-6 shadow-float flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded bg-env-climate-soft text-env-climate inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {mapStatus === 'missing-key' ? 'vpn_key' : 'map'}
                </span>
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-brand-teal-deep">
                  MapTiler + MapLibre GL Configuration
                </span>
                <h2 className="font-headline text-headline-md text-brand-navy">
                  {mapStatus === 'missing-key'
                    ? 'MapTiler API key not configured'
                    : mapStatus === 'invalid-key'
                      ? 'MapTiler API key could not be verified'
                      : 'MapTiler basemap temporarily unavailable'}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {mapStatus === 'missing-key'
                    ? 'Add your MapTiler key to an environment file to enable the interactive 3D Pune vector map, elevation terrain, and building extrusions.'
                    : errorMessage ||
                      'Check that VITE_MAPTILER_API_KEY is valid and allows requests from localhost.'}
                </p>
              </div>
            </div>

            <div className="rounded bg-light-background border border-light-surface-variant p-3.5 font-mono text-[12px] text-brand-navy overflow-x-auto">
              <div className="text-light-on-surface-variant mb-1">
                # Create .env.local in the project root, then restart Vite:
              </div>
              <div>VITE_MAPTILER_API_KEY=your_maptiler_api_key</div>
            </div>

            {mapStatus !== 'missing-key' && (
              <div>
                <button
                  type="button"
                  onClick={() => setRetryCount((c) => c + 1)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-tertiary font-label text-label-md transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    refresh
                  </span>
                  <span>Retry map connection</span>
                </button>
              </div>
            )}

            {/* Keep candidate site inspection functional even without a live basemap */}
            <div className="pt-3 border-t border-light-surface-variant flex flex-col gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                Quick-select Pune candidate site
              </span>
              <div className="flex flex-wrap gap-2">
                {PUNE_SITES.map((site) => (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => onSelectSite(site.id)}
                    className={`px-3 py-1.5 rounded border font-label text-label-sm transition-colors duration-state-change ${
                      site.id === selectedSiteId
                        ? 'bg-brand-teal-soft border-brand-teal text-brand-teal-deep'
                        : 'bg-light-background border-light-outline-variant text-brand-navy hover:border-brand-teal'
                    }`}
                  >
                    {site.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Zoom, 3D/2D Pitch & Reset Controls */}
      {!showFallback && (
        <div
          className={`absolute ${
            mode === 'explore' ? 'top-4 left-4' : 'bottom-12 left-4'
          } z-[500] flex flex-col bg-light-surface/95 backdrop-blur-sm border border-light-outline-variant rounded overflow-hidden shadow-card`}
        >
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in"
            title="Zoom in"
            className="w-9 h-9 inline-flex items-center justify-center text-brand-navy hover:bg-light-surface-container-low border-b border-light-surface-variant transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out"
            title="Zoom out"
            className="w-9 h-9 inline-flex items-center justify-center text-brand-navy hover:bg-light-surface-container-low border-b border-light-surface-variant transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              remove
            </span>
          </button>
          <button
            type="button"
            onClick={handleToggle3D}
            aria-pressed={is3DEnabled}
            aria-label={is3DEnabled ? 'Switch to 2D view' : 'Switch to 3D terrain view'}
            title={is3DEnabled ? '3D view active (click for 2D)' : '2D view active (click for 3D)'}
            className={`w-9 h-9 inline-flex items-center justify-center font-mono text-[11px] font-semibold border-b border-light-surface-variant transition-colors duration-state-change ${
              is3DEnabled
                ? 'bg-brand-teal-soft text-brand-teal-deep'
                : 'text-brand-navy hover:bg-light-surface-container-low'
            }`}
          >
            {is3DEnabled ? '3D' : '2D'}
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset camera orientation"
            title="Reset view"
            className="w-9 h-9 inline-flex items-center justify-center text-brand-navy hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              explore
            </span>
          </button>
        </div>
      )}

      {/* Dynamic Scale Bar (Bottom Left on Explore mode) */}
      {mode === 'explore' && !showFallback && (
        <div className="absolute bottom-3 left-4 z-[500] flex items-center gap-2 bg-light-surface/95 border border-light-outline-variant rounded px-2.5 py-1 shadow-card pointer-events-none">
          <div className="w-14 h-1 border-b-2 border-l-2 border-r-2 border-brand-navy/70" />
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            {scaleLabel}
          </span>
        </div>
      )}

      {/* MapTiler, OpenStreetMap & MapLibre Attribution (Bottom Right) */}
      <div className="absolute bottom-3 right-4 z-[500] bg-light-surface/95 border border-light-outline-variant rounded px-2.5 py-1 shadow-card">
        <span className="font-mono text-[11px] text-light-on-surface-variant">
          <a
            href="https://maplibre.org/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-brand-navy underline-offset-2 hover:underline"
          >
            MapLibre
          </a>
          {' | '}
          <a
            href="https://www.maptiler.com/copyright/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-brand-navy underline-offset-2 hover:underline"
          >
            © MapTiler
          </a>{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="hover:text-brand-navy underline-offset-2 hover:underline"
          >
            © OpenStreetMap contributors
          </a>
          {mode === 'explore' ? ' • 3D Terrain & Illustrative Layers' : ''}
        </span>
      </div>
    </div>
  );
}
