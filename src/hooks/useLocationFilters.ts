'use client';

import {useQuery} from '@tanstack/react-query';

import {useSettings} from '@/providers/SettingsProvider';
import type {LocationFiltersResponse} from '@/lib/types';

async function fetchFilters(
  count: number,
  region: string,
): Promise<LocationFiltersResponse> {
  const params = new URLSearchParams({count: String(count), region});
  const res = await fetch(`/api/locations/filters?${params.toString()}`);
  if (!res.ok) throw new Error(`Failed to load filters: ${res.status}`);
  return res.json();
}

export function useLocationFilters() {
  const {settings} = useSettings();
  const {count, region} = settings;
  return useQuery({
    queryKey: ['location-filters', count, region],
    queryFn: () => fetchFilters(count, region),
    staleTime: Infinity,
  });
}
