import { useEffect, useMemo, useState } from 'react';
import {
  Circle,
  CircleMarker,
  MapContainer,
  Marker,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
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
}

interface PuneMapContainerProps {
  mode: 'explore' | 'detail';
  selectedSiteId?: string;
  onSelectSite: (siteId: string) => void;
  layers?: MapLayerVisibility;
  className?: string;
  heightClass?: string;
}

function createSiteMarkerIcon(site: PuneSite, isSelected: boolean, isDetailMode: boolean) {
  const labelText = isDetailMode && !isSelected ? site.shortName : site.name;

  if (isDetailMode && !isSelected) {
    return L.divIcon({
      className: 'ecoguard-site-marker',
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;transform:translate(-50%,-100%);cursor:pointer;">
          <span style="white-space:nowrap;padding:2px 8px;border-radius:8px;background:#FFFFFF;border:1px solid #C1C8C2;color:#414844;font-family:Inter,sans-serif;font-size:12px;font-weight:500;line-height:14px;">
            ${labelText}
          </span>
          <span style="width:12px;height:12px;border-radius:9999px;background:#526259;border:2px solid #FFFFFF;box-shadow:0 1px 2px rgba(26,28,26,0.12);"></span>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
  }

  const borderColor = isSelected ? '#1B4332' : '#C1C8C2';
  const textColor = isSelected ? '#1B4332' : '#1A1C1A';
  const dotSize = isSelected ? 20 : 16;

  return L.divIcon({
    className: 'ecoguard-site-marker',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;gap:5px;transform:translate(-50%,-100%);cursor:pointer;">
        <span style="white-space:nowrap;padding:4px 10px;border-radius:8px;background:#FFFFFF;border:1px solid ${borderColor};color:${textColor};font-family:Inter,sans-serif;font-size:12px;font-weight:500;line-height:14px;box-shadow:0 2px 6px rgba(26,28,26,0.08);">
          ${labelText}
        </span>
        <span style="width:${dotSize}px;height:${dotSize}px;border-radius:9999px;background:#1B4332;border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(26,28,26,0.18);"></span>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function MapViewportController({
  center,
  zoom,
  onMapReady,
}: {
  center: [number, number];
  zoom: number;
  onMapReady: (map: L.Map) => void;
}) {
  const map = useMap();

  useEffect(() => {
    onMapReady(map);
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 50);
    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [map, onMapReady]);

  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [map, center, zoom]);

  return null;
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
  },
  className = '',
  heightClass = 'min-h-[680px] h-[680px]',
}: PuneMapContainerProps) {
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(
    mode === 'detail' ? 12 : PUNE_DEFAULT_ZOOM
  );

  const selectedSite = useMemo(
    () => PUNE_SITES.find((s) => s.id === selectedSiteId),
    [selectedSiteId]
  );

  const mapCenter: [number, number] = useMemo(() => {
    if (mode === 'detail' && selectedSite) {
      return selectedSite.coordinates;
    }
    return PUNE_CENTER;
  }, [mode, selectedSite]);

  const targetZoom = mode === 'detail' ? 12 : PUNE_DEFAULT_ZOOM;

  useEffect(() => {
    if (!mapInstance) return;
    const handleZoom = () => setZoomLevel(mapInstance.getZoom());
    mapInstance.on('zoomend', handleZoom);
    return () => {
      mapInstance.off('zoomend', handleZoom);
    };
  }, [mapInstance]);

  const scaleLabel = useMemo(() => {
    if (zoomLevel >= 14) return '1 km';
    if (zoomLevel >= 13) return '2 km';
    if (zoomLevel >= 11) return '5 km';
    return '10 km';
  }, [zoomLevel]);

  const handleZoomIn = () => mapInstance?.zoomIn();
  const handleZoomOut = () => mapInstance?.zoomOut();

  return (
    <div className={`relative w-full isolate ${heightClass} ${className}`}>
      <MapContainer
        center={mapCenter}
        zoom={targetZoom}
        minZoom={10}
        maxZoom={16}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom={true}
        className="ecoguard-leaflet-map absolute inset-0 w-full h-full z-0"
      >
        <MapViewportController
          center={mapCenter}
          zoom={targetZoom}
          onMapReady={setMapInstance}
        />

        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {/* Selected site 2 km buffer ring in detail mode */}
        {mode === 'detail' && selectedSite && (
          <Circle
            center={selectedSite.coordinates}
            radius={2000}
            pathOptions={{
              color: '#1B4332',
              weight: 1.5,
              dashArray: '4 4',
              fillColor: '#1B4332',
              fillOpacity: 0.1,
            }}
          />
        )}

        {/* Demonstrative Map Layers (stage-1 placeholders; full GIS layers in next stage) */}
        {mode === 'explore' && layers.parks &&
          DEMO_MAP_LAYERS.parksAndGreenSpaces.map((park) => (
            <Circle
              key={park.id}
              center={park.coords}
              radius={park.radiusM}
              pathOptions={{
                color: '#1B6B46',
                weight: 1.5,
                fillColor: '#B8DEC7',
                fillOpacity: 0.55,
              }}
            >
              <Tooltip direction="top">{park.label}</Tooltip>
            </Circle>
          ))}

        {mode === 'explore' && layers.population &&
          DEMO_MAP_LAYERS.populationClusters.map((cluster) => (
            <Circle
              key={cluster.id}
              center={cluster.coords}
              radius={cluster.radiusM}
              pathOptions={{
                color: '#526259',
                weight: 1,
                fillColor: '#526259',
                fillOpacity: 0.18,
              }}
            >
              <Tooltip direction="top">{cluster.label}</Tooltip>
            </Circle>
          ))}

        {mode === 'explore' && layers.climate &&
          DEMO_MAP_LAYERS.climateHeatZones.map((zone) => (
            <Circle
              key={zone.id}
              center={zone.coords}
              radius={zone.radiusM}
              pathOptions={{
                color: '#8A5300',
                weight: 1,
                dashArray: '4 4',
                fillColor: '#D97706',
                fillOpacity: 0.14,
              }}
            >
              <Tooltip direction="top">{zone.label}</Tooltip>
            </Circle>
          ))}

        {mode === 'explore' && layers.groundwater &&
          DEMO_MAP_LAYERS.groundwaterStations.map((station) => (
            <CircleMarker
              key={station.id}
              center={station.coords}
              radius={6}
              pathOptions={{
                color: '#1B6B46',
                weight: 2.5,
                fillColor: '#FFFFFF',
                fillOpacity: 1,
              }}
            >
              <Tooltip direction="top">
                {station.label} • {station.depth}
              </Tooltip>
            </CircleMarker>
          ))}

        {/* Interactive Pune Candidate Site Markers */}
        {PUNE_SITES.map((site) => {
          const isSelected = site.id === selectedSiteId;
          return (
            <Marker
              key={site.id}
              position={site.coordinates}
              icon={createSiteMarkerIcon(site, isSelected, mode === 'detail')}
              eventHandlers={{
                click: () => onSelectSite(site.id),
              }}
            />
          );
        })}
      </MapContainer>

      {/* Stitch-styled Zoom Controls (Explore mode top-left) */}
      {mode === 'explore' && (
        <div className="absolute top-4 left-4 z-[500] flex flex-col bg-light-surface border border-light-outline-variant rounded overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in"
            className="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low border-b border-light-surface-variant transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out"
            className="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              remove
            </span>
          </button>
        </div>
      )}

      {/* Scale Bar (Bottom Left on Explore mode) */}
      {mode === 'explore' && (
        <div className="absolute bottom-3 left-4 z-[500] flex items-center gap-2 bg-light-surface border border-light-outline-variant rounded px-2.5 py-1 pointer-events-none">
          <div className="w-12 h-1 border-b-2 border-l-2 border-r-2 border-light-on-surface-variant" />
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            {scaleLabel}
          </span>
        </div>
      )}

      {/* Leaflet & OpenStreetMap Attribution (Bottom Right) */}
      <div className="absolute bottom-3 right-4 z-[500] bg-light-surface border border-light-outline-variant rounded px-2.5 py-1">
        <span className="font-label text-label-sm text-light-on-surface-variant">
          {mode === 'explore'
            ? 'Leaflet | © OpenStreetMap contributors • Illustrative Pune GIS Layer'
            : 'Leaflet | © OpenStreetMap contributors'}
        </span>
      </div>
    </div>
  );
}
