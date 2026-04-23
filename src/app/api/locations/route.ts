import {NextResponse} from 'next/server';

import {
  MOCK_LOCATIONS_COUNT,
  MOCK_LOCATIONS_REGION,
  type MockLocationsRegion,
} from '@/lib/mock/config';
import {getList} from '@/lib/mock/generator';
import type {LocationListResponse, LocationType} from '@/lib/types';

export const dynamic = 'force-dynamic';

const DEFAULT_LIMIT = 30;
const MAX_LIMIT = 200;
const MAX_COUNT = 500_000;

const ALLOWED_TYPES: LocationType[] = [
  'Headquarters',
  'Branch',
  'Office',
  'Warehouse',
];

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
  const offset = parseIntClamped(url.searchParams.get('offset'), 0, 10_000_000);
  const limit = parseIntClamped(
    url.searchParams.get('limit'),
    DEFAULT_LIMIT,
    MAX_LIMIT,
  );
  const count = parseIntClamped(
    url.searchParams.get('count'),
    MOCK_LOCATIONS_COUNT,
    MAX_COUNT,
  );
  const region = parseRegion(url.searchParams.get('region'));
  const search = url.searchParams.get('search') ?? '';
  const countries = url.searchParams.getAll('countries');
  const rawTypes = url.searchParams.getAll('types');
  const types = rawTypes.filter((t): t is LocationType =>
    (ALLOWED_TYPES as string[]).includes(t),
  );

  const {total, results} = getList({
    region,
    count,
    offset,
    limit,
    search,
    filters: {countries, types},
  });

  const body: LocationListResponse = {total, offset, limit, results};
  return NextResponse.json(body);
}
