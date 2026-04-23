'use client';

import {useEffect, useMemo, useState} from 'react';

import {
  COUNT_PRESETS,
  DEFAULT_SETTINGS,
  INITIAL_VIEW_OPTIONS,
  type InitialViewMode,
  MAP_DISPLAY_OPTIONS,
  type MapDisplayMode,
  REGION_OPTIONS,
  type Settings,
  type ManualView,
} from '@/lib/settings';
import type {MockLocationsRegion} from '@/lib/mock/config';

export interface SettingsModalProps {
  open: boolean;
  settings: Settings;
  onCancel: () => void;
  onApply: (next: Settings) => void;
  onResetDefaults: () => void;
  /**
   * Returns the current map viewport. Used by the "Use current map view"
   * button to capture the user's live centre/zoom into the manual view.
   */
  captureCurrentView?: () => ManualView | null;
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-800">{label}</label>
      {hint && <p className="text-xs text-gray-500 mt-0.5">{hint}</p>}
      <div className="mt-2">{children}</div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="py-5 border-b border-gray-200 last:border-b-0">
      <h3 className="text-base font-semibold text-gray-900 mb-3">{title}</h3>
      <div className="flex flex-col gap-5">{children}</div>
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

export default function SettingsModal({
  open,
  settings,
  onCancel,
  onApply,
  onResetDefaults,
  captureCurrentView,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<Settings>(settings);

  useEffect(() => {
    if (open) setDraft(settings);
  }, [open, settings]);

  // Nudge count into the closest preset or a free-form numeric value.
  const [countInput, setCountInput] = useState(String(settings.count));
  useEffect(() => {
    if (open) setCountInput(String(settings.count));
  }, [open, settings.count]);

  const manualView: ManualView = useMemo(
    () =>
      draft.initialView.manual ?? {
        latitude: 51.5074,
        longitude: -0.1278,
        zoom: 5,
      },
    [draft.initialView.manual],
  );

  if (!open) return null;

  const setCount = (n: number) => setDraft(d => ({...d, count: n}));
  const setRegion = (r: MockLocationsRegion) =>
    setDraft(d => ({...d, region: r}));
  const setMapMode = (m: MapDisplayMode) =>
    setDraft(d => ({...d, mapDisplayMode: m}));
  const setInitialMode = (m: InitialViewMode) =>
    setDraft(d => ({
      ...d,
      initialView: {
        mode: m,
        manual: m === 'manual' ? manualView : d.initialView.manual,
      },
    }));
  const setManual = (patch: Partial<ManualView>) =>
    setDraft(d => ({
      ...d,
      initialView: {
        mode: 'manual',
        manual: {...manualView, ...patch},
      },
    }));

  const handleCountInputBlur = () => {
    const parsed = Number(countInput);
    const clamped =
      !Number.isFinite(parsed) || parsed < 1
        ? DEFAULT_SETTINGS.count
        : Math.min(Math.floor(parsed), 500_000);
    setCount(clamped);
    setCountInput(String(clamped));
  };

  const handleCaptureView = () => {
    const v = captureCurrentView?.();
    if (v) {
      setManual({
        latitude: +v.latitude.toFixed(5),
        longitude: +v.longitude.toFixed(5),
        zoom: +v.zoom.toFixed(2),
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-gray-900/40"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="POC settings"
        className="relative w-full max-w-xl max-h-[85vh] flex flex-col bg-white rounded-xl shadow-2xl">
        <header className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">POC settings</h2>
          <button
            type="button"
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-700"
            aria-label="Close settings">
            <CloseIcon />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6">
          <Section title="Dataset">
            <Field
              label="Total locations"
              hint="Size of the generated mock dataset.">
              <div className="flex flex-wrap gap-2">
                {COUNT_PRESETS.map(preset => {
                  const active = draft.count === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setCount(preset);
                        setCountInput(String(preset));
                      }}
                      className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                        active
                          ? 'bg-accent text-white border-accent'
                          : 'border-gray-300 text-gray-700 hover:border-gray-400'
                      }`}>
                      {preset.toLocaleString()}
                    </button>
                  );
                })}
                <input
                  type="number"
                  min={1}
                  max={500_000}
                  value={countInput}
                  onChange={e => setCountInput(e.target.value)}
                  onBlur={handleCountInputBlur}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      (e.target as HTMLInputElement).blur();
                    }
                  }}
                  className="w-28 px-3 py-1.5 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                />
              </div>
            </Field>

            <Field
              label="Distribution"
              hint="Which region's city weights and spread to use when generating points.">
              <select
                value={draft.region}
                onChange={e => setRegion(e.target.value as MockLocationsRegion)}
                className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent">
                {REGION_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
          </Section>

          <Section title="Map behaviour">
            <Field label="What the map displays">
              <div className="flex flex-col gap-2">
                {MAP_DISPLAY_OPTIONS.map(o => {
                  const active = draft.mapDisplayMode === o.value;
                  return (
                    <label
                      key={o.value}
                      className={`flex items-start gap-3 px-3 py-2 rounded-md border cursor-pointer ${
                        active
                          ? 'border-accent bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}>
                      <input
                        type="radio"
                        name="map-display-mode"
                        value={o.value}
                        checked={active}
                        onChange={() => setMapMode(o.value)}
                        className="mt-1 text-accent focus:ring-accent"
                      />
                      <span>
                        <span className="block text-sm font-medium text-gray-900">
                          {o.label}
                        </span>
                        <span className="block text-xs text-gray-500 mt-0.5">
                          {o.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </Field>

            <Field label="Initial view">
              <div className="flex flex-col gap-2">
                {INITIAL_VIEW_OPTIONS.map(o => {
                  const active = draft.initialView.mode === o.value;
                  return (
                    <label
                      key={o.value}
                      className={`flex items-start gap-3 px-3 py-2 rounded-md border cursor-pointer ${
                        active
                          ? 'border-accent bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}>
                      <input
                        type="radio"
                        name="initial-view-mode"
                        value={o.value}
                        checked={active}
                        onChange={() => setInitialMode(o.value)}
                        className="mt-1 text-accent focus:ring-accent"
                      />
                      <span>
                        <span className="block text-sm font-medium text-gray-900">
                          {o.label}
                        </span>
                        <span className="block text-xs text-gray-500 mt-0.5">
                          {o.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </Field>

            {draft.initialView.mode === 'manual' && (
              <div className="rounded-lg border border-gray-200 p-3 bg-gray-50 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-800">
                    Manual view
                  </div>
                  {captureCurrentView && (
                    <button
                      type="button"
                      onClick={handleCaptureView}
                      className="text-sm text-accent hover:text-accent-dark">
                      Use current map view
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <label className="block text-xs text-gray-600">
                    Latitude
                    <input
                      type="number"
                      step="any"
                      value={manualView.latitude}
                      onChange={e =>
                        setManual({latitude: Number(e.target.value)})
                      }
                      className="w-full mt-1 px-2 py-1 text-sm rounded-md border border-gray-300"
                    />
                  </label>
                  <label className="block text-xs text-gray-600">
                    Longitude
                    <input
                      type="number"
                      step="any"
                      value={manualView.longitude}
                      onChange={e =>
                        setManual({longitude: Number(e.target.value)})
                      }
                      className="w-full mt-1 px-2 py-1 text-sm rounded-md border border-gray-300"
                    />
                  </label>
                  <label className="block text-xs text-gray-600">
                    Zoom
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      max={20}
                      value={manualView.zoom}
                      onChange={e => setManual({zoom: Number(e.target.value)})}
                      className="w-full mt-1 px-2 py-1 text-sm rounded-md border border-gray-300"
                    />
                  </label>
                </div>
              </div>
            )}
          </Section>
        </div>

        <footer className="px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onResetDefaults}
            className="px-4 py-2 text-sm rounded-full border border-gray-300 text-gray-800 hover:bg-gray-50">
            Reset to defaults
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
              onClick={() => onApply(draft)}
              className="px-4 py-2 text-sm rounded-full bg-accent text-white hover:bg-accent-dark">
              Apply
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
