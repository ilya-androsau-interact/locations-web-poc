import {NextResponse} from 'next/server';

import {
  MOCK_LOCATIONS_COUNT,
  MOCK_LOCATIONS_REGION,
  type MockLocationsRegion,
} from '@/lib/mock/config';
import {getDetail} from '@/lib/mock/generator';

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

export async function GET(
  request: Request,
  context: {params: Promise<{id: string}>},
): Promise<Response> {
  const {id} = await context.params;
  const parsed = Number(id);
  if (!Number.isFinite(parsed)) {
    return NextResponse.json({error: 'Invalid id'}, {status: 400});
  }

  const url = new URL(request.url);
  const count = parseIntClamped(
    url.searchParams.get('count'),
    MOCK_LOCATIONS_COUNT,
    MAX_COUNT,
  );
  const region = parseRegion(url.searchParams.get('region'));

  const detail = getDetail(region, count, parsed);
  if (!detail) {
    return NextResponse.json({error: 'Not found'}, {status: 404});
  }

  return NextResponse.json(detail);
}
