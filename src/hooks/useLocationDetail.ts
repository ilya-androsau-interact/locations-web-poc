'use client';

import {useQuery} from '@tanstack/react-query';

import {useSettings} from '@/providers/SettingsProvider';
import type {LocationDetail} from '@/lib/types';

async function fetchDetail(
  id: number,
  count: number,
  region: string,
): Promise<LocationDetail> {
  const params = new URLSearchParams({count: String(count), region});
  const res = await fetch(`/api/locations/${id}?${params.toString()}`);
  if (!res.ok) throw new Error(`Failed to load detail: ${res.status}`);
  return res.json();
}

export function useLocationDetail(id: number | null) {
  const {settings} = useSettings();
  const {count, region} = settings;
  return useQuery({
    queryKey: ['location-detail', count, region, id],
    queryFn: () => fetchDetail(id as number, count, region),
    enabled: id !== null,
    staleTime: 5 * 60_000,
  });
}
