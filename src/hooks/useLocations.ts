'use client';

import {useInfiniteQuery} from '@tanstack/react-query';

import {getList} from '@/lib/mock/generator';
import {useSettings} from '@/providers/SettingsProvider';
import type {LocationFilters, LocationListResponse} from '@/lib/types';

const PAGE_LIMIT = 30;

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
    queryFn: ({pageParam}): LocationListResponse => {
      const {total, results} = getList({
        region,
        count,
        offset: pageParam,
        limit: PAGE_LIMIT,
        search,
        filters,
      });
      return {total, offset: pageParam, limit: PAGE_LIMIT, results};
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((acc, p) => acc + p.results.length, 0);
      return loaded >= lastPage.total ? undefined : loaded;
    },
    staleTime: 30_000,
  });
}
