import type {LngLatLike} from 'maplibre-gl';

// ===============================================================
// POC knobs — tweak these two lines to change the test scenario.
// ===============================================================

/**
 * Total number of mock locations to generate.
 * Flip between 1_000, 10_000, 50_000, 100_000 to stress-test cluster rendering.
 */
export const MOCK_LOCATIONS_COUNT = 10_000;

/**
 * Geographic profile used when generating mock data.
 * Each profile defines a set of weighted city centres and an
 * initial map view. See MOCK_REGION_PROFILES below.
 */
export const MOCK_LOCATIONS_REGION: MockLocationsRegion = 'uk';

// ===============================================================
// Profile definitions
// ===============================================================

export type MockLocationsRegion = 'uk' | 'us' | 'europe' | 'world';

// [name, latitude, longitude, weight, country]
export type CityCentre = readonly [string, number, number, number, string];

export interface RegionProfile {
  centres: readonly CityCentre[];
  /**
   * Jitter standard deviation in degrees. Controls how tight the
   * synthetic offices cluster around each city centre.
   */
  spread: {latitude: number; longitude: number};
  /** Initial map view. */
  initialView: {
    center: LngLatLike;
    zoom: number;
  };
}

const UK_CENTRES: readonly CityCentre[] = [
  ['London', 51.5074, -0.1278, 30, 'United Kingdom'],
  ['Manchester', 53.4808, -2.2426, 15, 'United Kingdom'],
  ['Birmingham', 52.4862, -1.8904, 12, 'United Kingdom'],
  ['Edinburgh', 55.9533, -3.1883, 8, 'United Kingdom'],
  ['Glasgow', 55.8642, -4.2518, 8, 'United Kingdom'],
  ['Leeds', 53.8008, -1.5491, 6, 'United Kingdom'],
  ['Liverpool', 53.4084, -2.9916, 6, 'United Kingdom'],
  ['Bristol', 51.4545, -2.5879, 5, 'United Kingdom'],
  ['Newcastle', 54.9783, -1.6178, 4, 'United Kingdom'],
  ['Cardiff', 51.4816, -3.1791, 3, 'United Kingdom'],
  ['Belfast', 54.5973, -5.9301, 3, 'United Kingdom'],
];

const US_CENTRES: readonly CityCentre[] = [
  ['New York', 40.7128, -74.006, 30, 'United States'],
  ['Los Angeles', 34.0522, -118.2437, 25, 'United States'],
  ['Chicago', 41.8781, -87.6298, 18, 'United States'],
  ['Houston', 29.7604, -95.3698, 15, 'United States'],
  ['Phoenix', 33.4484, -112.074, 12, 'United States'],
  ['Philadelphia', 39.9526, -75.1652, 12, 'United States'],
  ['San Antonio', 29.4241, -98.4936, 10, 'United States'],
  ['San Diego', 32.7157, -117.1611, 10, 'United States'],
  ['Dallas', 32.7767, -96.797, 12, 'United States'],
  ['San Jose', 37.3382, -121.8863, 8, 'United States'],
  ['Austin', 30.2672, -97.7431, 8, 'United States'],
  ['Jacksonville', 30.3322, -81.6557, 7, 'United States'],
  ['San Francisco', 37.7749, -122.4194, 10, 'United States'],
  ['Seattle', 47.6062, -122.3321, 10, 'United States'],
  ['Denver', 39.7392, -104.9903, 8, 'United States'],
  ['Washington DC', 38.9072, -77.0369, 10, 'United States'],
  ['Boston', 42.3601, -71.0589, 10, 'United States'],
  ['Atlanta', 33.749, -84.388, 10, 'United States'],
  ['Miami', 25.7617, -80.1918, 10, 'United States'],
  ['Portland', 45.5051, -122.675, 7, 'United States'],
  ['Minneapolis', 44.9778, -93.265, 7, 'United States'],
  ['Detroit', 42.3314, -83.0458, 7, 'United States'],
  ['Charlotte', 35.2271, -80.8431, 6, 'United States'],
];

const EUROPE_CENTRES: readonly CityCentre[] = [
  ['London', 51.5074, -0.1278, 30, 'United Kingdom'],
  ['Paris', 48.8566, 2.3522, 25, 'France'],
  ['Madrid', 40.4168, -3.7038, 20, 'Spain'],
  ['Berlin', 52.52, 13.405, 20, 'Germany'],
  ['Rome', 41.9028, 12.4964, 17, 'Italy'],
  ['Barcelona', 41.3851, 2.1734, 15, 'Spain'],
  ['Milan', 45.4642, 9.19, 13, 'Italy'],
  ['Hamburg', 53.5511, 9.9937, 12, 'Germany'],
  ['Munich', 48.1351, 11.582, 12, 'Germany'],
  ['Amsterdam', 52.3676, 4.9041, 10, 'Netherlands'],
  ['Vienna', 48.2082, 16.3738, 10, 'Austria'],
  ['Warsaw', 52.2297, 21.0122, 10, 'Poland'],
  ['Prague', 50.0755, 14.4378, 8, 'Czechia'],
  ['Budapest', 47.4979, 19.0402, 8, 'Hungary'],
  ['Stockholm', 59.3293, 18.0686, 7, 'Sweden'],
  ['Copenhagen', 55.6761, 12.5683, 7, 'Denmark'],
  ['Oslo', 59.9139, 10.7522, 6, 'Norway'],
  ['Helsinki', 60.1699, 24.9384, 6, 'Finland'],
  ['Dublin', 53.3498, -6.2603, 8, 'Ireland'],
  ['Lisbon', 38.7223, -9.1393, 8, 'Portugal'],
  ['Athens', 37.9838, 23.7275, 8, 'Greece'],
  ['Zurich', 47.3769, 8.5417, 6, 'Switzerland'],
  ['Brussels', 50.8503, 4.3517, 8, 'Belgium'],
];

const WORLD_CENTRES: readonly CityCentre[] = [
  ['New York', 40.7128, -74.006, 20, 'United States'],
  ['Los Angeles', 34.0522, -118.2437, 15, 'United States'],
  ['London', 51.5074, -0.1278, 20, 'United Kingdom'],
  ['Paris', 48.8566, 2.3522, 15, 'France'],
  ['Tokyo', 35.6762, 139.6503, 25, 'Japan'],
  ['Shanghai', 31.2304, 121.4737, 25, 'China'],
  ['Beijing', 39.9042, 116.4074, 20, 'China'],
  ['Mumbai', 19.076, 72.8777, 18, 'India'],
  ['Delhi', 28.6139, 77.209, 18, 'India'],
  ['Jakarta', -6.2088, 106.8456, 15, 'Indonesia'],
  ['Seoul', 37.5665, 126.978, 15, 'South Korea'],
  ['São Paulo', -23.5505, -46.6333, 17, 'Brazil'],
  ['Mexico City', 19.4326, -99.1332, 15, 'Mexico'],
  ['Buenos Aires', -34.6037, -58.3816, 10, 'Argentina'],
  ['Rio de Janeiro', -22.9068, -43.1729, 10, 'Brazil'],
  ['Istanbul', 41.0082, 28.9784, 12, 'Türkiye'],
  ['Moscow', 55.7558, 37.6173, 12, 'Russia'],
  ['Dubai', 25.2048, 55.2708, 10, 'United Arab Emirates'],
  ['Singapore', 1.3521, 103.8198, 10, 'Singapore'],
  ['Hong Kong', 22.3193, 114.1694, 12, 'Hong Kong'],
  ['Bangkok', 13.7563, 100.5018, 10, 'Thailand'],
  ['Sydney', -33.8688, 151.2093, 10, 'Australia'],
  ['Melbourne', -37.8136, 144.9631, 8, 'Australia'],
  ['Toronto', 43.6532, -79.3832, 10, 'Canada'],
  ['Johannesburg', -26.2041, 28.0473, 8, 'South Africa'],
  ['Cape Town', -33.9249, 18.4241, 6, 'South Africa'],
  ['Cairo', 30.0444, 31.2357, 10, 'Egypt'],
  ['Lagos', 6.5244, 3.3792, 10, 'Nigeria'],
];

export const MOCK_REGION_PROFILES: Record<MockLocationsRegion, RegionProfile> =
  {
    uk: {
      centres: UK_CENTRES,
      spread: {latitude: 0.25, longitude: 0.35},
      initialView: {center: [-3.0, 54.5], zoom: 5.2},
    },
    us: {
      centres: US_CENTRES,
      spread: {latitude: 0.25, longitude: 0.35},
      initialView: {center: [-98.5, 39.8], zoom: 3.5},
    },
    europe: {
      centres: EUROPE_CENTRES,
      spread: {latitude: 0.25, longitude: 0.35},
      initialView: {center: [10.0, 50.0], zoom: 3.8},
    },
    world: {
      centres: WORLD_CENTRES,
      spread: {latitude: 0.3, longitude: 0.4},
      initialView: {center: [0.0, 20.0], zoom: 1.5},
    },
  };
