'use client';

export type ListTab = 'all' | 'recent' | 'saved';

export interface TabRowProps {
  activeTab: ListTab;
  onTabChange: (tab: ListTab) => void;
  totalCount: number;
  mapVisible: boolean;
  onMapVisibleChange: (visible: boolean) => void;
  onFiltersPress?: () => void;
  activeFilterCount?: number;
  onSettingsPress?: () => void;
}

interface TabDef {
  key: ListTab;
  label: string;
}

const TABS: TabDef[] = [
  {key: 'all', label: 'All'},
  {key: 'recent', label: 'Recently viewed'},
  {key: 'saved', label: 'Saved'},
];

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-accent' : 'bg-gray-300'
      }`}>
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

function FiltersIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="14" y2="12" />
      <line x1="4" y1="18" x2="10" y2="18" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function ListMapSegmented({
  mapVisible,
  onChange,
}: {
  mapVisible: boolean;
  onChange: (visible: boolean) => void;
}) {
  const base =
    'px-4 py-1 text-sm rounded-full transition-colors focus:outline-none';
  const active = 'bg-white shadow-sm text-gray-900 font-medium';
  const idle = 'text-gray-600';
  return (
    <div
      role="tablist"
      aria-label="View mode"
      className="inline-flex items-center rounded-full border border-gray-300 bg-gray-100 p-0.5">
      <button
        type="button"
        role="tab"
        aria-selected={!mapVisible}
        onClick={() => onChange(false)}
        className={`${base} ${!mapVisible ? active : idle}`}>
        List
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mapVisible}
        onClick={() => onChange(true)}
        className={`${base} ${mapVisible ? active : idle}`}>
        Map
      </button>
    </div>
  );
}

export default function TabRow({
  activeTab,
  onTabChange,
  totalCount,
  mapVisible,
  onMapVisibleChange,
  onFiltersPress,
  activeFilterCount = 0,
  onSettingsPress,
}: TabRowProps) {
  return (
    <div className="border-b border-gray-200 bg-white">
      {/* Desktop layout */}
      <div className="hidden md:flex px-16 items-center justify-between">
        <nav className="flex items-center gap-6">
          {TABS.map(tab => {
            const active = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onTabChange(tab.key)}
                className={`py-3 text-sm transition-colors relative ${
                  active
                    ? 'text-accent font-medium'
                    : 'text-gray-500 hover:text-gray-800'
                }`}>
                <span>{tab.label}</span>
                {tab.key === 'all' && (
                  <span
                    className={`ml-2 inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      active
                        ? 'bg-blue-50 text-accent'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                    {totalCount.toLocaleString()}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-0 -bottom-px h-0.5 bg-accent" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <Toggle checked={mapVisible} onChange={onMapVisibleChange} />
            <span>View map</span>
          </label>
          <button
            type="button"
            onClick={onFiltersPress}
            className={`flex items-center gap-1.5 text-sm transition-colors ${
              activeFilterCount > 0
                ? 'text-accent font-medium'
                : 'text-gray-700 hover:text-gray-900'
            }`}>
            <FiltersIcon />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="ml-1 inline-flex items-center justify-center rounded-full bg-accent text-white text-xs font-semibold px-1.5 py-0.5 min-w-[1.25rem]">
                {activeFilterCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onSettingsPress}
            className="flex items-center gap-1.5 text-sm text-gray-700 hover:text-gray-900"
            aria-label="POC settings">
            <SettingsIcon />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Mobile layout */}
      <div className="flex md:hidden px-4 py-2 items-center justify-between gap-2">
        <ListMapSegmented
          mapVisible={mapVisible}
          onChange={onMapVisibleChange}
        />
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onFiltersPress}
            aria-label="Filters"
            className={`relative p-2 rounded-full ${
              activeFilterCount > 0
                ? 'text-accent'
                : 'text-gray-700 hover:text-gray-900'
            }`}>
            <FiltersIcon />
            {activeFilterCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center rounded-full bg-accent text-white text-[10px] font-semibold w-4 h-4">
                {activeFilterCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onSettingsPress}
            aria-label="POC settings"
            className="p-2 rounded-full text-gray-700 hover:text-gray-900">
            <SettingsIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
