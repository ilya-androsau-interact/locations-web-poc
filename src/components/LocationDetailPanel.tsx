'use client';

import {useLocationDetail} from '@/hooks/useLocationDetail';

export interface LocationDetailPanelProps {
  locationId: number;
  onClose: () => void;
}

export default function LocationDetailPanel({
  locationId,
  onClose,
}: LocationDetailPanelProps) {
  const {data, isLoading, isError} = useLocationDetail(locationId);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white">
        <div className="text-sm font-semibold text-gray-700">
          Location details
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-gray-400 hover:text-gray-700 text-xl leading-none"
          aria-label="Close">
          ×
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {isLoading && (
          <div className="p-6 text-sm text-gray-500">Loading…</div>
        )}
        {isError && (
          <div className="p-6 text-sm text-red-600">
            Failed to load location.
          </div>
        )}
        {data && (
          <div className="p-4 space-y-4">
            <div>
              <div className="text-xs uppercase tracking-wide text-gray-500">
                {data.type}
              </div>
              <h2 className="text-lg font-semibold text-gray-900 mt-0.5">
                {data.name}
              </h2>
              <div className="text-sm text-gray-600 mt-0.5">
                {data.city}, {data.country}
              </div>
            </div>

            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-gray-500">Address</dt>
                <dd className="text-gray-900">{data.address}</dd>
              </div>
              {data.email && (
                <div>
                  <dt className="text-gray-500">Email</dt>
                  <dd className="text-gray-900">
                    <a
                      className="text-accent hover:underline"
                      href={`mailto:${data.email}`}>
                      {data.email}
                    </a>
                  </dd>
                </div>
              )}
              {data.phone && (
                <div>
                  <dt className="text-gray-500">Phone</dt>
                  <dd className="text-gray-900">{data.phone}</dd>
                </div>
              )}
              {data.website && (
                <div>
                  <dt className="text-gray-500">Website</dt>
                  <dd className="text-gray-900">
                    <a
                      className="text-accent hover:underline"
                      href={data.website}
                      target="_blank"
                      rel="noreferrer">
                      {data.website}
                    </a>
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-gray-500">Coordinates</dt>
                <dd className="text-gray-900 font-mono text-xs">
                  {data.latitude.toFixed(5)}, {data.longitude.toFixed(5)}
                </dd>
              </div>
            </dl>

            <div>
              <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                About
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                {data.about}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded p-3">
                <div className="text-xs text-gray-500">Based here</div>
                <div className="text-xl font-semibold text-gray-900">
                  {data.employeesBasedAt}
                </div>
              </div>
              <div className="bg-gray-50 rounded p-3">
                <div className="text-xs text-gray-500">Supporting</div>
                <div className="text-xl font-semibold text-gray-900">
                  {data.employeesSupporting}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
