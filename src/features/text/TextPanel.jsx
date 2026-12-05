import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Copy,
  Italic,
  Plus,
  Trash2,
  Underline,
} from 'lucide-react';

const FONT_FAMILIES = [
  'Inter',
  'Arial',
  'Georgia',
  'Times New Roman',
  'Courier New',
];

const FONT_WEIGHTS = [
  { value: '400', label: 'Regular (400)' },
  { value: '500', label: 'Medium (500)' },
  { value: '600', label: 'SemiBold (600)' },
  { value: '700', label: 'Bold (700)' },
  { value: '800', label: 'ExtraBold (800)' },
];

const TEXT_COLOR_SWATCHES = [
  '#FFFFFF',
  '#09090B',
  '#8B5CF6',
  '#FACC15',
  '#F43F5E',
  '#38BDF8',
  '#34D399',
];

export function TextPanel({
  selectedText,
  onAddText,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  onBeginInteraction,
  onEndInteraction,
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Text Layers
        </h3>
        <button
          type="button"
          onClick={() => onAddText()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3 py-1.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#7C3AED]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Text</span>
        </button>
      </div>

      {!selectedText ? (
        <div className="space-y-3 rounded-xl border border-[#27272A] bg-[#111114] p-4 text-center">
          <p className="text-xs text-[#A1A1AA]">
            Add a new text layer or select an existing text box on the canvas to customize typography.
          </p>
          <div className="grid grid-cols-1 gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                onAddText({
                  content: 'Add a Heading',
                  fontWeight: '800',
                  letterSpacing: -0.5,
                })
              }
              className="rounded-lg border border-[#27272A] bg-[#18181B] py-2 text-sm font-bold text-[#FAFAFA] hover:border-[#8B5CF6]"
            >
              Add Heading
            </button>
            <button
              type="button"
              onClick={() =>
                onAddText({
                  content: 'Subheading text',
                  fontWeight: '500',
                  fontSize: 32,
                })
              }
              className="rounded-lg border border-[#27272A] bg-[#18181B] py-2 text-xs font-medium text-[#A1A1AA] hover:border-[#8B5CF6] hover:text-[#FAFAFA]"
            >
              Add Subheading
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Text Content */}
          <div className="space-y-1.5">
            <label
              htmlFor="text-content-input"
              className="text-xs font-medium text-[#FAFAFA]"
            >
              Content
            </label>
            <textarea
              id="text-content-input"
              rows={3}
              value={selectedText.content}
              onFocus={onBeginInteraction}
              onChange={(e) =>
                onUpdateElement(
                  selectedText.id,
                  { content: e.target.value },
                  { commitChange: false }
                )
              }
              onBlur={onEndInteraction}
              placeholder="Enter text…"
              className="w-full rounded-xl border border-[#27272A] bg-[#111114] p-2.5 text-xs text-[#FAFAFA] placeholder:text-[#71717A]"
            />
          </div>

          {/* Font Family & Weight */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor="text-font-family"
                className="text-[11px] font-medium text-[#A1A1AA]"
              >
                Font Family
              </label>
              <select
                id="text-font-family"
                value={selectedText.fontFamily}
                onChange={(e) =>
                  onUpdateElement(selectedText.id, { fontFamily: e.target.value })
                }
                className="w-full rounded-lg border border-[#27272A] bg-[#111114] px-2 py-1.5 text-xs text-[#FAFAFA]"
              >
                {FONT_FAMILIES.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="text-font-weight"
                className="text-[11px] font-medium text-[#A1A1AA]"
              >
                Weight
              </label>
              <select
                id="text-font-weight"
                value={selectedText.fontWeight}
                onChange={(e) =>
                  onUpdateElement(selectedText.id, { fontWeight: e.target.value })
                }
                className="w-full rounded-lg border border-[#27272A] bg-[#111114] px-2 py-1.5 text-xs text-[#FAFAFA]"
              >
                {FONT_WEIGHTS.map((w) => (
                  <option key={w.value} value={w.value}>
                    {w.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Style & Align */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center rounded-lg border border-[#27272A] bg-[#111114] p-0.5">
              <button
                type="button"
                title="Bold"
                aria-label="Toggle Bold"
                aria-pressed={Number(selectedText.fontWeight) >= 700}
                onClick={() =>
                  onUpdateElement(selectedText.id, {
                    fontWeight: Number(selectedText.fontWeight) >= 700 ? '400' : '700',
                  })
                }
                className={`rounded-md p-1.5 ${
                  Number(selectedText.fontWeight) >= 700
                    ? 'bg-[#8B5CF6] text-[#FAFAFA]'
                    : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Italic"
                aria-label="Toggle Italic"
                aria-pressed={selectedText.italic}
                onClick={() =>
                  onUpdateElement(selectedText.id, { italic: !selectedText.italic })
                }
                className={`rounded-md p-1.5 ${
                  selectedText.italic
                    ? 'bg-[#8B5CF6] text-[#FAFAFA]'
                    : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Underline"
                aria-label="Toggle Underline"
                aria-pressed={selectedText.underline}
                onClick={() =>
                  onUpdateElement(selectedText.id, {
                    underline: !selectedText.underline,
                  })
                }
                className={`rounded-md p-1.5 ${
                  selectedText.underline
                    ? 'bg-[#8B5CF6] text-[#FAFAFA]'
                    : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <Underline className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center rounded-lg border border-[#27272A] bg-[#111114] p-0.5">
              {[
                { id: 'left', icon: AlignLeft },
                { id: 'center', icon: AlignCenter },
                { id: 'right', icon: AlignRight },
              ].map((item) => {
                const Icon = item.icon;
                const active = selectedText.align === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Align ${item.id}`}
                    aria-pressed={active}
                    onClick={() =>
                      onUpdateElement(selectedText.id, { align: item.id })
                    }
                    className={`rounded-md p-1.5 ${
                      active
                        ? 'bg-[#8B5CF6] text-[#FAFAFA]'
                        : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="text-size" className="font-medium text-[#FAFAFA]">
                Font Size
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                {Math.round(selectedText.fontSize)}px
              </span>
            </div>
            <input
              id="text-size"
              type="range"
              min={12}
              max={220}
              step={1}
              value={selectedText.fontSize}
              onPointerDown={onBeginInteraction}
              onKeyDown={onBeginInteraction}
              onChange={(e) =>
                onUpdateElement(
                  selectedText.id,
                  { fontSize: Number(e.target.value) },
                  { commitChange: false }
                )
              }
              onPointerUp={onEndInteraction}
              onKeyUp={onEndInteraction}
              onBlur={onEndInteraction}
              className="studio-slider w-full"
            />
          </div>

          {/* Color */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#FAFAFA]">Color</span>
              <span className="font-mono text-[11px] uppercase text-[#A1A1AA]">
                {selectedText.color}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {TEXT_COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() =>
                    onUpdateElement(selectedText.id, { color: swatch })
                  }
                  aria-label={`Color ${swatch}`}
                  style={{ backgroundColor: swatch }}
                  className={`h-6 w-6 rounded-full border transition-transform ${
                    selectedText.color.toLowerCase() === swatch.toLowerCase()
                      ? 'scale-110 border-[#8B5CF6] ring-2 ring-[#8B5CF6]/50'
                      : 'border-[#3F3F46] hover:scale-105'
                  }`}
                />
              ))}
              <label
                title="Custom color"
                className="relative flex h-6 w-6 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#3F3F46] bg-[#111114]"
              >
                <input
                  type="color"
                  value={selectedText.color}
                  onFocus={onBeginInteraction}
                  onChange={(e) =>
                    onUpdateElement(
                      selectedText.id,
                      { color: e.target.value },
                      { commitChange: false }
                    )
                  }
                  onBlur={onEndInteraction}
                  className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>
          </div>

          {/* Letter Spacing */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="text-spacing" className="font-medium text-[#FAFAFA]">
                Letter Spacing
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                {selectedText.letterSpacing}px
              </span>
            </div>
            <input
              id="text-spacing"
              type="range"
              min={-4}
              max={24}
              step={0.5}
              value={selectedText.letterSpacing}
              onPointerDown={onBeginInteraction}
              onKeyDown={onBeginInteraction}
              onChange={(e) =>
                onUpdateElement(
                  selectedText.id,
                  { letterSpacing: Number(e.target.value) },
                  { commitChange: false }
                )
              }
              onPointerUp={onEndInteraction}
              onKeyUp={onEndInteraction}
              onBlur={onEndInteraction}
              className="studio-slider w-full"
            />
          </div>

          {/* Opacity */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="text-opacity" className="font-medium text-[#FAFAFA]">
                Opacity
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                {Math.round((selectedText.opacity ?? 1) * 100)}%
              </span>
            </div>
            <input
              id="text-opacity"
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={selectedText.opacity ?? 1}
              onPointerDown={onBeginInteraction}
              onKeyDown={onBeginInteraction}
              onChange={(e) =>
                onUpdateElement(
                  selectedText.id,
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

          {/* Text Shadow */}
          <div className="flex items-center justify-between rounded-xl border border-[#27272A] bg-[#111114] px-3 py-2">
            <span className="text-xs font-medium text-[#FAFAFA]">Text Shadow</span>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(selectedText.textShadow)}
              onClick={() =>
                onUpdateElement(selectedText.id, {
                  textShadow: !selectedText.textShadow,
                })
              }
              className={`relative h-5 w-9 rounded-full transition-colors ${
                selectedText.textShadow ? 'bg-[#8B5CF6]' : 'bg-[#27272A]'
              }`}
            >
              <span
                className={`block h-3.5 w-3.5 rounded-full bg-[#FAFAFA] transition-transform ${
                  selectedText.textShadow ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Layer Actions */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => onDuplicateElement(selectedText.id)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#27272A] bg-[#111114] py-2 text-xs font-medium text-[#FAFAFA] hover:bg-[#1E1E24]"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Duplicate</span>
            </button>
            <button
              type="button"
              onClick={() => onDeleteElement(selectedText.id)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#27272A] bg-[#111114] py-2 text-xs font-medium text-red-400 hover:border-red-500/40 hover:bg-red-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
