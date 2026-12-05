import { useState } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import { STICKER_CATEGORIES, STICKER_ITEMS } from './stickerData.js';

export function StickersPanel({
  selectedSticker,
  onAddSticker,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  onBeginInteraction,
  onEndInteraction,
}) {
  const [category, setCategory] = useState('all');

  const filteredStickers =
    category === 'all'
      ? STICKER_ITEMS
      : STICKER_ITEMS.filter((item) => item.category === category);

  return (
    <div className="space-y-4">
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Built-in Stickers
        </h3>

        <div className="flex flex-wrap gap-1">
          {STICKER_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                category === cat.id
                  ? 'bg-[#8B5CF6] text-[#FAFAFA]'
                  : 'bg-[#111114] text-[#A1A1AA] border border-[#27272A] hover:text-[#FAFAFA]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-5 md:grid-cols-3 gap-2">
          {filteredStickers.map((sticker) => (
            <button
              key={sticker.id}
              type="button"
              title={sticker.name}
              onClick={() => onAddSticker(sticker.id)}
              className="group flex aspect-square items-center justify-center rounded-xl border border-[#27272A] bg-[#111114] p-2.5 transition-all hover:border-[#8B5CF6]/70 hover:bg-[#1E1E24]"
            >
              <svg
                viewBox={sticker.viewBox}
                className="h-full w-full transition-transform duration-150 group-hover:scale-110"
                dangerouslySetInnerHTML={{ __html: sticker.svgContent }}
              />
            </button>
          ))}
        </div>
      </section>

      {selectedSticker && (
        <section className="space-y-3 border-t border-[#27272A] pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Selected Sticker
          </h3>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sticker-size" className="font-medium text-[#FAFAFA]">
                Size
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                {Math.round(selectedSticker.width)}px
              </span>
            </div>
            <input
              id="sticker-size"
              type="range"
              min={32}
              max={640}
              step={2}
              value={selectedSticker.width}
              onPointerDown={onBeginInteraction}
              onKeyDown={onBeginInteraction}
              onChange={(e) => {
                const next = Number(e.target.value);
                onUpdateElement(
                  selectedSticker.id,
                  { width: next, height: next },
                  { commitChange: false }
                );
              }}
              onPointerUp={onEndInteraction}
              onKeyUp={onEndInteraction}
              onBlur={onEndInteraction}
              className="studio-slider w-full"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sticker-opacity" className="font-medium text-[#FAFAFA]">
                Opacity
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                {Math.round((selectedSticker.opacity ?? 1) * 100)}%
              </span>
            </div>
            <input
              id="sticker-opacity"
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={selectedSticker.opacity ?? 1}
              onPointerDown={onBeginInteraction}
              onKeyDown={onBeginInteraction}
              onChange={(e) =>
                onUpdateElement(
                  selectedSticker.id,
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

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sticker-rotation" className="font-medium text-[#FAFAFA]">
                Rotation
              </label>
              <span className="font-mono text-[11px] tabular-nums text-[#A78BFA]">
                {Math.round(selectedSticker.rotation || 0)}°
              </span>
            </div>
            <input
              id="sticker-rotation"
              type="range"
              min={-180}
              max={180}
              step={1}
              value={selectedSticker.rotation || 0}
              onPointerDown={onBeginInteraction}
              onKeyDown={onBeginInteraction}
              onChange={(e) =>
                onUpdateElement(
                  selectedSticker.id,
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

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => onDuplicateElement(selectedSticker.id)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#27272A] bg-[#111114] py-2 text-xs font-medium text-[#FAFAFA] hover:bg-[#1E1E24]"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Duplicate</span>
            </button>
            <button
              type="button"
              onClick={() => onDeleteElement(selectedSticker.id)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#27272A] bg-[#111114] py-2 text-xs font-medium text-red-400 hover:border-red-500/40 hover:bg-red-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
