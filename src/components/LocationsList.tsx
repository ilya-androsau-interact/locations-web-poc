'use client';

import {useEffect, useRef} from 'react';

import type {LocationListItem} from '@/lib/types';

export interface LocationsListProps {
  items: LocationListItem[];
  selectedId: number | null;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  onSelect: (item: LocationListItem) => void;
  onLoadMore: () => void;
}

function PinIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function PlusIcon() {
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
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export default function LocationsList({
  items,
  selectedId,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  onSelect,
  onLoadMore,
}: LocationsListProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) onLoadMore();
      },
      {rootMargin: '200px'},
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, onLoadMore, items.length]);

  if (isLoading && items.length === 0) {
    return (
      <div className="p-6 text-sm text-gray-500">Loading locations…</div>
    );
  }

  if (items.length === 0) {
    return <div className="p-6 text-sm text-gray-500">No matches.</div>;
  }

  return (
    <div className="flex flex-col gap-3 pb-6">
      {items.map(item => {
        const active = selectedId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            className={`group flex items-center gap-4 px-4 py-3 rounded-xl border bg-white text-left transition-colors ${
              active
                ? 'border-accent shadow-sm'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}>
            <div className="shrink-0 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-accent">
              <PinIcon />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-gray-900 truncate">
                {item.name}
              </div>
              <div className="text-sm text-gray-500 truncate mt-0.5">
                {item.city} · {item.country}
              </div>
            </div>
            <div className="shrink-0 text-gray-400 group-hover:text-accent">
              <PlusIcon />
            </div>
          </button>
        );
      })}
      <div ref={sentinelRef} />
      {isFetchingNextPage && (
        <div className="py-3 text-center text-xs text-gray-500">Loading…</div>
      )}
      {!hasNextPage && items.length > 0 && (
        <div className="py-3 text-center text-xs text-gray-400">
          End of list.
        </div>
      )}
    </div>
  );
}
