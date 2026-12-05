import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ChevronDown, X } from 'lucide-react';
import { AdjustmentsPanel } from '../features/adjustments/AdjustmentsPanel.jsx';
import { ImageInfoPanel } from '../features/canvas/ImageInfoPanel.jsx';
import { UploadPanel } from '../features/canvas/UploadPanel.jsx';
import { CropPanel } from '../features/crop/CropPanel.jsx';
import { DrawPanel } from '../features/draw/DrawPanel.jsx';
import { FiltersPanel } from '../features/filters/FiltersPanel.jsx';
import { ShapesPanel } from '../features/shapes/ShapesPanel.jsx';
import { StickersPanel } from '../features/stickers/StickersPanel.jsx';
import { TextPanel } from '../features/text/TextPanel.jsx';

const TOOL_TITLES = {
  select: 'Properties',
  upload: 'Upload & Source',
  crop: 'Crop & Straighten',
  filters: 'Filters',
  adjustments: 'Adjustments',
  text: 'Typography',
  shapes: 'Shapes',
  stickers: 'Stickers',
  draw: 'Freehand Draw',
};

function getViewportKind() {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth >= 1024) return 'desktop';
  if (window.innerWidth >= 768) return 'tablet';
  return 'mobile';
}

export function PropertiesPanel({
  activeTool,
  doc,
  originalMeta,
  currentDimensions,
  filterThumbnails,
  selectedElement,
  isLoadingImage,
  cropState,
  drawSettings,
  setDrawSettings,
  isOpenMobile,
  onCloseMobile,
  onSelectTool,
  onSelectElement,
  onClearSelection,
  onFileSelect,
  onSelectSample,
  onCloseProject,
  onSetFilter,
  onPreviewAdjustment,
  onCommitAdjustmentSingle,
  onResetAdjustments,
  onBeginInteraction,
  onEndInteraction,
  onApplyTransform,
  onResetAll,
  onAddText,
  onAddShape,
  onAddSticker,
  onUpdateElement,
  onDeleteElement,
  onDuplicateElement,
  onReorderElement,
  onClearStrokes,
}) {
  const [viewportKind, setViewportKind] = useState(getViewportKind);

  useEffect(() => {
    const updateKind = () => setViewportKind(getViewportKind());
    window.addEventListener('resize', updateKind);
    return () => window.removeEventListener('resize', updateKind);
  }, []);

  const effectiveView =
    activeTool === 'select' && selectedElement
      ? selectedElement.type === 'text'
        ? 'text'
        : selectedElement.type === 'shape'
          ? 'shapes'
          : 'stickers'
      : activeTool;

  const panelTitle =
    activeTool === 'select' && selectedElement
      ? `Edit ${selectedElement.type.charAt(0).toUpperCase() + selectedElement.type.slice(1)}`
      : TOOL_TITLES[activeTool] || 'Properties';

  const renderPanelContent = () => {
    if (!doc) {
      return (
        <UploadPanel
          onFileSelect={onFileSelect}
          onSelectSample={onSelectSample}
          onCloseProject={onCloseProject}
          isLoading={isLoadingImage}
          originalMeta={originalMeta}
        />
      );
    }

    switch (effectiveView) {
      case 'upload':
        return (
          <UploadPanel
            onFileSelect={onFileSelect}
            onSelectSample={onSelectSample}
            onCloseProject={onCloseProject}
            isLoading={isLoadingImage}
            originalMeta={originalMeta}
          />
        );
      case 'crop':
        return (
          <CropPanel
            aspectId={cropState.aspectId}
            onAspectChange={cropState.setAspectId}
            cropZoom={cropState.zoom}
            onCropZoomChange={cropState.setZoom}
            cropRotation={cropState.rotation}
            onCropRotationChange={cropState.setRotation}
            croppedAreaPixels={cropState.croppedAreaPixels}
            onApply={cropState.apply}
            onCancel={cropState.cancel}
            isApplying={cropState.isApplying}
          />
        );
      case 'filters':
        return (
          <FiltersPanel
            activeFilter={doc.filter}
            thumbnails={filterThumbnails}
            onSelectFilter={onSetFilter}
          />
        );
      case 'adjustments':
        return (
          <AdjustmentsPanel
            adjustments={doc.adjustments}
            onPreviewChange={onPreviewAdjustment}
            onCommitSingle={onCommitAdjustmentSingle}
            onBeginInteraction={onBeginInteraction}
            onEndInteraction={onEndInteraction}
            onResetAll={onResetAdjustments}
          />
        );
      case 'text':
        return (
          <TextPanel
            selectedText={selectedElement?.type === 'text' ? selectedElement : null}
            onAddText={onAddText}
            onUpdateElement={onUpdateElement}
            onDeleteElement={onDeleteElement}
            onDuplicateElement={onDuplicateElement}
            onBeginInteraction={onBeginInteraction}
            onEndInteraction={onEndInteraction}
          />
        );
      case 'shapes':
        return (
          <ShapesPanel
            selectedShape={selectedElement?.type === 'shape' ? selectedElement : null}
            onAddShape={onAddShape}
            onUpdateElement={onUpdateElement}
            onDeleteElement={onDeleteElement}
            onDuplicateElement={onDuplicateElement}
            onBeginInteraction={onBeginInteraction}
            onEndInteraction={onEndInteraction}
          />
        );
      case 'stickers':
        return (
          <StickersPanel
            selectedSticker={
              selectedElement?.type === 'sticker' ? selectedElement : null
            }
            onAddSticker={onAddSticker}
            onUpdateElement={onUpdateElement}
            onDeleteElement={onDeleteElement}
            onDuplicateElement={onDuplicateElement}
            onBeginInteraction={onBeginInteraction}
            onEndInteraction={onEndInteraction}
          />
        );
      case 'draw':
        return (
          <DrawPanel
            drawSettings={drawSettings}
            onChangeDrawSettings={setDrawSettings}
            strokesCount={doc.strokes.length}
            onClearDrawing={onClearStrokes}
          />
        );
      case 'select':
      default:
        return (
          <ImageInfoPanel
            originalMeta={originalMeta}
            currentDimensions={currentDimensions}
            elements={doc.elements}
            strokesCount={doc.strokes.length}
            onSelectElement={onSelectElement}
            onDeleteElement={onDeleteElement}
            onReorderElement={onReorderElement}
            onClearStrokes={onClearStrokes}
            onApplyTransform={onApplyTransform}
            onSelectTool={onSelectTool}
            onResetAll={onResetAll}
          />
        );
    }
  };

  const panelBody = (
    <div className="flex h-full flex-col bg-[#18181B]">
      <div className="flex h-11 md:h-12 shrink-0 items-center justify-between border-b border-[#27272A] px-3.5 md:px-4">
        <div className="flex items-center gap-2 min-w-0">
          {activeTool === 'select' && selectedElement && (
            <button
              type="button"
              onClick={onClearSelection}
              title="Back to Image Info"
              aria-label="Back to Image Info"
              className="rounded-md p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          )}
          <h2 className="truncate text-xs sm:text-sm font-semibold text-[#FAFAFA]">
            {panelTitle}
          </h2>
        </div>

        {viewportKind === 'mobile' && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close properties panel"
            className="inline-flex items-center gap-1 rounded-lg border border-[#27272A] bg-[#111114] px-2.5 py-1 text-[11px] font-medium text-[#A1A1AA] hover:text-[#FAFAFA]"
          >
            <ChevronDown className="h-3.5 w-3.5" />
            <span>Hide</span>
          </button>
        )}

        {viewportKind === 'tablet' && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close properties panel"
            className="flex rounded-md p-1 text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#FAFAFA]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 md:p-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${effectiveView}-${selectedElement?.id || 'none'}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
          >
            {renderPanelContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );

  // Desktop (>= 1024px): Static right sidebar
  if (viewportKind === 'desktop') {
    return (
      <aside
        aria-label="Properties panel"
        className="w-[300px] shrink-0 border-l border-[#27272A] bg-[#18181B]"
      >
        {panelBody}
      </aside>
    );
  }

  // Mobile (< 768px): Non-blocking in-flow bottom sheet so the live canvas stays visible above it
  if (viewportKind === 'mobile') {
    return (
      <AnimatePresence initial={false}>
        {isOpenMobile && (
          <motion.section
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: '38dvh', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            aria-label="Mobile properties panel"
            className="min-h-[210px] max-h-[340px] shrink-0 overflow-hidden border-t border-[#27272A] bg-[#18181B]"
          >
            {panelBody}
          </motion.section>
        )}
      </AnimatePresence>
    );
  }

  // Tablet (768px - 1023px): Slide-over right drawer
  return (
    <AnimatePresence>
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            aria-label="Mobile properties panel"
            className="relative z-10 h-full w-[min(320px,88vw)] border-l border-[#27272A] bg-[#18181B] shadow-2xl"
          >
            {panelBody}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
