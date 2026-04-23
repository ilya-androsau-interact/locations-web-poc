'use client';

import 'maplibre-gl/dist/maplibre-gl.css';

import type {FilterSpecification, GeolocateControl as MaplibreGeolocateControl} from 'maplibre-gl';
import type {MapLayerMouseEvent, MapRef, ViewState} from 'react-map-gl/maplibre';
import Map, {GeolocateControl, Layer, Source} from 'react-map-gl/maplibre';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';

import type {LocationFeatureCollection} from '@/lib/types';

export interface MapInitialView {
  latitude: number;
  longitude: number;
  zoom: number;
}

export interface LocationsMapProps {
  data: LocationFeatureCollection | undefined;
  queryIdentity: string;
  hasActiveFilterOrSearch: boolean;
  isDataFetching: boolean;
  focusedId: number | null;
  focusedCoordinate: {latitude: number; longitude: number} | null;
  resetViewToken?: number;
  initialView: MapInitialView;
  /** When true, the built-in geolocate control is triggered as soon as the map loads. */
  autoTriggerGeolocate?: boolean;
  onSelectLocation: (id: number) => void;
  onFocusComplete?: () => void;
  onViewChange?: (view: MapInitialView) => void;
  onUserLocation?: (view: MapInitialView) => void;
  onUserLocationError?: (message: string) => void;
}

const CLUSTERS_LAYER_ID = 'clusters';
const CLUSTER_COUNT_LAYER_ID = 'cluster-count';
const UNCLUSTERED_LAYER_ID = 'unclustered-point';
const SOURCE_ID = 'locations';

const CLUSTER_PAINT = {
  'circle-color': [
    'step',
    ['get', 'point_count'],
    '#60A5FA', // blue-400
    50,
    '#3B82F6', // blue-500
    250,
    '#2563EB', // blue-600
    1000,
    '#1E40AF', // blue-800
  ],
  'circle-stroke-color': '#FFFFFF',
  'circle-stroke-width': 2,
  'circle-radius': [
    'step',
    ['get', 'point_count'],
    18,
    50,
    22,
    250,
    28,
    1000,
    34,
  ],
} as const;

const CLUSTER_COUNT_LAYOUT = {
  'text-field': ['get', 'point_count_abbreviated'],
  'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
  'text-size': 12,
} as const;

const CLUSTER_COUNT_PAINT = {
  'text-color': '#FFFFFF',
} as const;

const UNCLUSTERED_PAINT = {
  'circle-color': '#2E7DD1', // accent blue
  'circle-stroke-color': '#FFFFFF',
  'circle-stroke-width': 2,
  'circle-radius': 7,
} as const;

const SELECTED_PAINT = {
  'circle-color': '#1E5A9E', // accent-dark
  'circle-stroke-color': '#FFFFFF',
  'circle-stroke-width': 3,
  'circle-radius': 11,
} as const;

const INTERACTIVE_LAYERS = [CLUSTERS_LAYER_ID, UNCLUSTERED_LAYER_ID];

export default function LocationsMap({
  data,
  queryIdentity,
  hasActiveFilterOrSearch,
  isDataFetching,
  focusedId,
  focusedCoordinate,
  resetViewToken,
  initialView,
  autoTriggerGeolocate,
  onSelectLocation,
  onFocusComplete,
  onViewChange,
  onUserLocation,
  onUserLocationError,
}: LocationsMapProps) {
  const mapRef = useRef<MapRef | null>(null);
  const geolocateRef = useRef<MaplibreGeolocateControl | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // First-mount view state. Subsequent changes to `initialView` are
  // applied imperatively via flyTo below so the user's current pan/zoom
  // isn't clobbered on every parent render.
  const [viewState, setViewState] = useState<Partial<ViewState>>({
    longitude: initialView.longitude,
    latitude: initialView.latitude,
    zoom: initialView.zoom,
  });

  const selectedFilter = useMemo<FilterSpecification>(
    () => [
      'all',
      ['!', ['has', 'point_count']],
      ['==', ['get', 'id'], focusedId ?? -1],
    ],
    [focusedId],
  );

  useEffect(() => {
    if (!focusedCoordinate || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [focusedCoordinate.longitude, focusedCoordinate.latitude],
      zoom: Math.max(mapRef.current.getZoom(), 13),
      speed: 1.4,
    });
    onFocusComplete?.();
  }, [focusedCoordinate, onFocusComplete]);

  // Reset back to the current configured initial view whenever the
  // parent bumps the token (e.g. when the detail panel closes, or the
  // user picks a different initial view in Settings).
  useEffect(() => {
    if (!resetViewToken || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [initialView.longitude, initialView.latitude],
      zoom: initialView.zoom,
      speed: 1.4,
    });
    // initialView is read imperatively; dep only on the token.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetViewToken]);

  // When the parent asks for auto-geolocate (user-location initial-view
  // mode) trigger the built-in control as soon as the map is ready.
  // We use the control so MapLibre handles the permission flow, the
  // blue accuracy dot, and re-centring — much more reliable than a
  // hand-rolled navigator.geolocation call that races with the map's
  // own lifecycle.
  useEffect(() => {
    if (!mapLoaded || !autoTriggerGeolocate) return;
    const id = window.setTimeout(() => {
      geolocateRef.current?.trigger();
    }, 50);
    return () => window.clearTimeout(id);
  }, [mapLoaded, autoTriggerGeolocate]);

  // Auto-reposition the map whenever the filters/search "identity"
  // changes, once the refetch has settled. Two modes:
  //   * When filters or search are active, fit to the bounds of the
  //     currently visible features so the user sees the matching set.
  //   * When everything is cleared, fly back to the initial view the
  //     user configured in Settings (auto / manual / user location) —
  //     fitting the bounds of the full dataset would ignore that
  //     preference.
  const lastFitIdentityRef = useRef<string | null>(null);
  useEffect(() => {
    if (isDataFetching || !mapRef.current) return;
    if (!data || data.features.length === 0) return;
    if (lastFitIdentityRef.current === queryIdentity) return;

    const isFirstSettle = lastFitIdentityRef.current === null;
    lastFitIdentityRef.current = queryIdentity;
    // On first settle we keep the initial view — only reposition on
    // subsequent filter/search changes.
    if (isFirstSettle) return;

    if (!hasActiveFilterOrSearch) {
      mapRef.current.flyTo({
        center: [initialView.longitude, initialView.latitude],
        zoom: initialView.zoom,
        speed: 1.4,
      });
      return;
    }

    let minLng = Infinity;
    let maxLng = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (const f of data.features) {
      const [lng, lat] = f.geometry.coordinates;
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }

    mapRef.current.fitBounds(
      [
        [minLng, minLat],
        [maxLng, maxLat],
      ],
      {padding: 60, maxZoom: 14, duration: 800},
    );
  }, [queryIdentity, data, isDataFetching, hasActiveFilterOrSearch, initialView]);

  const handleClick = useCallback(
    (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature) return;

      // Cluster: zoom in to expand
      if (feature.properties?.cluster) {
        const clusterId = feature.properties.cluster_id as number;
        const src = mapRef.current?.getSource(SOURCE_ID) as
          | (maplibregl.GeoJSONSource & {
              getClusterExpansionZoom: (
                id: number,
              ) => Promise<number>;
            })
          | undefined;
        if (!src) return;
        void src.getClusterExpansionZoom(clusterId).then(zoom => {
          const geom = feature.geometry;
          if (geom.type !== 'Point') return;
          mapRef.current?.easeTo({
            center: [geom.coordinates[0], geom.coordinates[1]],
            zoom,
            duration: 500,
          });
        });
        return;
      }

      // Individual point: select it
      const id = feature.properties?.id as number | undefined;
      if (typeof id === 'number') {
        onSelectLocation(id);
      }
    },
    [onSelectLocation],
  );

  return (
    <Map
      ref={mapRef}
      {...viewState}
      onLoad={() => setMapLoaded(true)}
      onMove={e => {
        setViewState(e.viewState);
        onViewChange?.({
          latitude: e.viewState.latitude,
          longitude: e.viewState.longitude,
          zoom: e.viewState.zoom,
        });
      }}
      style={{width: '100%', height: '100%'}}
      mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
      interactiveLayerIds={INTERACTIVE_LAYERS}
      onClick={handleClick}
      cursor="auto">
      <GeolocateControl
        ref={geolocateRef}
        position="top-right"
        positionOptions={{enableHighAccuracy: true, timeout: 15_000}}
        showUserLocation
        showAccuracyCircle
        trackUserLocation
        onGeolocate={e =>
          onUserLocation?.({
            latitude: e.coords.latitude,
            longitude: e.coords.longitude,
            zoom: Math.max(mapRef.current?.getZoom() ?? 0, 11),
          })
        }
        onError={e => onUserLocationError?.(e.message)}
      />
      {data && (
        <Source
          id={SOURCE_ID}
          type="geojson"
          data={data}
          cluster
          clusterMaxZoom={14}
          clusterRadius={50}>
          <Layer
            id={CLUSTERS_LAYER_ID}
            type="circle"
            filter={['has', 'point_count']}
            paint={CLUSTER_PAINT as unknown as Record<string, unknown>}
          />
          <Layer
            id={CLUSTER_COUNT_LAYER_ID}
            type="symbol"
            filter={['has', 'point_count']}
            layout={CLUSTER_COUNT_LAYOUT as unknown as Record<string, unknown>}
            paint={CLUSTER_COUNT_PAINT as unknown as Record<string, unknown>}
          />
          <Layer
            id={UNCLUSTERED_LAYER_ID}
            type="circle"
            filter={['!', ['has', 'point_count']]}
            paint={UNCLUSTERED_PAINT as unknown as Record<string, unknown>}
          />
          <Layer
            id="selected-point"
            type="circle"
            filter={selectedFilter}
            paint={SELECTED_PAINT as unknown as Record<string, unknown>}
          />
        </Source>
      )}
    </Map>
  );
}
