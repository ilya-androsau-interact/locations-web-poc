'use client';

import {useEffect, useState} from 'react';

import {useFilteredCount} from '@/hooks/useFilteredCount';
import {useLocationFilters} from '@/hooks/useLocationFilters';
import type {
  FilterFacet,
  LocationFilters,
  LocationType,
} from '@/lib/types';

export interface FiltersPanelProps {
  open: boolean;
  applied: LocationFilters;
  onCancel: () => void;
  onApply: (filters: LocationFilters) => void;
}

interface SectionProps<T extends string> {
  title: string;
  facets: FilterFacet[] | undefined;
  selected: T[];
  onToggle: (value: T) => void;
}

function CheckboxRow({
  label,
  count,
  checked,
  onToggle,
}: {
  label: string;
  count: number;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex items-center gap-3 py-1.5 cursor-pointer select-none text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="h-4 w-4 rounded border-gray-300 text-accent focus:ring-accent"
      />
      <span className="text-gray-800">
        {label} <span className="text-gray-500">({count})</span>
      </span>
    </label>
  );
}

function Section<T extends string>({
  title,
  facets,
  selected,
  onToggle,
}: SectionProps<T>) {
  const [expanded, setExpanded] = useState(true);
  const [visibleCount, setVisibleCount] = useState(10);

  const all = facets ?? [];
  const shown = expanded ? all.slice(0, visibleCount) : [];
  const hasMore = expanded && all.length > visibleCount;

  return (
    <section className="border-b border-gray-200 py-4">
      <button
        type="button"
        onClick={() => setExpanded(e => !e)}
        className="flex items-center justify-between w-full text-left">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <span className="text-gray-400 text-lg leading-none w-5 text-center">
          {expanded ? '−' : '+'}
        </span>
      </button>
      {expanded && (
        <div className="mt-2 flex flex-col">
          {shown.map(f => (
            <CheckboxRow
              key={f.value}
              label={f.value}
              count={f.count}
              checked={selected.includes(f.value as T)}
              onToggle={() => onToggle(f.value as T)}
            />
          ))}
          {hasMore && (
            <button
              type="button"
              onClick={() => setVisibleCount(c => c + 10)}
              className="mt-1 self-start text-sm font-medium text-accent hover:text-accent-dark">
              Load 10 more
            </button>
          )}
          {facets && facets.length === 0 && (
            <div className="text-sm text-gray-500">No options.</div>
          )}
          {!facets && <div className="text-sm text-gray-500">Loading…</div>}
        </div>
      )}
    </section>
  );
}

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function InfoIcon() {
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
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

export default function FiltersPanel({
  open,
  applied,
  onCancel,
  onApply,
}: FiltersPanelProps) {
  const [pending, setPending] = useState<LocationFilters>(applied);

  // Re-sync pending when panel is opened or the applied set changes externally.
  useEffect(() => {
    if (open) setPending(applied);
  }, [open, applied]);

  const {data: facets} = useLocationFilters();
  const {data: count, isFetching: countLoading} = useFilteredCount(pending);

  const toggleCountry = (value: string) => {
    setPending(p => ({
      ...p,
      countries: p.countries.includes(value)
        ? p.countries.filter(c => c !== value)
        : [...p.countries, value],
    }));
  };

  const toggleType = (value: LocationType) => {
    setPending(p => ({
      ...p,
      types: p.types.includes(value)
        ? p.types.filter(t => t !== value)
        : [...p.types, value],
    }));
  };

  const clearAll = () => setPending({countries: [], types: []});

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex" role="dialog" aria-modal="true">
      {/* Scrim */}
      <div
        className="absolute inset-0 bg-gray-900/30"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside className="relative ml-auto h-full w-full max-w-sm bg-white shadow-xl flex flex-col">
        <header className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
          <button
            type="button"
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-700"
            aria-label="Close filters">
            <CloseIcon />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6">
          <Section<string>
            title="Country"
            facets={facets?.countries}
            selected={pending.countries}
            onToggle={toggleCountry}
          />
          <Section<LocationType>
            title="Location Type"
            facets={facets?.types}
            selected={pending.types}
            onToggle={toggleType}
          />
        </div>

        <div className="px-6 py-3 bg-blue-50 border-t border-gray-200 flex items-center gap-2 text-sm text-accent">
          <InfoIcon />
          <span>
            Your filters return{' '}
            <strong>
              {countLoading || count === undefined
                ? '…'
                : count.toLocaleString()}
            </strong>{' '}
            results
          </span>
        </div>

        <footer className="px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={clearAll}
            className="px-4 py-2 text-sm rounded-full border border-gray-300 text-gray-800 hover:bg-gray-50">
            Clear Filters
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm rounded-full border border-gray-300 text-gray-800 hover:bg-gray-50">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onApply(pending)}
              className="px-4 py-2 text-sm rounded-full bg-accent text-white hover:bg-accent-dark">
              Apply
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}
