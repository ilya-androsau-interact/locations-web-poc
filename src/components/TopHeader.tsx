'use client';

import SearchBar from './SearchBar';

export interface TopHeaderProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export default function TopHeader({
  searchValue,
  onSearchChange,
}: TopHeaderProps) {
  return (
    <header className="bg-gray-50 border-b border-gray-200">
      <div className="px-16 py-6">
        <h1 className="text-center text-xl font-semibold text-gray-900">
          Location Directory
        </h1>
        <div className="mt-4 max-w-xl mx-auto">
          <SearchBar value={searchValue} onChange={onSearchChange} />
        </div>
      </div>
    </header>
  );
}
