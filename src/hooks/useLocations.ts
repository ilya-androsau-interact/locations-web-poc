'use client';

import {useInfiniteQuery} from '@tanstack/react-query';

import {useSettings} from '@/providers/SettingsProvider';
import type {LocationFilters, LocationListResponse} from '@/lib/types';

const PAGE_LIMIT = 30;

async function fetchPage(
  count: number,
  region: string,
  search: string,
  filters: LocationFilters,
  offset: number,
): Promise<LocationListResponse> {
  const params = new URLSearchParams({
    count: String(count),
    region,
    limit: String(PAGE_LIMIT),
    offset: String(offset),
  });
  if (search) params.set('search', search);
  for (const c of filters.countries) params.append('countries', c);
  for (const t of filters.types) params.append('types', t);
  const res = await fetch(`/api/locations?${params.toString()}`);
  if (!res.ok) throw new Error(`Failed to load list: ${res.status}`);
  return res.json();
}

export function useLocations(search: string, filters: LocationFilters) {
  const {settings} = useSettings();
  const {count, region} = settings;
  return useInfiniteQuery({
    queryKey: [
      'locations',
      count,
      region,
      search,
      filters.countries,
      filters.types,
    ],
    queryFn: ({pageParam}) =>
      fetchPage(count, region, search, filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((acc, p) => acc + p.results.length, 0);
      return loaded >= lastPage.total ? undefined : loaded;
    },
    staleTime: 30_000,
  });
}
