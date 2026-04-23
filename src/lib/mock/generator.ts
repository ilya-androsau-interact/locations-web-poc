import type {
  LocationDetail,
  LocationFeature,
  LocationFeatureCollection,
  LocationFilters,
  LocationFiltersResponse,
  LocationListItem,
  LocationType,
  LocationTypeCode,
} from '@/lib/types';

import type {MockLocationsRegion, RegionProfile} from './config';
import {MOCK_REGION_PROFILES} from './config';

export const GENERATED_ID_OFFSET = 1_000_000;

const TYPE_CODES: LocationTypeCode[] = ['hq', 'br', 'of', 'wh'];

const TYPE_CODE_TO_NAME: Record<LocationTypeCode, LocationType> = {
  hq: 'Headquarters',
  br: 'Branch',
  of: 'Office',
  wh: 'Warehouse',
};

const COMPANY_POOL = [
  'Acme Corp',
  'Globex',
  'Initech',
  'Soylent',
  'Umbrella',
  'Hooli',
  'Pied Piper',
  'Massive Dynamic',
  'Stark Industries',
  'Cyberdyne',
];

const STREET_POOL = [
  'High Street',
  'Market Square',
  'Mill Road',
  'Church Lane',
  'Station Road',
  'Park Avenue',
  'Oak Drive',
  'King Street',
  'Queens Road',
  'Industrial Way',
];

/* eslint-disable no-bitwise */
function mulberry32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
/* eslint-enable no-bitwise */

function gaussian(rng: () => number): number {
  const u1 = Math.max(rng(), Number.EPSILON);
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

interface GeneratedEntry {
  id: number;
  name: string;
  typeCode: LocationTypeCode;
  type: LocationType;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  addressIndex: number;
  companyIndex: number;
}

interface Cache {
  region: MockLocationsRegion;
  count: number;
  entries: GeneratedEntry[];
  geojson: LocationFeatureCollection;
}

let cache: Cache | null = null;

function buildCache(region: MockLocationsRegion, count: number): Cache {
  const profile: RegionProfile = MOCK_REGION_PROFILES[region];
  const rng = mulberry32(hashString(region) + count * 9301 + 49297);
  const totalWeight = profile.centres.reduce((sum, c) => sum + c[3], 0);
  const {latitude: latSpread, longitude: lngSpread} = profile.spread;

  const entries: GeneratedEntry[] = new Array(count);
  const features: LocationFeature[] = new Array(count);

  for (let i = 0; i < count; i += 1) {
    let pick = rng() * totalWeight;
    let centre = profile.centres[0];
    for (const c of profile.centres) {
      pick -= c[3];
      if (pick <= 0) {
        centre = c;
        break;
      }
    }

    const lat = centre[1] + gaussian(rng) * latSpread;
    const lng = centre[2] + gaussian(rng) * lngSpread;
    const typeCode = TYPE_CODES[Math.floor(rng() * TYPE_CODES.length)];
    const typeName = TYPE_CODE_TO_NAME[typeCode];
    const id = GENERATED_ID_OFFSET + i;

    const addressIndex = Math.floor(rng() * STREET_POOL.length);
    const companyIndex = Math.floor(rng() * COMPANY_POOL.length);

    const isFlagship = typeCode === 'hq' || rng() < 0.05;
    const retailName =
      typeCode === 'hq'
        ? `${centre[0]} Flagship Store`
        : typeCode === 'br'
          ? `${centre[0]}${isFlagship ? ' Flagship' : ''} Store`
          : typeCode === 'of'
            ? `${centre[0]} Office`
            : `${centre[0]} Warehouse`;

    entries[i] = {
      id,
      name: retailName,
      typeCode,
      type: typeName,
      city: centre[0],
      country: centre[4],
      latitude: lat,
      longitude: lng,
      addressIndex,
      companyIndex,
    };

    features[i] = {
      type: 'Feature',
      id,
      geometry: {
        type: 'Point',
        coordinates: [+lng.toFixed(5), +lat.toFixed(5)],
      },
      properties: {id, t: typeCode},
    };
  }

  return {
    region,
    count,
    entries,
    geojson: {type: 'FeatureCollection', features},
  };
}

function getCache(region: MockLocationsRegion, count: number): Cache {
  if (cache && cache.region === region && cache.count === count) {
    return cache;
  }
  cache = buildCache(region, count);
  return cache;
}

// ===============================================================
// Public API used by route handlers
// ===============================================================

function hasFilters(filters: LocationFilters): boolean {
  return filters.countries.length > 0 || filters.types.length > 0;
}

function matches(entry: GeneratedEntry, filters: LocationFilters): boolean {
  if (
    filters.countries.length > 0 &&
    !filters.countries.includes(entry.country)
  ) {
    return false;
  }
  if (filters.types.length > 0 && !filters.types.includes(entry.type)) {
    return false;
  }
  return true;
}

function matchesSearch(entry: GeneratedEntry, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return (
    entry.name.toLowerCase().includes(q) ||
    entry.city.toLowerCase().includes(q) ||
    entry.country.toLowerCase().includes(q) ||
    entry.type.toLowerCase().includes(q)
  );
}

export function getGeoJSON(
  region: MockLocationsRegion,
  count: number,
  filters: LocationFilters,
  search: string,
): LocationFeatureCollection {
  const cached = getCache(region, count);
  const q = search.trim();
  if (!hasFilters(filters) && q.length === 0) return cached.geojson;

  const features: LocationFeature[] = [];
  for (let i = 0; i < cached.entries.length; i += 1) {
    const e = cached.entries[i];
    if (matches(e, filters) && matchesSearch(e, q)) {
      features.push(cached.geojson.features[i]);
    }
  }
  return {type: 'FeatureCollection', features};
}

export function getFilterFacets(
  region: MockLocationsRegion,
  count: number,
): LocationFiltersResponse {
  const {entries} = getCache(region, count);
  const countryCounts = new Map<string, number>();
  const typeCounts = new Map<LocationType, number>();
  for (const e of entries) {
    countryCounts.set(e.country, (countryCounts.get(e.country) ?? 0) + 1);
    typeCounts.set(e.type, (typeCounts.get(e.type) ?? 0) + 1);
  }
  return {
    countries: [...countryCounts.entries()]
      .map(([value, c]) => ({value, count: c}))
      .sort((a, b) => b.count - a.count),
    types: [...typeCounts.entries()]
      .map(([value, c]) => ({value, count: c}))
      .sort((a, b) => b.count - a.count),
  };
}

function entryToListItem(entry: GeneratedEntry): LocationListItem {
  return {
    id: entry.id,
    name: entry.name,
    type: entry.type,
    city: entry.city,
    country: entry.country,
    latitude: entry.latitude,
    longitude: entry.longitude,
  };
}

function entryToDetail(entry: GeneratedEntry): LocationDetail {
  const streetNumber = ((entry.id * 31) % 400) + 1;
  const street = STREET_POOL[entry.addressIndex];
  const company = COMPANY_POOL[entry.companyIndex];
  return {
    ...entryToListItem(entry),
    address: `${streetNumber} ${street}, ${entry.city}`,
    email: `${entry.city
      .toLowerCase()
      .replace(/\s+/g, '')}.${entry.typeCode}@${company
      .toLowerCase()
      .replace(/\s+/g, '')}.example`,
    phone: `+44 20 ${String(7000 + (entry.id % 2999)).padStart(4, '0')} ${String(
      (entry.id * 17) % 10000,
    ).padStart(4, '0')}`,
    website: `https://${company.toLowerCase().replace(/\s+/g, '')}.example`,
    about: `${entry.name} is a ${entry.type.toLowerCase()} of ${company} located in ${entry.city}, ${entry.country}. Generated for POC stress-testing.`,
    employeesBasedAt: 5 + (entry.id % 120),
    employeesSupporting: 1 + (entry.id % 40),
  };
}

export interface ListQueryParams {
  region: MockLocationsRegion;
  count: number;
  offset: number;
  limit: number;
  search: string;
  filters: LocationFilters;
}

export function getList(params: ListQueryParams): {
  total: number;
  results: LocationListItem[];
} {
  const {region, count, offset, limit, search, filters} = params;
  const {entries} = getCache(region, count);

  const q = search.trim();
  const hasSearch = q.length > 0;
  const hasAnyFilter = hasFilters(filters);

  const filtered =
    !hasSearch && !hasAnyFilter
      ? entries
      : entries.filter(e => matches(e, filters) && matchesSearch(e, q));

  const slice = filtered
    .slice(offset, offset + limit)
    .map(entryToListItem);

  return {total: filtered.length, results: slice};
}

export function getDetail(
  region: MockLocationsRegion,
  count: number,
  id: number,
): LocationDetail | null {
  const {entries} = getCache(region, count);
  const index = id - GENERATED_ID_OFFSET;
  if (index < 0 || index >= entries.length) return null;
  return entryToDetail(entries[index]);
}
