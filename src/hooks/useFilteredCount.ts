'use client';

import {useQuery} from '@tanstack/react-query';

import {getList} from '@/lib/mock/generator';
import {useSettings} from '@/providers/SettingsProvider';
import type {LocationFilters} from '@/lib/types';

export function useFilteredCount(filters: LocationFilters) {
  const {settings} = useSettings();
  const {count, region} = settings;
  return useQuery({
    queryKey: ['filtered-count', count, region, filters.countries, filters.types],
    queryFn: () =>
      getList({
        region,
        count,
        offset: 0,
        limit: 1,
        search: '',
        filters,
      }).total,
    staleTime: 0,
  });
}
