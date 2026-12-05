import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Maximize2,
  SlidersHorizontal,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  drawSingleStroke,
  MAX_LIVE_CANVAS_DIMENSION,
  renderPhotoLayer,
  renderStrokesLayer,
} from '../utils/canvasUtils.js';
import { clamp } from '../utils/imageUtils.js';
import { CropOverlay } from '../features/crop/CropOverlay.jsx';
import { InteractiveLayers } from '../features/canvas/InteractiveLayers.jsx';

export function CanvasWorkspace({
  doc,
  loadedImage,
  currentDimensions,
  activeTool,
  selectedElementId,
  editingTextId,
  effectiveScale,
  zoomPercent,
  panOffset,
  showCheckerboard,
  drawSettings,
  cropState,
  isPanelOpenMobile,
  onOpenMobilePanel,
  onFitScaleChange,
  onPanChange,
  onZoomIn,
  onZoomOut,
  onZoomFit,
  onSelectElement,
  onStartEditText,
  onEndEditText,
  onUpdateElement,
  onDuplicateSelected,
  onDeleteSelected,
  onBeginInteraction,
  onEndInteraction,
  onAddStroke,
  onFileDrop,
}) {
  const viewportRef = useRef(null);
  const photoCanvasRef = useRef(null);
  const drawingCanvasRef = useRef(null);
  const activeStrokeRef = useRef(null);
  const isDrawingRef = useRef(false);

  const [isDragOverFile, setIsDragOverFile] = useState(false);
  const [spacePressed, setSpacePressed] = useState(false);
  const [brushCursor, setBrushCursor] = useState(null);

  const isCropMode = activeTool === 'crop';
  const isDrawMode = activeTool === 'draw';

  // Compute working resolution for live canvas (full-res up to 1920px, scaled proportionally above)
  const previewScale = useMemo(() => {
    const maxDim = Math.max(currentDimensions.width, currentDimensions.height, 1);
    return Math.min(1, MAX_LIVE_CANVAS_DIMENSION / maxDim);
  }, [currentDimensions.height, currentDimensions.width]);

  const liveCanvasW = Math.max(1, Math.round(currentDimensions.width * previewScale));
  const liveCanvasH = Math.max(1, Math.round(currentDimensions.height * previewScale));

  // Observe workspace viewport to compute Fit-to-Screen scale automatically
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !currentDimensions.width || !currentDimensions.height) return;

    const updateFit = () => {
      const rect = el.getBoundingClientRect();
      const padX = window.innerWidth < 640 ? 28 : 64;
      const padY = window.innerWidth < 640 ? 28 : 64;
      const availW = Math.max(120, rect.width - padX);
      const availH = Math.max(120, rect.height - padY);
      const scale = Math.min(
        availW / currentDimensions.width,
        availH / currentDimensions.height,
        1.5
      );
      onFitScaleChange(Math.max(0.05, Number(scale.toFixed(4))));
    };

    updateFit();
    const ro = new ResizeObserver(updateFit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [currentDimensions.height, currentDimensions.width, onFitScaleChange]);

  // Track Spacebar for quick canvas pan
  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.code === 'Space' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        setSpacePressed(true);
      }
    };
    const onKeyUp = (e) => {
      if (e.code === 'Space') setSpacePressed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Render photo layer onto HTML Canvas whenever image, transform, filter, or adjustments change
  useEffect(() => {
    if (isCropMode || !photoCanvasRef.current || !loadedImage || !doc) return;
    const canvas = photoCanvasRef.current;
    if (canvas.width !== liveCanvasW) canvas.width = liveCanvasW;
    if (canvas.height !== liveCanvasH) canvas.height = liveCanvasH;
    const ctx = canvas.getContext('2d');
    renderPhotoLayer(ctx, loadedImage, liveCanvasW, liveCanvasH, {
      transform: doc.transform,
      filterId: doc.filter,
      adjustments: doc.adjustments,
      blurScale: previewScale,
    });
  }, [
    isCropMode,
    loadedImage,
    doc,
    liveCanvasW,
    liveCanvasH,
    previewScale,
  ]);

  const docStrokes = doc?.strokes;

  // Render committed drawing strokes onto the dedicated transparent drawing canvas
  useEffect(() => {
    if (isCropMode || !drawingCanvasRef.current || !docStrokes) return;
    const canvas = drawingCanvasRef.current;
    if (canvas.width !== liveCanvasW) canvas.width = liveCanvasW;
    if (canvas.height !== liveCanvasH) canvas.height = liveCanvasH;
    const ctx = canvas.getContext('2d');
    renderStrokesLayer(ctx, docStrokes, previewScale);
  }, [isCropMode, docStrokes, liveCanvasW, liveCanvasH, previewScale]);

  const toDocCoords = (clientX, clientY) => {
    const stageEl = drawingCanvasRef.current;
    if (!stageEl) return { x: 0, y: 0 };
    const rect = stageEl.getBoundingClientRect();
    return {
      x: clamp(((clientX - rect.left) / rect.width) * currentDimensions.width, 0, currentDimensions.width),
      y: clamp(((clientY - rect.top) / rect.height) * currentDimensions.height, 0, currentDimensions.height),
    };
  };

  // Pan workspace by dragging background or image when in Select / non-draw mode
  const handleWorkspacePointerDown = (e) => {
    if (isCropMode || isDrawMode) return;
    if (e.button !== 0 && e.button !== 1) return;

    // Deselect any active layer or finish inline text editing when clicking background
    if (editingTextId) {
      onEndEditText();
      onEndInteraction();
    }
    if (selectedElementId) {
      onSelectElement(null);
    }

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startPan = { ...panOffset };

    const onPointerMove = (moveEvt) => {
      onPanChange({
        x: startPan.x + (moveEvt.clientX - startClientX),
        y: startPan.y + (moveEvt.clientY - startClientY),
      });
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Freehand drawing handlers
  const handleDrawPointerDown = (e) => {
    if (!isDrawMode || e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);

    const pt = toDocCoords(e.clientX, e.clientY);
    isDrawingRef.current = true;
    activeStrokeRef.current = {
      tool: drawSettings.mode,
      color: drawSettings.color,
      size: drawSettings.size,
      opacity: drawSettings.opacity,
      points: [pt],
    };

    const canvas = drawingCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      drawSingleStroke(ctx, activeStrokeRef.current, previewScale);
    }
  };

  const handleDrawPointerMove = (e) => {
    if (isDrawMode) {
      const rect = drawingCanvasRef.current?.getBoundingClientRect();
      if (rect) {
        setBrushCursor({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      }
    }

    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const pt = toDocCoords(e.clientX, e.clientY);
    const pts = activeStrokeRef.current.points;
    const last = pts[pts.length - 1];
    if (Math.hypot(pt.x - last.x, pt.y - last.y) < 1.5) return;

    pts.push(pt);
    const canvas = drawingCanvasRef.current;
    if (canvas && doc) {
      const ctx = canvas.getContext('2d');
      renderStrokesLayer(ctx, doc.strokes, previewScale);
      drawSingleStroke(ctx, activeStrokeRef.current, previewScale);
    }
  };

  const handleDrawPointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const completed = activeStrokeRef.current;
    activeStrokeRef.current = null;
    if (completed && completed.points.length > 0) {
      onAddStroke(completed);
    }
  };

  const handleWheel = (e) => {
    if (isCropMode) return;
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      if (e.deltaY < 0) {
        onZoomIn();
      } else {
        onZoomOut();
      }
    }
  };

  const displayW = Math.max(1, currentDimensions.width * effectiveScale);
  const displayH = Math.max(1, currentDimensions.height * effectiveScale);

  return (
    <main
      ref={viewportRef}
      onWheel={handleWheel}
      onPointerDown={handleWorkspacePointerDown}
      onDragEnter={(e) => {
        if (e.dataTransfer?.types?.includes('Files')) {
          e.preventDefault();
          setIsDragOverFile(true);
        }
      }}
      onDragOver={(e) => {
        if (e.dataTransfer?.types?.includes('Files')) {
          e.preventDefault();
          setIsDragOverFile(true);
        }
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsDragOverFile(false);
        }
      }}
      onDrop={(e) => {
        if (e.dataTransfer?.files?.length) {
          e.preventDefault();
          setIsDragOverFile(false);
          onFileDrop(e.dataTransfer.files[0]);
        }
      }}
      style={{ touchAction: isCropMode || isDrawMode ? 'none' : 'pan-x pan-y' }}
      className={`relative flex flex-1 items-center justify-center overflow-hidden workspace-grid-bg select-none ${
        spacePressed || (!isDrawMode && !isCropMode) ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      {/* Mobile floating zoom + quick actions bar (thumb-reachable at bottom of workspace) */}
      {!isCropMode && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute inset-x-2.5 bottom-2.5 z-20 flex md:hidden items-center justify-between gap-2 pointer-events-none"
        >
          <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-[#27272A] bg-[#18181B]/90 px-2 py-1 text-[10px] font-medium tabular-nums text-[#A1A1AA] backdrop-blur-sm">
            <span className="text-[#FAFAFA] mr-1">
              {currentDimensions.width}×{currentDimensions.height}
            </span>
            <button
              type="button"
              onClick={onZoomOut}
              aria-label="Mobile zoom out"
              className="rounded p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
            >
              <ZoomOut className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={onZoomFit}
              title="Fit to screen"
              className="flex items-center gap-0.5 rounded px-1 py-0.5 text-[#FAFAFA] hover:bg-[#27272A]"
            >
              <Maximize2 className="h-2.5 w-2.5 text-[#A78BFA]" />
              <span>{zoomPercent}%</span>
            </button>
            <button
              type="button"
              onClick={onZoomIn}
              aria-label="Mobile zoom in"
              className="rounded p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
            >
              <ZoomIn className="h-3 w-3" />
            </button>
          </div>

          <div className="pointer-events-auto flex items-center gap-1">
            {selectedElementId && !isDrawMode && (
              <div className="flex items-center gap-0.5 rounded-xl border border-[#27272A] bg-[#18181B]/90 p-0.5 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={onDuplicateSelected}
                  aria-label="Duplicate selected layer"
                  className="rounded-lg p-1.5 text-[#FAFAFA] hover:bg-[#27272A]"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onDeleteSelected}
                  aria-label="Delete selected layer"
                  className="rounded-lg p-1.5 text-red-400 hover:bg-[#27272A]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {!isPanelOpenMobile && (
              <button
                type="button"
                onClick={onOpenMobilePanel}
                className="flex items-center gap-1.5 rounded-xl border border-[#8B5CF6]/60 bg-[#18181B]/95 px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA] shadow-lg backdrop-blur-sm hover:bg-[#27272A]"
              >
                <SlidersHorizontal className="h-3 w-3 text-[#A78BFA]" />
                <span>
                  {isDrawMode
                    ? 'Brush'
                    : selectedElementId
                      ? 'Edit Layer'
                      : 'Options'}
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {isCropMode ? (
        <CropOverlay
          doc={doc}
          aspectId={cropState.aspectId}
          zoom={cropState.zoom}
          rotation={cropState.rotation}
          onZoomChange={cropState.setZoom}
          onRotationChange={cropState.setRotation}
          onCropCompletePixels={cropState.setCroppedAreaPixels}
          onOrientedSourceReady={cropState.setOrientedSourceUrl}
          onApply={cropState.apply}
          onCancel={cropState.cancel}
          isApplying={cropState.isApplying}
        />
      ) : (
        <div
          style={{
            width: displayW,
            height: displayH,
            transform: `translate(${panOffset.x}px, ${panOffset.y}px)`,
          }}
          className={`relative shrink-0 shadow-[0_20px_60px_rgba(0,0,0,0.65)] ring-1 ring-[#27272A] ${
            showCheckerboard ? 'checkerboard-bg' : 'bg-[#111114]'
          }`}
        >
          {/* Photo Canvas Layer */}
          <canvas
            ref={photoCanvasRef}
            className="block h-full w-full pointer-events-none"
          />

          {/* Drawing Strokes Canvas Layer */}
          <canvas
            ref={drawingCanvasRef}
            onPointerDown={handleDrawPointerDown}
            onPointerMove={handleDrawPointerMove}
            onPointerUp={handleDrawPointerUp}
            onPointerCancel={handleDrawPointerUp}
            onPointerLeave={() => setBrushCursor(null)}
            style={{
              touchAction: isDrawMode ? 'none' : 'auto',
              cursor: isDrawMode ? 'none' : 'inherit',
            }}
            className={`absolute inset-0 h-full w-full ${
              isDrawMode ? 'pointer-events-auto z-20' : 'pointer-events-none'
            }`}
          />

          {/* Custom Brush Cursor Ring */}
          {isDrawMode && brushCursor && (
            <div
              style={{
                left: brushCursor.x,
                top: brushCursor.y,
                width: Math.max(4, drawSettings.size * effectiveScale),
                height: Math.max(4, drawSettings.size * effectiveScale),
                borderColor:
                  drawSettings.mode === 'eraser' ? '#FAFAFA' : drawSettings.color,
              }}
              className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
            />
          )}

          {/* Interactive Vector / Text / Sticker Layer */}
          <div
            style={{
              width: currentDimensions.width,
              height: currentDimensions.height,
              transform: `scale(${effectiveScale})`,
              transformOrigin: '0 0',
            }}
            className="pointer-events-none absolute left-0 top-0 z-10"
          >
            <InteractiveLayers
              elements={doc.elements}
              selectedElementId={selectedElementId}
              editingTextId={editingTextId}
              effectiveScale={effectiveScale}
              interactive={!isDrawMode && !spacePressed}
              onSelectElement={onSelectElement}
              onStartEditText={onStartEditText}
              onEndEditText={onEndEditText}
              onUpdateElement={onUpdateElement}
              onBeginInteraction={onBeginInteraction}
              onEndInteraction={onEndInteraction}
            />
          </div>
        </div>
      )}

      {/* Drag-and-drop replace overlay */}
      {isDragOverFile && (
        <div className="pointer-events-none absolute inset-3 z-40 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#8B5CF6] bg-[#09090B]/85 backdrop-blur-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#8B5CF6]/20 text-[#A78BFA] mb-2">
            <Upload className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-[#FAFAFA]">
            Drop image to replace canvas
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Supports PNG, JPG, JPEG, and WEBP
          </p>
        </div>
      )}
    </main>
  );
}
