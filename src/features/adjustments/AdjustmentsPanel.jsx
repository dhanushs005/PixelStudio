import { RotateCcw } from 'lucide-react';
import {
  ADJUSTMENT_CONTROLS,
  areAdjustmentsDefault,
  DEFAULT_ADJUSTMENTS,
} from '../../utils/filterUtils.js';

export function AdjustmentsPanel({
  adjustments,
  onPreviewChange,
  onCommitSingle,
  onBeginInteraction,
  onEndInteraction,
  onResetAll,
}) {
  const isDefault = areAdjustmentsDefault(adjustments);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Light &amp; Color
        </h3>
        <button
          type="button"
          disabled={isDefault}
          onClick={onResetAll}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:bg-[#27272A] hover:text-[#FAFAFA] disabled:opacity-40"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset All</span>
        </button>
      </div>

      <div className="space-y-4">
        {ADJUSTMENT_CONTROLS.map((ctrl) => {
          const val = adjustments[ctrl.key] ?? DEFAULT_ADJUSTMENTS[ctrl.key];
          const defaultVal = DEFAULT_ADJUSTMENTS[ctrl.key];
          const isModified = val !== defaultVal;
          const displayVal =
            val > 0 && ctrl.min < 0 ? `+${val}${ctrl.unit}` : `${val}${ctrl.unit}`;

          return (
            <div key={ctrl.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor={`adj-${ctrl.key}`}
                  className="font-medium text-[#FAFAFA]"
                >
                  {ctrl.label}
                </label>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`tabular-nums font-mono text-[11px] ${
                      isModified ? 'text-[#A78BFA]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {displayVal}
                  </span>
                  {isModified && (
                    <button
                      type="button"
                      onClick={() => onCommitSingle(ctrl.key, defaultVal)}
                      title={`Reset ${ctrl.label}`}
                      aria-label={`Reset ${ctrl.label}`}
                      className="rounded p-0.5 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              <input
                id={`adj-${ctrl.key}`}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={val}
                onPointerDown={onBeginInteraction}
                onKeyDown={onBeginInteraction}
                onChange={(e) => onPreviewChange(ctrl.key, Number(e.target.value))}
                onPointerUp={onEndInteraction}
                onKeyUp={onEndInteraction}
                onBlur={onEndInteraction}
                onDoubleClick={() => onCommitSingle(ctrl.key, defaultVal)}
                className="studio-slider w-full"
              />
            </div>
          );
        })}
      </div>

      <p className="rounded-xl border border-[#27272A] bg-[#111114] p-2.5 text-[11px] leading-relaxed text-[#A1A1AA]">
        Tip: Double-click any slider to reset it to its neutral value. Adjustments
        render non-destructively from your source image.
      </p>
    </div>
  );
}
