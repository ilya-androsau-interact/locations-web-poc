'use client';

import {useQuery} from '@tanstack/react-query';

import {useSettings} from '@/providers/SettingsProvider';
import type {LocationFeatureCollection, LocationFilters} from '@/lib/types';

function buildQuery(
  count: number,
  region: string,
  filters: LocationFilters,
  search: string,
): string {
  const params = new URLSearchParams({count: String(count), region});
  for (const c of filters.countries) params.append('countries', c);
  for (const t of filters.types) params.append('types', t);
  if (search) params.set('search', search);
  return `?${params.toString()}`;
}

async function fetchGeoJSON(
  count: number,
  region: string,
  filters: LocationFilters,
  search: string,
): Promise<LocationFeatureCollection> {
  const res = await fetch(
    `/api/locations/geojson${buildQuery(count, region, filters, search)}`,
  );
  if (!res.ok) throw new Error(`Failed to load GeoJSON: ${res.status}`);
  return res.json();
}

/**
 * The map-facing GeoJSON hook. When the map display mode is `'all'`,
 * filters and search are deliberately not forwarded — the map shows the
 * whole dataset regardless of what the list is filtered to.
 */
export function useLocationsGeoJSON(
  filters: LocationFilters,
  search: string,
) {
  const {settings} = useSettings();
  const {count, region, mapDisplayMode} = settings;

  const effectiveFilters: LocationFilters =
    mapDisplayMode === 'all' ? {countries: [], types: []} : filters;
  const effectiveSearch = mapDisplayMode === 'all' ? '' : search;

  return useQuery({
    queryKey: [
      'locations-geojson',
      count,
      region,
      mapDisplayMode,
      effectiveFilters.countries,
      effectiveFilters.types,
      effectiveSearch,
    ],
    queryFn: () =>
      fetchGeoJSON(count, region, effectiveFilters, effectiveSearch),
    staleTime: Infinity,
  });
}
