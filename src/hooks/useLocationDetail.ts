'use client';

import {useQuery} from '@tanstack/react-query';

import {getDetail} from '@/lib/mock/generator';
import {useSettings} from '@/providers/SettingsProvider';

export function useLocationDetail(id: number | null) {
  const {settings} = useSettings();
  const {count, region} = settings;
  return useQuery({
    queryKey: ['location-detail', count, region, id],
    queryFn: () => {
      const detail = getDetail(region, count, id as number);
      if (!detail) throw new Error(`Location ${id} not found`);
      return detail;
    },
    enabled: id !== null,
    staleTime: 5 * 60_000,
  });
}
