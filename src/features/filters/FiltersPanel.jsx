import { Check, RotateCcw } from 'lucide-react';
import { FILTER_PRESETS } from '../../utils/filterUtils.js';

export function FiltersPanel({ activeFilter, thumbnails, onSelectFilter }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Filter Presets
        </h3>
        <button
          type="button"
          disabled={activeFilter === 'original'}
          onClick={() => onSelectFilter('original')}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:bg-[#27272A] hover:text-[#FAFAFA] disabled:opacity-40"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-2 gap-2.5">
        {FILTER_PRESETS.map((preset) => {
          const isSelected = activeFilter === preset.id;
          const thumbSrc = thumbnails[preset.id];
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectFilter(preset.id)}
              aria-pressed={isSelected}
              className={`group relative overflow-hidden rounded-xl border p-1.5 text-left transition-all ${
                isSelected
                  ? 'border-[#8B5CF6] bg-[#8B5CF6]/15 ring-1 ring-[#8B5CF6]/60'
                  : 'border-[#27272A] bg-[#111114] hover:border-[#3F3F46]'
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#09090B]">
                {thumbSrc ? (
                  <img
                    src={thumbSrc}
                    alt={`${preset.name} filter preview`}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full animate-pulse bg-[#18181B]" />
                )}

                {isSelected && (
                  <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#8B5CF6] text-[#FAFAFA] shadow">
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex items-center justify-between px-0.5">
                <span
                  className={`text-xs font-medium ${
                    isSelected ? 'text-[#FAFAFA]' : 'text-[#A1A1AA] group-hover:text-[#FAFAFA]'
                  }`}
                >
                  {preset.name}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
