'use client';

import {useQuery} from '@tanstack/react-query';

import {getGeoJSON} from '@/lib/mock/generator';
import {useSettings} from '@/providers/SettingsProvider';
import type {LocationFilters} from '@/lib/types';

/**
 * The map-facing GeoJSON hook. When the map display mode is `'all'`,
 * filters and search are deliberately not applied — the map shows the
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
      getGeoJSON(region, count, effectiveFilters, effectiveSearch),
    staleTime: Infinity,
  });
}
