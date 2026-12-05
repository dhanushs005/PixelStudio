import {
  ArrowDown,
  ArrowUp,
  Brush,
  Crop,
  FlipHorizontal2,
  FlipVertical2,
  Layers,
  RotateCcw,
  RotateCw,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Sticker,
  Trash2,
  Type,
} from 'lucide-react';
import { getStickerById } from '../stickers/stickerData.js';

export function ImageInfoPanel({
  originalMeta,
  currentDimensions,
  elements,
  strokesCount,
  onSelectElement,
  onDeleteElement,
  onReorderElement,
  onClearStrokes,
  onApplyTransform,
  onSelectTool,
  onResetAll,
}) {
  const getLayerLabel = (el) => {
    if (el.type === 'text') {
      const text = (el.content || '').trim() || 'Empty Text';
      return text.length > 22 ? `${text.slice(0, 22)}…` : text;
    }
    if (el.type === 'shape') {
      return `Shape • ${el.shapeType.charAt(0).toUpperCase() + el.shapeType.slice(1)}`;
    }
    if (el.type === 'sticker') {
      return getStickerById(el.stickerId)?.name || 'Sticker';
    }
    return 'Layer';
  };

  return (
    <div className="space-y-5">
      {/* Image Details */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Image Information
        </h3>
        <div className="rounded-xl border border-[#27272A] bg-[#111114] p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#A1A1AA]">Dimensions</span>
            <span className="font-medium tabular-nums text-[#FAFAFA]">
              {currentDimensions.width} × {currentDimensions.height} px
            </span>
          </div>
          {originalMeta &&
            (originalMeta.width !== currentDimensions.width ||
              originalMeta.height !== currentDimensions.height) && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#A1A1AA]">Original</span>
                <span className="tabular-nums text-[#A1A1AA]">
                  {originalMeta.width} × {originalMeta.height} px
                </span>
              </div>
            )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#A1A1AA]">Format</span>
            <span className="rounded bg-[#18181B] px-1.5 py-0.5 text-[11px] font-medium text-[#FAFAFA] border border-[#27272A]">
              {originalMeta?.format || 'PNG'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#A1A1AA]">File Size</span>
            <span className="font-medium tabular-nums text-[#FAFAFA]">
              {originalMeta?.sizeLabel || '—'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#A1A1AA]">Source File</span>
            <span
              className="truncate max-w-[145px] text-[#FAFAFA]"
              title={originalMeta?.name}
            >
              {originalMeta?.name || 'Untitled'}
            </span>
          </div>
        </div>
      </section>

      {/* Quick Transforms */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Transform Canvas
        </h3>
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => onApplyTransform('rotateLeft')}
            title="Rotate Left 90°"
            className="flex flex-col items-center gap-1 rounded-xl border border-[#27272A] bg-[#111114] py-2.5 text-[11px] text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:bg-[#1E1E24] hover:text-[#FAFAFA]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>-90°</span>
          </button>
          <button
            type="button"
            onClick={() => onApplyTransform('rotateRight')}
            title="Rotate Right 90°"
            className="flex flex-col items-center gap-1 rounded-xl border border-[#27272A] bg-[#111114] py-2.5 text-[11px] text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:bg-[#1E1E24] hover:text-[#FAFAFA]"
          >
            <RotateCw className="h-4 w-4" />
            <span>+90°</span>
          </button>
          <button
            type="button"
            onClick={() => onApplyTransform('flipX')}
            title="Flip Horizontal"
            className="flex flex-col items-center gap-1 rounded-xl border border-[#27272A] bg-[#111114] py-2.5 text-[11px] text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:bg-[#1E1E24] hover:text-[#FAFAFA]"
          >
            <FlipHorizontal2 className="h-4 w-4" />
            <span>Flip H</span>
          </button>
          <button
            type="button"
            onClick={() => onApplyTransform('flipY')}
            title="Flip Vertical"
            className="flex flex-col items-center gap-1 rounded-xl border border-[#27272A] bg-[#111114] py-2.5 text-[11px] text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:bg-[#1E1E24] hover:text-[#FAFAFA]"
          >
            <FlipVertical2 className="h-4 w-4" />
            <span>Flip V</span>
          </button>
        </div>
      </section>

      {/* Active Layers */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            <Layers className="h-3.5 w-3.5" />
            <span>Layers ({elements.length + (strokesCount > 0 ? 1 : 0)})</span>
          </h3>
        </div>

        {elements.length === 0 && strokesCount === 0 ? (
          <div className="rounded-xl border border-dashed border-[#27272A] bg-[#111114]/60 p-3 text-center text-xs text-[#A1A1AA]">
            No overlay layers yet. Add text, shapes, stickers, or drawings from the toolbar.
          </div>
        ) : (
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
            {strokesCount > 0 && (
              <div className="flex items-center justify-between rounded-lg border border-[#27272A] bg-[#111114] px-2.5 py-2 text-xs">
                <button
                  type="button"
                  onClick={() => onSelectTool('draw')}
                  className="flex items-center gap-2 text-left text-[#FAFAFA] hover:text-[#A78BFA]"
                >
                  <Brush className="h-3.5 w-3.5 text-[#A78BFA]" />
                  <span>Freehand Drawing ({strokesCount})</span>
                </button>
                <button
                  type="button"
                  onClick={onClearStrokes}
                  title="Clear drawings"
                  className="rounded p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {[...elements].reverse().map((el, revIdx) => {
              const actualIdx = elements.length - 1 - revIdx;
              return (
                <div
                  key={el.id}
                  className="flex items-center justify-between gap-1 rounded-lg border border-[#27272A] bg-[#111114] px-2.5 py-1.5 text-xs hover:border-[#3F3F46]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectElement(el.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left text-[#FAFAFA] hover:text-[#A78BFA]"
                  >
                    {el.type === 'text' && <Type className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" />}
                    {el.type === 'shape' && <Shapes className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" />}
                    {el.type === 'sticker' && <Sticker className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" />}
                    <span className="truncate">{getLayerLabel(el)}</span>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={actualIdx === elements.length - 1}
                      onClick={() => onReorderElement(el.id, 'forward')}
                      title="Bring forward"
                      className="rounded p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={actualIdx === 0}
                      onClick={() => onReorderElement(el.id, 'backward')}
                      title="Send backward"
                      className="rounded p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteElement(el.id)}
                      title="Delete layer"
                      className="rounded p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-red-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Editing Actions */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'crop', label: 'Crop Image', icon: Crop },
            { id: 'filters', label: 'Apply Filter', icon: Sparkles },
            { id: 'adjustments', label: 'Adjust Light', icon: SlidersHorizontal },
            { id: 'text', label: 'Add Text', icon: Type },
            { id: 'shapes', label: 'Add Shape', icon: Shapes },
            { id: 'draw', label: 'Draw', icon: Brush },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => onSelectTool(action.id)}
                className="flex items-center gap-2 rounded-xl border border-[#27272A] bg-[#111114] px-3 py-2 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-[#8B5CF6]/60 hover:bg-[#1E1E24]"
              >
                <Icon className="h-3.5 w-3.5 text-[#A78BFA]" />
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="w-full rounded-xl border border-[#27272A] bg-[#111114] py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
        >
          Reset All Edits
        </button>
      </section>
    </div>
  );
}
