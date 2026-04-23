import {NextResponse} from 'next/server';

import {
  MOCK_LOCATIONS_COUNT,
  MOCK_LOCATIONS_REGION,
  type MockLocationsRegion,
} from '@/lib/mock/config';
import {getFilterFacets} from '@/lib/mock/generator';

export const dynamic = 'force-dynamic';

const MAX_COUNT = 500_000;
const ALLOWED_REGIONS: MockLocationsRegion[] = ['uk', 'us', 'europe', 'world'];

function parseIntClamped(value: string | null, fallback: number, max: number) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(Math.floor(n), max);
}

function parseRegion(value: string | null): MockLocationsRegion {
  if (!value) return MOCK_LOCATIONS_REGION;
  return (ALLOWED_REGIONS as string[]).includes(value)
    ? (value as MockLocationsRegion)
    : MOCK_LOCATIONS_REGION;
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const count = parseIntClamped(
    url.searchParams.get('count'),
    MOCK_LOCATIONS_COUNT,
    MAX_COUNT,
  );
  const region = parseRegion(url.searchParams.get('region'));

  const facets = getFilterFacets(region, count);
  return NextResponse.json(facets, {
    headers: {'cache-control': 'public, max-age=60'},
  });
}
