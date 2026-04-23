import type {MockLocationsRegion} from './mock/config';

export type MapDisplayMode = 'filtered' | 'all';

export type InitialViewMode = 'auto' | 'manual' | 'user';

export interface ManualView {
  latitude: number;
  longitude: number;
  zoom: number;
}

export interface Settings {
  count: number;
  region: MockLocationsRegion;
  mapDisplayMode: MapDisplayMode;
  initialView: {
    mode: InitialViewMode;
    manual?: ManualView;
  };
}

export const COUNT_PRESETS = [1_000, 10_000, 25_000, 50_000, 100_000];

export const REGION_OPTIONS: Array<{
  value: MockLocationsRegion;
  label: string;
}> = [
  {value: 'uk', label: 'United Kingdom'},
  {value: 'us', label: 'United States'},
  {value: 'europe', label: 'Europe'},
  {value: 'world', label: 'World'},
];

export const MAP_DISPLAY_OPTIONS: Array<{
  value: MapDisplayMode;
  label: string;
  description: string;
}> = [
  {
    value: 'filtered',
    label: 'Show filtered & searched',
    description: 'Map reflects the current search term and filters.',
  },
  {
    value: 'all',
    label: 'Always show all',
    description:
      'Map always shows the entire dataset; list still respects filters/search.',
  },
];

export const INITIAL_VIEW_OPTIONS: Array<{
  value: InitialViewMode;
  label: string;
  description: string;
}> = [
  {
    value: 'auto',
    label: 'Auto',
    description:
      'Use the default view for the selected distribution region.',
  },
  {
    value: 'manual',
    label: 'Manual',
    description: 'Pick a specific centre and zoom.',
  },
  {
    value: 'user',
    label: 'User location',
    description: 'Centre on the browser’s geolocation (permission required).',
  },
];

export const DEFAULT_SETTINGS: Settings = {
  count: 10_000,
  region: 'uk',
  mapDisplayMode: 'filtered',
  initialView: {mode: 'auto'},
};
