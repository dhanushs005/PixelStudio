import {
  FlipHorizontal2,
  FlipVertical2,
  Maximize2,
  RotateCcw,
  RotateCw,
} from 'lucide-react';

export function BottomBar({
  dimensions,
  zoomPercent,
  activeTool,
  selectedElement,
  onZoomFit,
  onApplyTransform,
  onResetAll,
}) {
  const statusLabel = selectedElement
    ? `Selected: ${selectedElement.type.charAt(0).toUpperCase() + selectedElement.type.slice(1)}`
    : `Tool: ${activeTool.charAt(0).toUpperCase() + activeTool.slice(1)}`;

  return (
    <footer className="hidden md:flex h-8 shrink-0 items-center justify-between border-t border-[#27272A] bg-[#111114] px-3 text-[11px] text-[#A1A1AA]">
      <div className="flex items-center gap-3">
        <span className="tabular-nums font-medium text-[#FAFAFA]">
          {dimensions.width} × {dimensions.height} px
        </span>
        <span className="h-3 w-px bg-[#27272A]" />
        <button
          type="button"
          onClick={onZoomFit}
          title="Fit canvas to viewport"
          className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-[#18181B] hover:text-[#FAFAFA] tabular-nums"
        >
          <Maximize2 className="h-3 w-3" />
          <span>{zoomPercent}%</span>
        </button>
        <span className="h-3 w-px bg-[#27272A]" />
        <span>{statusLabel}</span>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onApplyTransform('rotateLeft')}
          title="Rotate Left 90° ([)"
          aria-label="Rotate Left 90 degrees"
          className="rounded p-1 hover:bg-[#18181B] hover:text-[#FAFAFA]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onApplyTransform('rotateRight')}
          title="Rotate Right 90° (])"
          aria-label="Rotate Right 90 degrees"
          className="rounded p-1 hover:bg-[#18181B] hover:text-[#FAFAFA]"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onApplyTransform('flipX')}
          title="Flip Horizontal"
          aria-label="Flip Horizontal"
          className="rounded p-1 hover:bg-[#18181B] hover:text-[#FAFAFA]"
        >
          <FlipHorizontal2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onApplyTransform('flipY')}
          title="Flip Vertical"
          aria-label="Flip Vertical"
          className="rounded p-1 hover:bg-[#18181B] hover:text-[#FAFAFA]"
        >
          <FlipVertical2 className="h-3.5 w-3.5" />
        </button>
        <span className="mx-1 h-3 w-px bg-[#27272A]" />
        <button
          type="button"
          onClick={onResetAll}
          className="rounded px-2 py-0.5 text-[11px] font-medium text-[#A1A1AA] hover:bg-[#18181B] hover:text-[#FAFAFA]"
        >
          Reset
        </button>
      </div>
    </footer>
  );
}
