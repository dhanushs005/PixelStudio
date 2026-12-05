import {
  ArrowRight,
  Circle,
  Copy,
  Minus,
  Square,
  Trash2,
  Triangle,
} from 'lucide-react';

const SHAPE_OPTIONS = [
  { id: 'rectangle', label: 'Rectangle', icon: Square },
  { id: 'circle', label: 'Circle', icon: Circle },
  { id: 'triangle', label: 'Triangle', icon: Triangle },
  { id: 'line', label: 'Line', icon: Minus },
  { id: 'arrow', label: 'Arrow', icon: ArrowRight },
];

const COLOR_SWATCHES = [
  '#8B5CF6',
  '#FAFAFA',
  '#09090B',
  '#F43F5E',
  '#FACC15',
  '#38BDF8',
  '#34D399',
];

export function ShapesPanel({
  selectedShape,
  onAddShape,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  onBeginInteraction,
  onEndInteraction,
}) {
  const isLinear =
    selectedShape?.shapeType === 'line' || selectedShape?.shapeType === 'arrow';

  return (
    <div className="space-y-5">
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Insert Shape
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {SHAPE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onAddShape(opt.id)}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-[#27272A] bg-[#111114] py-3 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:border-[#8B5CF6]/70 hover:bg-[#1E1E24] hover:text-[#FAFAFA]"
              >
                <Icon className="h-4 w-4 text-[#A78BFA]" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {selectedShape ? (
        <section className="space-y-4 border-t border-[#27272A] pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Shape Properties
          </h3>

          {/* Fill Color */}
          {!isLinear && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#FAFAFA]">Fill Color</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateElement(selectedShape.id, {
                      fillColor:
                        selectedShape.fillColor === 'transparent'
                          ? '#8B5CF6'
                          : 'transparent',
                    })
                  }
                  className="text-[11px] text-[#A78BFA] hover:underline"
                >
                  {selectedShape.fillColor === 'transparent'
                    ? 'Enable Fill'
                    : 'No Fill'}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {COLOR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() =>
                      onUpdateElement(selectedShape.id, { fillColor: swatch })
                    }
                    style={{ backgroundColor: swatch }}
                    aria-label={`Fill color ${swatch}`}
                    className={`h-6 w-6 rounded-full border ${
                      selectedShape.fillColor?.toLowerCase() === swatch.toLowerCase()
                        ? 'scale-110 border-[#8B5CF6] ring-2 ring-[#8B5CF6]/50'
                        : 'border-[#3F3F46]'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom fill color"
                  value={
                    selectedShape.fillColor === 'transparent'
                      ? '#8B5CF6'
                      : selectedShape.fillColor
                  }
                  onFocus={onBeginInteraction}
                  onChange={(e) =>
                    onUpdateElement(
                      selectedShape.id,
                      { fillColor: e.target.value },
                      { commitChange: false }
                    )
                  }
                  onBlur={onEndInteraction}
                  className="h-6 w-6 cursor-pointer rounded-full border border-[#3F3F46] bg-transparent"
                />
              </div>
            </div>
          )}

          {/* Stroke Color */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#FAFAFA]">
                {isLinear ? 'Color' : 'Stroke Color'}
              </span>
              <span className="font-mono text-[11px] uppercase text-[#A1A1AA]">
                {selectedShape.strokeColor}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() =>
                    onUpdateElement(selectedShape.id, { strokeColor: swatch })
                  }
                  style={{ backgroundColor: swatch }}
                  aria-label={`Stroke color ${swatch}`}
                  className={`h-6 w-6 rounded-full border ${
                    selectedShape.strokeColor?.toLowerCase() === swatch.toLowerCase()
                      ? 'scale-110 border-[#8B5CF6] ring-2 ring-[#8B5CF6]/50'
                      : 'border-[#3F3F46]'
                  }`}
                />
              ))}
              <input
                type="color"
                aria-label="Custom stroke color"
                value={selectedShape.strokeColor || '#FAFAFA'}
                onFocus={onBeginInteraction}
                onChange={(e) =>
                  onUpdateElement(
                    selectedShape.id,
                    { strokeColor: e.target.value },
                    { commitChange: false }
                  )
                }
                onBlur={onEndInteraction}
                className="h-6 w-6 cursor-pointer rounded-full border border-[#3F3F46] bg-transparent"
              />
            </div>
          </div>

          {/* Stroke Width */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="shape-stroke-width" className="font-medium text-[#FAFAFA]">
                {isLinear ? 'Thickness' : 'Stroke Width'}
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                {selectedShape.strokeWidth}px
              </span>
            </div>
            <input
              id="shape-stroke-width"
              type="range"
              min={isLinear ? 2 : 0}
              max={24}
              step={1}
              value={selectedShape.strokeWidth}
              onPointerDown={onBeginInteraction}
              onKeyDown={onBeginInteraction}
              onChange={(e) =>
                onUpdateElement(
                  selectedShape.id,
                  { strokeWidth: Number(e.target.value) },
                  { commitChange: false }
                )
              }
              onPointerUp={onEndInteraction}
              onKeyUp={onEndInteraction}
              onBlur={onEndInteraction}
              className="studio-slider w-full"
            />
          </div>

          {/* Size W / H */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label htmlFor="shape-width" className="text-[11px] text-[#A1A1AA]">
                Width (px)
              </label>
              <input
                id="shape-width"
                type="number"
                min={16}
                max={4000}
                value={Math.round(selectedShape.width)}
                onChange={(e) =>
                  onUpdateElement(selectedShape.id, {
                    width: Math.max(16, Number(e.target.value) || 16),
                  })
                }
                className="w-full rounded-lg border border-[#27272A] bg-[#111114] px-2.5 py-1.5 text-xs tabular-nums text-[#FAFAFA]"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="shape-height" className="text-[11px] text-[#A1A1AA]">
                Height (px)
              </label>
              <input
                id="shape-height"
                type="number"
                min={16}
                max={4000}
                value={Math.round(selectedShape.height)}
                onChange={(e) =>
                  onUpdateElement(selectedShape.id, {
                    height: Math.max(16, Number(e.target.value) || 16),
                  })
                }
                className="w-full rounded-lg border border-[#27272A] bg-[#111114] px-2.5 py-1.5 text-xs tabular-nums text-[#FAFAFA]"
              />
            </div>
          </div>

          {/* Corner Radius for Rectangle */}
          {selectedShape.shapeType === 'rectangle' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="shape-radius" className="font-medium text-[#FAFAFA]">
                  Corner Radius
                </label>
                <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                  {selectedShape.cornerRadius || 0}px
                </span>
              </div>
              <input
                id="shape-radius"
                type="range"
                min={0}
                max={80}
                step={1}
                value={selectedShape.cornerRadius || 0}
                onPointerDown={onBeginInteraction}
                onKeyDown={onBeginInteraction}
                onChange={(e) =>
                  onUpdateElement(
                    selectedShape.id,
                    { cornerRadius: Number(e.target.value) },
                    { commitChange: false }
                  )
                }
                onPointerUp={onEndInteraction}
                onKeyUp={onEndInteraction}
                onBlur={onEndInteraction}
                className="studio-slider w-full"
              />
            </div>
          )}

          {/* Opacity */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="shape-opacity" className="font-medium text-[#FAFAFA]">
                Opacity
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                {Math.round((selectedShape.opacity ?? 1) * 100)}%
              </span>
            </div>
            <input
              id="shape-opacity"
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={selectedShape.opacity ?? 1}
              onPointerDown={onBeginInteraction}
              onKeyDown={onBeginInteraction}
              onChange={(e) =>
                onUpdateElement(
                  selectedShape.id,
                  { opacity: Number(e.target.value) },
                  { commitChange: false }
                )
              }
              onPointerUp={onEndInteraction}
              onKeyUp={onEndInteraction}
              onBlur={onEndInteraction}
              className="studio-slider w-full"
            />
          </div>

          {/* Rotation */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="shape-rotation" className="font-medium text-[#FAFAFA]">
                Rotation
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                {Math.round(selectedShape.rotation || 0)}°
              </span>
            </div>
            <input
              id="shape-rotation"
              type="range"
              min={-180}
              max={180}
              step={1}
              value={selectedShape.rotation || 0}
              onPointerDown={onBeginInteraction}
              onKeyDown={onBeginInteraction}
              onChange={(e) =>
                onUpdateElement(
                  selectedShape.id,
                  { rotation: Number(e.target.value) },
                  { commitChange: false }
                )
              }
              onPointerUp={onEndInteraction}
              onKeyUp={onEndInteraction}
              onBlur={onEndInteraction}
              className="studio-slider w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onDuplicateElement(selectedShape.id)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#27272A] bg-[#111114] py-2 text-xs font-medium text-[#FAFAFA] hover:bg-[#1E1E24]"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Duplicate</span>
            </button>
            <button
              type="button"
              onClick={() => onDeleteElement(selectedShape.id)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#27272A] bg-[#111114] py-2 text-xs font-medium text-red-400 hover:border-red-500/40 hover:bg-red-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </section>
      ) : (
        <p className="text-xs text-[#A1A1AA]">
          Click any shape above to insert it onto the canvas, then drag or resize it directly.
        </p>
      )}
    </div>
  );
}
