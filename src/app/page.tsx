'use client';

import dynamic from 'next/dynamic';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';

import FiltersPanel from '@/components/FiltersPanel';
import LocationDetailPanel from '@/components/LocationDetailPanel';
import LocationsList from '@/components/LocationsList';
import type {MapInitialView} from '@/components/LocationsMap';
import SettingsModal from '@/components/SettingsModal';
import TabRow, {type ListTab} from '@/components/TabRow';
import TopHeader from '@/components/TopHeader';
import {useDebounce} from '@/hooks/useDebounce';
import {useLocations} from '@/hooks/useLocations';
import {useLocationsGeoJSON} from '@/hooks/useLocationsGeoJSON';
import {MOCK_REGION_PROFILES} from '@/lib/mock/config';
import type {Settings} from '@/lib/settings';
import type {LocationFilters, LocationListItem} from '@/lib/types';
import {useSettings} from '@/providers/SettingsProvider';

const LocationsMap = dynamic(() => import('@/components/LocationsMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center text-sm text-gray-500">
      Loading map…
    </div>
  ),
});

const EMPTY_FILTERS: LocationFilters = {countries: [], types: []};
const SEARCH_DEBOUNCE_MS = 400;

function profileInitialView(region: Settings['region']): MapInitialView {
  const profile = MOCK_REGION_PROFILES[region];
  const center = profile.initialView.center;
  const [longitude, latitude] = Array.isArray(center) ? center : [0, 0];
  return {longitude, latitude, zoom: profile.initialView.zoom};
}

export default function LocationsPage() {
  const {settings, updateSettings, resetSettings} = useSettings();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearchInput = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);
  const search = debouncedSearchInput.trim();

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [focusedCoordinate, setFocusedCoordinate] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [resetViewToken, setResetViewToken] = useState(0);
  const [activeTab, setActiveTab] = useState<ListTab>('all');
  const [mapVisible, setMapVisible] = useState(true);
  const [filters, setFilters] = useState<LocationFilters>(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // User-location coords captured via MapLibre's GeolocateControl. This
  // runs through the map component itself (see LocationsMap) which is
  // much more reliable across reloads than a page-level
  // navigator.geolocation call that races with the map's lifecycle.
  const [userLocation, setUserLocation] = useState<MapInitialView | null>(null);
  const [userLocationError, setUserLocationError] = useState<string | null>(
    null,
  );

  const handleUserLocation = useCallback((view: MapInitialView) => {
    setUserLocation(view);
    setUserLocationError(null);
  }, []);
  const handleUserLocationError = useCallback((message: string) => {
    setUserLocationError(message);
  }, []);

  // Resolve the effective initial view based on settings.
  const initialView: MapInitialView = useMemo(() => {
    const {mode, manual} = settings.initialView;
    if (mode === 'manual' && manual) {
      return {
        longitude: manual.longitude,
        latitude: manual.latitude,
        zoom: manual.zoom,
      };
    }
    if (mode === 'user' && userLocation) return userLocation;
    return profileInitialView(settings.region);
  }, [settings.initialView, settings.region, userLocation]);

  // When the initial-view configuration changes post-mount, fly the map
  // there so the change is visible immediately. (First mount uses the
  // initial view via `initialView` prop on <Map>; we skip that case.)
  const isFirstInitialViewRef = useRef(true);
  const initialViewKey = `${initialView.latitude},${initialView.longitude},${initialView.zoom}`;
  useEffect(() => {
    if (isFirstInitialViewRef.current) {
      isFirstInitialViewRef.current = false;
      return;
    }
    setResetViewToken(t => t + 1);
  }, [initialViewKey]);

  const {data: geojsonData, isFetching: isGeoJsonFetching} =
    useLocationsGeoJSON(filters, search);

  const queryIdentity = useMemo(
    () =>
      JSON.stringify({
        c: [...filters.countries].sort(),
        t: [...filters.types].sort(),
        s: search,
        displayMode: settings.mapDisplayMode,
        count: settings.count,
        region: settings.region,
      }),
    [
      filters.countries,
      filters.types,
      search,
      settings.mapDisplayMode,
      settings.count,
      settings.region,
    ],
  );

  const {
    data: listPages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isListLoading,
  } = useLocations(search, filters);

  const items = useMemo<LocationListItem[]>(
    () => listPages?.pages.flatMap(p => p.results) ?? [],
    [listPages?.pages],
  );
  const total = listPages?.pages[0]?.total ?? 0;

  const handleRowSelect = useCallback((item: LocationListItem) => {
    setSelectedId(item.id);
    setFocusedCoordinate({
      latitude: item.latitude,
      longitude: item.longitude,
    });
  }, []);

  const handlePinSelect = useCallback((id: number) => {
    setSelectedId(id);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedId(null);
    setFocusedCoordinate(null);
    setResetViewToken(t => t + 1);
  }, []);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  // Track the map's live view so Settings can capture it as the manual view.
  const currentViewRef = useRef<MapInitialView | null>(null);
  const handleMapViewChange = useCallback((v: MapInitialView) => {
    currentViewRef.current = v;
  }, []);
  const captureCurrentView = useCallback(() => currentViewRef.current, []);

  const handleApplySettings = useCallback(
    (next: Settings) => {
      // Changing initialView mode back off 'user' clears stale coords so
      // a future opt-in re-prompts the browser.
      if (next.initialView.mode !== 'user' && userLocation) {
        setUserLocation(null);
        setUserLocationError(null);
      }
      updateSettings(next);
      setShowSettings(false);
    },
    [updateSettings, userLocation],
  );

  const activeFilterCount =
    filters.countries.length + filters.types.length;
  const hasActiveFilterOrSearch =
    activeFilterCount > 0 || search.length > 0;

  return (
    <main className="h-screen w-screen flex flex-col bg-gray-50">
      <TopHeader searchValue={searchInput} onSearchChange={setSearchInput} />
      <TabRow
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalCount={total || settings.count}
        mapVisible={mapVisible}
        onMapVisibleChange={setMapVisible}
        onFiltersPress={() => setShowFilters(true)}
        activeFilterCount={activeFilterCount}
        onSettingsPress={() => setShowSettings(true)}
      />

      <div className="flex-1 min-h-0">
        <div className="h-full px-4 md:px-16 py-3 md:py-6 flex gap-0 md:gap-10">
          {/* Left column: list OR detail.
              Visible on mobile when there's no map to show
              (either because the user is in list mode, or because a
              detail is open — detail always replaces the list column). */}
          <div
            className={`
              ${!mapVisible || selectedId !== null ? 'flex' : 'hidden md:flex'}
              w-full
              ${mapVisible ? 'md:w-1/2' : 'md:w-full md:max-w-4xl md:mx-auto'}
              flex-col min-h-0
            `}>
            <div className="flex-1 overflow-y-auto pr-1">
              {selectedId !== null ? (
                <div className="h-full rounded-xl border border-gray-200 bg-white overflow-hidden">
                  <LocationDetailPanel
                    locationId={selectedId}
                    onClose={handleCloseDetail}
                  />
                </div>
              ) : (
                <LocationsList
                  items={items}
                  selectedId={selectedId}
                  isLoading={isListLoading}
                  isFetchingNextPage={isFetchingNextPage}
                  hasNextPage={!!hasNextPage}
                  onSelect={handleRowSelect}
                  onLoadMore={handleLoadMore}
                />
              )}
            </div>
          </div>

          {/* Right column: map.
              On mobile hidden when a detail is open (detail takes over);
              on desktop always visible whenever mapVisible. */}
          <div
            className={`
              ${
                mapVisible
                  ? selectedId !== null
                    ? 'hidden md:flex'
                    : 'flex'
                  : 'hidden'
              }
              w-full md:w-1/2
              flex-col min-h-0
            `}>
            <div className="flex-1 rounded-xl overflow-hidden border border-gray-200 bg-white relative">
              {settings.initialView.mode === 'user' && userLocationError && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 rounded-full bg-amber-100 text-amber-800 text-xs px-3 py-1 shadow">
                  Location unavailable: {userLocationError}. Falling back to
                  region default.
                </div>
              )}
              <LocationsMap
                data={geojsonData}
                queryIdentity={queryIdentity}
                hasActiveFilterOrSearch={hasActiveFilterOrSearch}
                isDataFetching={isGeoJsonFetching}
                focusedId={selectedId}
                focusedCoordinate={focusedCoordinate}
                resetViewToken={resetViewToken}
                initialView={initialView}
                autoTriggerGeolocate={settings.initialView.mode === 'user'}
                onSelectLocation={handlePinSelect}
                onFocusComplete={() => setFocusedCoordinate(null)}
                onViewChange={handleMapViewChange}
                onUserLocation={handleUserLocation}
                onUserLocationError={handleUserLocationError}
              />
            </div>
            <div className="hidden md:flex justify-end pt-2">
              <button
                type="button"
                className="inline-flex items-center gap-1 text-sm text-accent hover:text-accent-dark"
                onClick={() => {
                  // POC stub — real CSV export would stream /api/locations all pages
                  // and convert to CSV on the client.
                  // eslint-disable-next-line no-alert
                  alert('CSV export is a stub in this POC.');
                }}>
                Download CSV
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <FiltersPanel
        open={showFilters}
        applied={filters}
        onCancel={() => setShowFilters(false)}
        onApply={next => {
          setFilters(next);
          setShowFilters(false);
        }}
      />

      <SettingsModal
        open={showSettings}
        settings={settings}
        onCancel={() => setShowSettings(false)}
        onApply={handleApplySettings}
        onResetDefaults={() => {
          resetSettings();
          setShowSettings(false);
        }}
        captureCurrentView={captureCurrentView}
      />
    </main>
  );
}
