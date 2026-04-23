import type {Feature, FeatureCollection, Point} from 'geojson';

export type LocationTypeCode = 'hq' | 'br' | 'of' | 'wh';

export type LocationType =
  | 'Headquarters'
  | 'Branch'
  | 'Office'
  | 'Warehouse';

export interface LocationFeatureProps {
  id: number;
  t: LocationTypeCode;
}

export type LocationFeature = Feature<Point, LocationFeatureProps>;
export type LocationFeatureCollection = FeatureCollection<
  Point,
  LocationFeatureProps
>;

/** Short item shape returned by the paginated list endpoint. */
export interface LocationListItem {
  id: number;
  name: string;
  type: LocationType;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}

/** Full detail shape returned by the per-id endpoint. */
export interface LocationDetail extends LocationListItem {
  address: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  about: string;
  employeesBasedAt: number;
  employeesSupporting: number;
}

/** Paginated list response envelope. */
export interface LocationListResponse {
  total: number;
  offset: number;
  limit: number;
  results: LocationListItem[];
}

/** Active filters sent to list + geojson endpoints. */
export interface LocationFilters {
  countries: string[];
  types: LocationType[];
}

export interface FilterFacet {
  value: string;
  count: number;
}

export interface LocationFiltersResponse {
  countries: FilterFacet[];
  types: FilterFacet[];
}
