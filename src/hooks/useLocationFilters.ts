'use client';

import {useQuery} from '@tanstack/react-query';

import {getFilterFacets} from '@/lib/mock/generator';
import {useSettings} from '@/providers/SettingsProvider';

export function useLocationFilters() {
  const {settings} = useSettings();
  const {count, region} = settings;
  return useQuery({
    queryKey: ['location-filters', count, region],
    queryFn: () => getFilterFacets(region, count),
    staleTime: Infinity,
  });
}
