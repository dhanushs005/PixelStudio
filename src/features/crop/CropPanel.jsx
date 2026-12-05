import { Check, RotateCcw, RotateCw, X } from 'lucide-react';
import { CROP_ASPECT_OPTIONS } from './cropOptions.js';

export function CropPanel({
  aspectId,
  onAspectChange,
  cropZoom,
  onCropZoomChange,
  cropRotation,
  onCropRotationChange,
  croppedAreaPixels,
  onApply,
  onCancel,
  isApplying,
}) {
  return (
    <div className="space-y-5">
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Aspect Ratio
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {CROP_ASPECT_OPTIONS.map((opt) => {
            const active = aspectId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onAspectChange(opt.id)}
                className={`rounded-lg border py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#FAFAFA]'
                    : 'border-[#27272A] bg-[#111114] text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#FAFAFA]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        {aspectId === 'free' && (
          <p className="text-[11px] text-[#A1A1AA]">
            Drag the corner or edge handles on the canvas to freely resize your crop frame.
          </p>
        )}
      </section>

      <section className="space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="crop-zoom" className="font-medium text-[#FAFAFA]">
              Crop Zoom
            </label>
            <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
              {cropZoom.toFixed(2)}×
            </span>
          </div>
          <input
            id="crop-zoom"
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={cropZoom}
            onChange={(e) => onCropZoomChange(Number(e.target.value))}
            className="studio-slider w-full"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="crop-rotate" className="font-medium text-[#FAFAFA]">
              Straighten / Rotate
            </label>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                {cropRotation}°
              </span>
              {cropRotation !== 0 && (
                <button
                  type="button"
                  onClick={() => onCropRotationChange(0)}
                  className="text-[10px] text-[#A1A1AA] hover:text-[#FAFAFA]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
          <input
            id="crop-rotate"
            type="range"
            min={-45}
            max={45}
            step={1}
            value={cropRotation}
            onChange={(e) => onCropRotationChange(Number(e.target.value))}
            className="studio-slider w-full"
          />
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => onCropRotationChange((r) => Math.max(-180, r - 90))}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111114] py-1.5 text-xs text-[#A1A1AA] hover:text-[#FAFAFA]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>-90°</span>
            </button>
            <button
              type="button"
              onClick={() => onCropRotationChange((r) => Math.min(180, r + 90))}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111114] py-1.5 text-xs text-[#A1A1AA] hover:text-[#FAFAFA]"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>+90°</span>
            </button>
          </div>
        </div>
      </section>

      {croppedAreaPixels && (
        <div className="rounded-xl border border-[#27272A] bg-[#111114] p-3 text-xs flex items-center justify-between">
          <span className="text-[#A1A1AA]">Crop Output</span>
          <span className="font-medium tabular-nums text-[#FAFAFA]">
            {Math.round(croppedAreaPixels.width)} × {Math.round(croppedAreaPixels.height)} px
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          disabled={isApplying}
          onClick={onCancel}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-[#27272A] bg-[#111114] py-2.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:bg-[#1E1E24] hover:text-[#FAFAFA] disabled:opacity-50"
        >
          <X className="h-3.5 w-3.5" />
          <span>Cancel</span>
        </button>
        <button
          type="button"
          disabled={isApplying || !croppedAreaPixels}
          onClick={onApply}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#8B5CF6] py-2.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#7C3AED] disabled:opacity-50"
        >
          <Check className="h-3.5 w-3.5" />
          <span>{isApplying ? 'Applying…' : 'Apply Crop'}</span>
        </button>
      </div>
    </div>
  );
}
