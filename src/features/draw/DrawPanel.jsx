import { Brush, Eraser, Trash2 } from 'lucide-react';

const BRUSH_SWATCHES = [
  '#8B5CF6',
  '#FAFAFA',
  '#09090B',
  '#F43F5E',
  '#FACC15',
  '#38BDF8',
  '#34D399',
  '#FB923C',
];

export function DrawPanel({
  drawSettings,
  onChangeDrawSettings,
  strokesCount,
  onClearDrawing,
}) {
  const isEraser = drawSettings.mode === 'eraser';

  return (
    <div className="space-y-5">
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Drawing Mode
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangeDrawSettings({ ...drawSettings, mode: 'brush' })}
            className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-medium transition-colors ${
              !isEraser
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#FAFAFA]'
                : 'border-[#27272A] bg-[#111114] text-[#A1A1AA] hover:text-[#FAFAFA]'
            }`}
          >
            <Brush className="h-3.5 w-3.5" />
            <span>Brush</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeDrawSettings({ ...drawSettings, mode: 'eraser' })}
            className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-medium transition-colors ${
              isEraser
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#FAFAFA]'
                : 'border-[#27272A] bg-[#111114] text-[#A1A1AA] hover:text-[#FAFAFA]'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>Eraser</span>
          </button>
        </div>
      </section>

      {/* Brush Size */}
      <section className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="draw-brush-size" className="font-medium text-[#FAFAFA]">
            {isEraser ? 'Eraser Size' : 'Brush Size'}
          </label>
          <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
            {drawSettings.size}px
          </span>
        </div>
        <input
          id="draw-brush-size"
          type="range"
          min={1}
          max={60}
          step={1}
          value={drawSettings.size}
          onChange={(e) =>
            onChangeDrawSettings({ ...drawSettings, size: Number(e.target.value) })
          }
          className="studio-slider w-full"
        />
        <div className="flex h-16 items-center justify-center rounded-xl border border-[#27272A] bg-[#111114]">
          <div
            style={{
              width: Math.min(48, Math.max(4, drawSettings.size)),
              height: Math.min(48, Math.max(4, drawSettings.size)),
              backgroundColor: isEraser ? 'transparent' : drawSettings.color,
              opacity: isEraser ? 1 : drawSettings.opacity,
            }}
            className={`rounded-full ${
              isEraser ? 'border-2 border-dashed border-[#A1A1AA]' : ''
            }`}
          />
        </div>
      </section>

      {/* Brush Color */}
      <section className={`space-y-2 ${isEraser ? 'opacity-45 pointer-events-none' : ''}`}>
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#FAFAFA]">Brush Color</span>
          <span className="font-mono text-[11px] uppercase text-[#A1A1AA]">
            {drawSettings.color}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {BRUSH_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() =>
                onChangeDrawSettings({ ...drawSettings, color: swatch, mode: 'brush' })
              }
              style={{ backgroundColor: swatch }}
              aria-label={`Brush color ${swatch}`}
              className={`h-6 w-6 rounded-full border ${
                drawSettings.color.toLowerCase() === swatch.toLowerCase()
                  ? 'scale-110 border-[#8B5CF6] ring-2 ring-[#8B5CF6]/50'
                  : 'border-[#3F3F46]'
              }`}
            />
          ))}
          <input
            type="color"
            aria-label="Custom brush color"
            value={drawSettings.color}
            onChange={(e) =>
              onChangeDrawSettings({
                ...drawSettings,
                color: e.target.value,
                mode: 'brush',
              })
            }
            className="h-6 w-6 cursor-pointer rounded-full border border-[#3F3F46] bg-transparent"
          />
        </div>
      </section>

      {/* Brush Opacity */}
      {!isEraser && (
        <section className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="draw-opacity" className="font-medium text-[#FAFAFA]">
              Opacity
            </label>
            <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
              {Math.round(drawSettings.opacity * 100)}%
            </span>
          </div>
          <input
            id="draw-opacity"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={drawSettings.opacity}
            onChange={(e) =>
              onChangeDrawSettings({
                ...drawSettings,
                opacity: Number(e.target.value),
              })
            }
            className="studio-slider w-full"
          />
        </section>
      )}

      <section className="space-y-2 border-t border-[#27272A] pt-4">
        <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
          <span>Strokes on canvas</span>
          <span className="tabular-nums font-medium text-[#FAFAFA]">
            {strokesCount}
          </span>
        </div>

        <button
          type="button"
          disabled={strokesCount === 0}
          onClick={onClearDrawing}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#27272A] bg-[#111114] py-2 text-xs font-medium text-red-400 transition-colors hover:border-red-500/40 hover:bg-red-500/10 disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear Drawing</span>
        </button>
      </section>
    </div>
  );
}
