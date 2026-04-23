'use client';

import {useQuery} from '@tanstack/react-query';

import {useSettings} from '@/providers/SettingsProvider';
import type {LocationFilters, LocationListResponse} from '@/lib/types';

async function fetchCount(
  count: number,
  region: string,
  filters: LocationFilters,
): Promise<number> {
  const params = new URLSearchParams({
    count: String(count),
    region,
    limit: '1',
  });
  for (const c of filters.countries) params.append('countries', c);
  for (const t of filters.types) params.append('types', t);
  const res = await fetch(`/api/locations?${params.toString()}`);
  if (!res.ok) throw new Error(`Failed to load count: ${res.status}`);
  const data: LocationListResponse = await res.json();
  return data.total;
}

export function useFilteredCount(filters: LocationFilters) {
  const {settings} = useSettings();
  const {count, region} = settings;
  return useQuery({
    queryKey: ['filtered-count', count, region, filters.countries, filters.types],
    queryFn: () => fetchCount(count, region, filters),
    staleTime: 0,
  });
}
