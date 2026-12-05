import { useCallback, useEffect, useRef, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { BottomBar } from './components/BottomBar.jsx';
import { CanvasWorkspace } from './components/CanvasWorkspace.jsx';
import { ExportModal } from './components/ExportModal.jsx';
import { Header } from './components/Header.jsx';
import { HelpModal } from './components/HelpModal.jsx';
import { PropertiesPanel } from './components/PropertiesPanel.jsx';
import { Toolbar } from './components/Toolbar.jsx';
import { UploadScreen } from './components/UploadScreen.jsx';
import { useImageEditor } from './hooks/useImageEditor.js';
import { getCroppedImageResult } from './utils/canvasUtils.js';

export function App() {
  const editor = useImageEditor();
  const globalFileInputRef = useRef(null);

  const [isExportOpen, setIsExportOpen] = useState(false);
  const [helpMode, setHelpMode] = useState(null); // 'shortcuts' | 'about' | null
  const [isPanelOpenMobile, setIsPanelOpenMobile] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Crop workflow state
  const [cropAspectId, setCropAspectId] = useState('free');
  const [cropZoom, setCropZoom] = useState(1);
  const [cropRotation, setCropRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [cropOrientedSourceUrl, setCropOrientedSourceUrl] = useState(null);
  const [isApplyingCrop, setIsApplyingCrop] = useState(false);

  const hasImage = Boolean(editor.doc);
  const zoomPercent = Math.round(editor.effectiveScale * 100);

  const handleSelectTool = useCallback(
    (toolId) => {
      if (!hasImage && toolId !== 'upload') return;

      if (toolId === 'crop') {
        setCropAspectId('free');
        setCropZoom(1);
        setCropRotation(0);
        setCroppedAreaPixels(null);
      }

      const wasSameTool = editor.activeTool === toolId;
      editor.selectTool(toolId);

      // On mobile/tablet (< 1024px), open the compact bottom sheet or drawer for editing tools
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        if (window.innerWidth < 768) {
          // On phones, bottom sheet stays non-blocking above toolbar so Crop/Draw/Filters/etc. are all 1-tap usable
          if (toolId === 'select') {
            setIsPanelOpenMobile((prev) => (wasSameTool ? !prev : false));
          } else {
            setIsPanelOpenMobile(!wasSameTool);
          }
        } else if (toolId !== 'select' && toolId !== 'draw' && toolId !== 'crop') {
          setIsPanelOpenMobile(true);
        }
      }
    },
    [editor, hasImage]
  );

  const handleTriggerUpload = useCallback(() => {
    globalFileInputRef.current?.click();
  }, []);

  const handleApplyCrop = useCallback(async () => {
    const srcUrl = cropOrientedSourceUrl || editor.doc?.source;
    if (!srcUrl || !croppedAreaPixels) return;

    setIsApplyingCrop(true);
    try {
      const result = await getCroppedImageResult(
        srcUrl,
        croppedAreaPixels,
        cropRotation
      );
      editor.applyCrop(result, croppedAreaPixels, cropRotation);
      setIsPanelOpenMobile(false);
    } catch (err) {
      toast.error(err.message || 'Failed to crop image.');
    } finally {
      setIsApplyingCrop(false);
    }
  }, [cropOrientedSourceUrl, cropRotation, croppedAreaPixels, editor]);

  const handleCancelCrop = useCallback(() => {
    editor.setActiveTool('select');
    setIsPanelOpenMobile(false);
  }, [editor]);

  const handleSelectElementOnCanvas = useCallback(
    (elementId) => {
      editor.setSelectedElementId(elementId);
      if (
        elementId &&
        editor.activeTool !== 'select' &&
        editor.activeTool !== 'text' &&
        editor.activeTool !== 'shapes' &&
        editor.activeTool !== 'stickers'
      ) {
        editor.setActiveTool('select');
      }
    },
    [editor]
  );

  const handleAddText = useCallback(
    (overrides) => {
      const id = editor.addTextLayer(overrides);
      if (id && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setIsPanelOpenMobile(false);
      }
      return id;
    },
    [editor]
  );

  const handleAddShape = useCallback(
    (shapeType) => {
      const id = editor.addShapeLayer(shapeType);
      if (id && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setIsPanelOpenMobile(false);
      }
      return id;
    },
    [editor]
  );

  const handleAddSticker = useCallback(
    (stickerId) => {
      const id = editor.addStickerLayer(stickerId);
      if (id && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setIsPanelOpenMobile(false);
      }
      return id;
    },
    [editor]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const activeTag = document.activeElement?.tagName;
      const isTyping =
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT' ||
        document.activeElement?.isContentEditable;

      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        handleTriggerUpload();
        return;
      }

      if (mod && e.key.toLowerCase() === 'e') {
        if (hasImage) {
          e.preventDefault();
          setIsExportOpen(true);
        }
        return;
      }

      if (isTyping) return;

      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          editor.redo();
        } else {
          editor.undo();
        }
        return;
      }

      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        editor.redo();
        return;
      }

      if (!hasImage) return;

      if (mod && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        editor.zoomIn();
        return;
      }
      if (mod && e.key === '-') {
        e.preventDefault();
        editor.zoomOut();
        return;
      }
      if (mod && e.key === '0') {
        e.preventDefault();
        editor.zoomToFit();
        return;
      }
      if (mod && e.key === '1') {
        e.preventDefault();
        editor.zoomToActual();
        return;
      }
      if (mod && e.key.toLowerCase() === 'd' && editor.selectedElementId) {
        e.preventDefault();
        editor.duplicateElement(editor.selectedElementId);
        return;
      }

      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        editor.selectedElementId &&
        editor.activeTool !== 'crop'
      ) {
        e.preventDefault();
        editor.deleteElement(editor.selectedElementId);
        return;
      }

      if (e.key === 'Escape') {
        if (editor.activeTool === 'crop') {
          handleCancelCrop();
        } else if (editor.selectedElementId) {
          editor.setSelectedElementId(null);
        }
        return;
      }

      if (mod || e.altKey) return;

      if (e.key === '[') {
        editor.applyTransform('rotateLeft');
      } else if (e.key === ']') {
        editor.applyTransform('rotateRight');
      } else if (e.key === '?') {
        setHelpMode('shortcuts');
      } else {
        const keyMap = {
          v: 'select',
          u: 'upload',
          c: 'crop',
          f: 'filters',
          a: 'adjustments',
          t: 'text',
          s: 'shapes',
          k: 'stickers',
          b: 'draw',
        };
        const mapped = keyMap[e.key.toLowerCase()];
        if (mapped) {
          handleSelectTool(mapped);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editor, handleCancelCrop, handleSelectTool, handleTriggerUpload, hasImage]);

  const cropState = {
    aspectId: cropAspectId,
    setAspectId: setCropAspectId,
    zoom: cropZoom,
    setZoom: setCropZoom,
    rotation: cropRotation,
    setRotation: setCropRotation,
    croppedAreaPixels,
    setCroppedAreaPixels,
    setOrientedSourceUrl: setCropOrientedSourceUrl,
    apply: handleApplyCrop,
    cancel: handleCancelCrop,
    isApplying: isApplyingCrop,
  };

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#09090B] text-[#FAFAFA]">
      <Toaster
        position={isMobileViewport ? 'top-center' : 'bottom-right'}
        containerStyle={
          isMobileViewport ? { top: 68, pointerEvents: 'none' } : undefined
        }
        toastOptions={{
          duration: 2400,
          style: {
            background: '#18181B',
            color: '#FAFAFA',
            border: '1px solid #27272A',
            fontSize: '12px',
            borderRadius: '12px',
            pointerEvents: 'none',
          },
          success: {
            iconTheme: {
              primary: '#8B5CF6',
              secondary: '#FAFAFA',
            },
          },
        }}
      />

      <input
        ref={globalFileInputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) editor.handleImageUpload(file);
          e.target.value = '';
        }}
        className="hidden"
      />

      <Header
        hasImage={hasImage}
        projectName={editor.projectName}
        onProjectNameChange={editor.setProjectName}
        canUndo={editor.canUndo}
        canRedo={editor.canRedo}
        onUndo={editor.undo}
        onRedo={editor.redo}
        zoomPercent={zoomPercent}
        zoomMode={editor.zoomMode}
        onZoomIn={editor.zoomIn}
        onZoomOut={editor.zoomOut}
        onZoomFit={editor.zoomToFit}
        onZoomActual={editor.zoomToActual}
        onSetZoomPercent={editor.setZoomPercentage}
        onTriggerUpload={handleTriggerUpload}
        onOpenExport={() => setIsExportOpen(true)}
        onResetAll={editor.resetAllEdits}
        onCloseProject={editor.closeProject}
        onApplyTransform={editor.applyTransform}
        onClearDrawing={editor.clearStrokes}
        hasStrokes={Boolean(editor.doc?.strokes?.length)}
        selectedElement={editor.selectedElement}
        onDuplicateSelected={() =>
          editor.duplicateElement(editor.selectedElementId)
        }
        onDeleteSelected={() =>
          editor.deleteElement(editor.selectedElementId)
        }
        showCheckerboard={editor.showCheckerboard}
        onToggleCheckerboard={() =>
          editor.setShowCheckerboard((prev) => !prev)
        }
        onOpenHelp={() => setHelpMode('shortcuts')}
        onOpenAbout={() => setHelpMode('about')}
        isPanelOpen={isPanelOpenMobile}
        onTogglePanel={() => setIsPanelOpenMobile((v) => !v)}
      />

      {!hasImage ? (
        <div className="flex-1 min-h-0 overflow-hidden">
          <UploadScreen
            onFileSelect={editor.handleImageUpload}
            onSelectSample={editor.handleLoadSample}
            isLoading={editor.isLoadingImage}
          />
        </div>
      ) : (
        <div className="flex flex-1 min-h-0 flex-col md:flex-row overflow-hidden">
          <Toolbar
            activeTool={editor.activeTool}
            onSelectTool={handleSelectTool}
            disabled={!hasImage}
          />

          <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
            <CanvasWorkspace
              doc={editor.doc}
              loadedImage={editor.loadedImage}
              currentDimensions={editor.currentDimensions}
              activeTool={editor.activeTool}
              selectedElementId={editor.selectedElementId}
              editingTextId={editor.editingTextId}
              effectiveScale={editor.effectiveScale}
              zoomPercent={zoomPercent}
              panOffset={editor.panOffset}
              showCheckerboard={editor.showCheckerboard}
              drawSettings={editor.drawSettings}
              cropState={cropState}
              isPanelOpenMobile={isPanelOpenMobile}
              onOpenMobilePanel={() => setIsPanelOpenMobile(true)}
              onFitScaleChange={editor.setFitScale}
              onPanChange={editor.setPanOffset}
              onZoomIn={editor.zoomIn}
              onZoomOut={editor.zoomOut}
              onZoomFit={editor.zoomToFit}
              onSelectElement={handleSelectElementOnCanvas}
              onStartEditText={editor.setEditingTextId}
              onEndEditText={() => editor.setEditingTextId(null)}
              onUpdateElement={editor.updateElement}
              onDuplicateSelected={() =>
                editor.duplicateElement(editor.selectedElementId)
              }
              onDeleteSelected={() =>
                editor.deleteElement(editor.selectedElementId)
              }
              onBeginInteraction={editor.beginInteraction}
              onEndInteraction={editor.endInteraction}
              onAddStroke={editor.addStroke}
              onFileDrop={editor.handleImageUpload}
            />

            <BottomBar
              dimensions={editor.currentDimensions}
              zoomPercent={zoomPercent}
              activeTool={editor.activeTool}
              selectedElement={editor.selectedElement}
              onZoomFit={editor.zoomToFit}
              onApplyTransform={editor.applyTransform}
              onResetAll={editor.resetAllEdits}
            />
          </div>

          <PropertiesPanel
            activeTool={editor.activeTool}
            doc={editor.doc}
            originalMeta={editor.originalMeta}
            currentDimensions={editor.currentDimensions}
            filterThumbnails={editor.filterThumbnails}
            selectedElement={editor.selectedElement}
            isLoadingImage={editor.isLoadingImage}
            cropState={cropState}
            drawSettings={editor.drawSettings}
            setDrawSettings={editor.setDrawSettings}
            isOpenMobile={isPanelOpenMobile}
            onCloseMobile={() => setIsPanelOpenMobile(false)}
            onSelectTool={handleSelectTool}
            onSelectElement={handleSelectElementOnCanvas}
            onClearSelection={() => editor.setSelectedElementId(null)}
            onFileSelect={editor.handleImageUpload}
            onSelectSample={editor.handleLoadSample}
            onCloseProject={editor.closeProject}
            onSetFilter={editor.setFilter}
            onPreviewAdjustment={editor.previewAdjustment}
            onCommitAdjustmentSingle={editor.commitAdjustmentSingle}
            onResetAdjustments={editor.resetAdjustments}
            onBeginInteraction={editor.beginInteraction}
            onEndInteraction={editor.endInteraction}
            onApplyTransform={editor.applyTransform}
            onResetAll={editor.resetAllEdits}
            onAddText={handleAddText}
            onAddShape={handleAddShape}
            onAddSticker={handleAddSticker}
            onUpdateElement={editor.updateElement}
            onDeleteElement={editor.deleteElement}
            onDuplicateElement={editor.duplicateElement}
            onReorderElement={editor.reorderElement}
            onClearStrokes={editor.clearStrokes}
          />
        </div>
      )}

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        doc={editor.doc}
        projectName={editor.projectName}
        originalMeta={editor.originalMeta}
        currentDimensions={editor.currentDimensions}
      />

      <HelpModal mode={helpMode} onClose={() => setHelpMode(null)} />
    </div>
  );
}

export default App;
