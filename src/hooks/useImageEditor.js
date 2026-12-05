import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  generateFilterThumbnails,
  TEXT_BOX_PADDING,
  TEXT_LINE_HEIGHT,
} from '../utils/canvasUtils.js';
import { DEFAULT_ADJUSTMENTS } from '../utils/filterUtils.js';
import {
  clamp,
  formatFileSize,
  getFormatLabel,
  getProjectNameFromFile,
  getTransformedDimensions,
  loadImageElement,
  validateImageFile,
} from '../utils/imageUtils.js';
import { createSampleImageFile } from '../utils/sampleImages.js';
import { useHistory } from './useHistory.js';

let elementUid = 1;
function createId(prefix) {
  elementUid += 1;
  return `${prefix}-${Date.now().toString(36)}-${elementUid}`;
}

function createInitialDoc(sourceUrl, width, height) {
  return {
    source: sourceUrl,
    width,
    height,
    transform: {
      rotation: 0,
      flipX: false,
      flipY: false,
    },
    filter: 'original',
    adjustments: { ...DEFAULT_ADJUSTMENTS },
    elements: [],
    strokes: [],
  };
}

/**
 * Transform all overlay elements and drawing strokes when the canvas rotates 90 deg or flips.
 */
function transformLayersForCanvasOp(doc, op) {
  const { width: prevW, height: prevH } = getTransformedDimensions(
    doc.width,
    doc.height,
    doc.transform.rotation
  );

  const mapPoint = (pt) => {
    if (op === 'rotateRight') return { x: prevH - pt.y, y: pt.x };
    if (op === 'rotateLeft') return { x: pt.y, y: prevW - pt.x };
    if (op === 'flipX') return { x: prevW - pt.x, y: pt.y };
    if (op === 'flipY') return { x: pt.x, y: prevH - pt.y };
    return pt;
  };

  const nextStrokes = doc.strokes.map((stroke) => ({
    ...stroke,
    points: stroke.points.map(mapPoint),
  }));

  const nextElements = doc.elements.map((el) => {
    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    const mappedCenter = mapPoint({ x: cx, y: cy });

    let nextRotation = el.rotation || 0;
    if (op === 'rotateRight') {
      nextRotation = (nextRotation + 90) % 360;
    } else if (op === 'rotateLeft') {
      nextRotation = (nextRotation - 90 + 360) % 360;
    } else if (op === 'flipX' || op === 'flipY') {
      nextRotation = (360 - nextRotation) % 360;
    }

    return {
      ...el,
      x: mappedCenter.x - el.width / 2,
      y: mappedCenter.y - el.height / 2,
      rotation: nextRotation,
    };
  });

  return { nextStrokes, nextElements };
}

/**
 * Transform overlay elements and strokes when a crop + fine rotation is applied.
 */
function transformLayersForCrop(doc, pixelCrop, cropRotationDeg) {
  const { width: prevW, height: prevH } = getTransformedDimensions(
    doc.width,
    doc.height,
    doc.transform.rotation
  );

  const rad = (cropRotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rotBoxW = Math.abs(cos * prevW) + Math.abs(sin * prevH);
  const rotBoxH = Math.abs(sin * prevW) + Math.abs(cos * prevH);

  const mapPoint = (pt) => {
    if (Math.abs(cropRotationDeg) < 0.01) {
      return { x: pt.x - pixelCrop.x, y: pt.y - pixelCrop.y };
    }
    const dx = pt.x - prevW / 2;
    const dy = pt.y - prevH / 2;
    const rx = dx * cos - dy * sin + rotBoxW / 2;
    const ry = dx * sin + dy * cos + rotBoxH / 2;
    return { x: rx - pixelCrop.x, y: ry - pixelCrop.y };
  };

  const nextStrokes = doc.strokes
    .map((stroke) => ({
      ...stroke,
      points: stroke.points.map(mapPoint),
    }))
    .filter((stroke) =>
      stroke.points.some(
        (pt) =>
          pt.x >= -100 &&
          pt.y >= -100 &&
          pt.x <= pixelCrop.width + 100 &&
          pt.y <= pixelCrop.height + 100
      )
    );

  const nextElements = doc.elements
    .map((el) => {
      const cx = el.x + el.width / 2;
      const cy = el.y + el.height / 2;
      const mapped = mapPoint({ x: cx, y: cy });
      return {
        ...el,
        x: mapped.x - el.width / 2,
        y: mapped.y - el.height / 2,
        rotation: ((el.rotation || 0) + cropRotationDeg + 360) % 360,
      };
    })
    .filter(
      (el) =>
        el.x + el.width > -40 &&
        el.y + el.height > -40 &&
        el.x < pixelCrop.width + 40 &&
        el.y < pixelCrop.height + 40
    );

  return { nextStrokes, nextElements };
}

export function useImageEditor() {
  const {
    state: doc,
    past,
    future,
    canUndo,
    canRedo,
    resetHistory,
    preview,
    commit,
    beginInteraction,
    endInteraction,
    undo: historyUndo,
    redo: historyRedo,
  } = useHistory(null);

  const [originalMeta, setOriginalMeta] = useState(null);
  const [projectName, setProjectName] = useState('Untitled Project');
  const [activeTool, setActiveTool] = useState('select');
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [editingTextId, setEditingTextId] = useState(null);

  const [loadedImageState, setLoadedImageState] = useState({ url: null, img: null });
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  // Viewport & display state
  const [zoomMode, setZoomMode] = useState('fit'); // 'fit' | 'custom'
  const [fitScale, setFitScale] = useState(1);
  const [customScale, setCustomScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [showCheckerboard, setShowCheckerboard] = useState(true);

  // Drawing brush state
  const [drawSettings, setDrawSettings] = useState({
    mode: 'brush', // 'brush' | 'eraser'
    color: '#8B5CF6',
    size: 10,
    opacity: 1,
  });

  // Track all created object URLs so we revoke unused ones without breaking undo/redo
  const managedUrlsRef = useRef(new Set());

  const registerUrl = useCallback((url) => {
    if (url && url.startsWith('blob:')) {
      managedUrlsRef.current.add(url);
    }
  }, []);

  const revokeAllManagedUrls = useCallback(() => {
    managedUrlsRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });
    managedUrlsRef.current.clear();
  }, []);

  // Cleanup URLs that are no longer referenced anywhere in history or originalMeta
  useEffect(() => {
    const activeUrls = new Set();
    if (originalMeta?.url) activeUrls.add(originalMeta.url);
    if (doc?.source) activeUrls.add(doc.source);
    past.forEach((item) => item?.source && activeUrls.add(item.source));
    future.forEach((item) => item?.source && activeUrls.add(item.source));

    managedUrlsRef.current.forEach((url) => {
      if (!activeUrls.has(url)) {
        URL.revokeObjectURL(url);
        managedUrlsRef.current.delete(url);
      }
    });
  }, [doc, past, future, originalMeta]);

  // Revoke all managed URLs on unmount
  useEffect(() => {
    return () => {
      revokeAllManagedUrls();
    };
  }, [revokeAllManagedUrls]);

  // Load cached HTMLImageElement whenever doc.source changes
  useEffect(() => {
    const sourceUrl = doc?.source;
    if (!sourceUrl) return;

    let cancelled = false;
    loadImageElement(sourceUrl)
      .then((img) => {
        if (!cancelled) {
          setLoadedImageState({ url: sourceUrl, img });
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error('Failed to load image resource.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [doc?.source]);

  const loadedImage = useMemo(() => {
    if (!doc?.source) return null;
    return loadedImageState.url === doc.source ? loadedImageState.img : null;
  }, [doc?.source, loadedImageState]);

  const docTransform = doc?.transform;

  // Derive filter preview thumbnails whenever base image or orientation changes
  const filterThumbnails = useMemo(() => {
    if (!loadedImage || !docTransform) return {};
    return generateFilterThumbnails(loadedImage, docTransform, 128);
  }, [loadedImage, docTransform]);

  const effectiveSelectedElementId = useMemo(() => {
    if (!doc || !selectedElementId) return null;
    return doc.elements.some((el) => el.id === selectedElementId)
      ? selectedElementId
      : null;
  }, [doc, selectedElementId]);

  const effectiveEditingTextId = useMemo(() => {
    if (!doc || !editingTextId) return null;
    return doc.elements.some(
      (el) => el.id === editingTextId && el.type === 'text'
    )
      ? editingTextId
      : null;
  }, [doc, editingTextId]);

  const currentDimensions = useMemo(() => {
    if (!doc) return { width: 0, height: 0 };
    return getTransformedDimensions(
      doc.width,
      doc.height,
      doc.transform?.rotation ?? 0
    );
  }, [doc]);

  const effectiveScale = zoomMode === 'fit' ? fitScale : customScale;

  const selectedElement = useMemo(() => {
    if (!doc || !effectiveSelectedElementId) return null;
    return doc.elements.find((el) => el.id === effectiveSelectedElementId) || null;
  }, [doc, effectiveSelectedElementId]);

  const handleImageUpload = useCallback(
    async (file) => {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        toast.error(validation.error);
        return false;
      }

      setIsLoadingImage(true);
      const objectUrl = URL.createObjectURL(file);

      try {
        const img = await loadImageElement(objectUrl);
        revokeAllManagedUrls();
        registerUrl(objectUrl);

        const width = img.naturalWidth;
        const height = img.naturalHeight;

        setOriginalMeta({
          url: objectUrl,
          name: file.name,
          format: getFormatLabel(file.type, file.name),
          sizeBytes: file.size,
          sizeLabel: formatFileSize(file.size),
          width,
          height,
        });
        setProjectName(getProjectNameFromFile(file.name));
        setLoadedImageState({ url: objectUrl, img });
        resetHistory(createInitialDoc(objectUrl, width, height));
        setActiveTool('select');
        setSelectedElementId(null);
        setEditingTextId(null);
        setZoomMode('fit');
        setPanOffset({ x: 0, y: 0 });
        toast.success(`Loaded ${file.name} (${width}×${height})`);
        return true;
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        toast.error(err.message || 'Invalid or corrupted image file.');
        return false;
      } finally {
        setIsLoadingImage(false);
      }
    },
    [registerUrl, resetHistory, revokeAllManagedUrls]
  );

  const handleLoadSample = useCallback(
    async (sampleId) => {
      try {
        setIsLoadingImage(true);
        const file = await createSampleImageFile(sampleId);
        await handleImageUpload(file);
      } catch {
        toast.error('Could not load sample image.');
        setIsLoadingImage(false);
      }
    },
    [handleImageUpload]
  );

  const closeProject = useCallback(() => {
    resetHistory(null);
    setOriginalMeta(null);
    setLoadedImageState({ url: null, img: null });
    setSelectedElementId(null);
    setEditingTextId(null);
    setProjectName('Untitled Project');
    setActiveTool('select');
    setZoomMode('fit');
    setPanOffset({ x: 0, y: 0 });
    revokeAllManagedUrls();
  }, [resetHistory, revokeAllManagedUrls]);

  const resetAllEdits = useCallback(() => {
    if (!originalMeta || !doc) return;
    commit(
      createInitialDoc(originalMeta.url, originalMeta.width, originalMeta.height)
    );
    setSelectedElementId(null);
    setEditingTextId(null);
    setZoomMode('fit');
    setPanOffset({ x: 0, y: 0 });
    toast.success('Reset image to original state');
  }, [commit, doc, originalMeta]);

  // Filters
  const setFilter = useCallback(
    (filterId) => {
      commit((prev) => {
        if (!prev || prev.filter === filterId) return prev;
        return { ...prev, filter: filterId };
      });
    },
    [commit]
  );

  // Adjustments
  const previewAdjustment = useCallback(
    (key, value) => {
      preview((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          adjustments: {
            ...prev.adjustments,
            [key]: value,
          },
        };
      });
    },
    [preview]
  );

  const commitAdjustmentSingle = useCallback(
    (key, value) => {
      commit((prev) => {
        if (!prev) return prev;
        if (prev.adjustments[key] === value) return prev;
        return {
          ...prev,
          adjustments: {
            ...prev.adjustments,
            [key]: value,
          },
        };
      });
    },
    [commit]
  );

  const resetAdjustments = useCallback(() => {
    commit((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        adjustments: { ...DEFAULT_ADJUSTMENTS },
      };
    });
    toast.success('Adjustments reset');
  }, [commit]);

  // Transforms
  const applyTransform = useCallback(
    (op) => {
      commit((prev) => {
        if (!prev) return prev;
        const { nextStrokes, nextElements } = transformLayersForCanvasOp(prev, op);
        const nextTransform = { ...prev.transform };
        if (op === 'rotateRight') {
          nextTransform.rotation = (nextTransform.rotation + 90) % 360;
        } else if (op === 'rotateLeft') {
          nextTransform.rotation = (nextTransform.rotation - 90 + 360) % 360;
        } else if (op === 'flipX') {
          nextTransform.flipX = !nextTransform.flipX;
        } else if (op === 'flipY') {
          nextTransform.flipY = !nextTransform.flipY;
        }
        return {
          ...prev,
          transform: nextTransform,
          strokes: nextStrokes,
          elements: nextElements,
        };
      });
    },
    [commit]
  );

  // Crop
  const applyCrop = useCallback(
    (croppedResult, pixelCrop, cropRotationDeg = 0) => {
      if (!croppedResult?.url) return;
      registerUrl(croppedResult.url);
      commit((prev) => {
        if (!prev) return prev;
        const { nextStrokes, nextElements } = transformLayersForCrop(
          prev,
          pixelCrop,
          cropRotationDeg
        );
        return {
          ...prev,
          source: croppedResult.url,
          width: croppedResult.width,
          height: croppedResult.height,
          transform: { rotation: 0, flipX: false, flipY: false },
          strokes: nextStrokes,
          elements: nextElements,
        };
      });
      setActiveTool('select');
      setZoomMode('fit');
      setPanOffset({ x: 0, y: 0 });
      toast.success(`Cropped to ${croppedResult.width}×${croppedResult.height}`);
    },
    [commit, registerUrl]
  );

  // Elements (Text, Shapes, Stickers)
  const addTextLayer = useCallback(
    (overrides = {}) => {
      if (!doc) return null;
      const { width: dw, height: dh } = currentDimensions;
      const fontSize = Math.round(clamp(Math.min(dw, dh) * 0.085, 22, 96));
      const boxWidth = Math.round(clamp(dw * 0.55, 180, dw * 0.9));
      const boxHeight = Math.round(fontSize * TEXT_LINE_HEIGHT + TEXT_BOX_PADDING * 2);

      const newElement = {
        id: createId('text'),
        type: 'text',
        x: Math.round((dw - boxWidth) / 2),
        y: Math.round((dh - boxHeight) / 2),
        width: boxWidth,
        height: boxHeight,
        rotation: 0,
        opacity: 1,
        content: 'Your text here',
        fontFamily: 'Inter',
        fontSize,
        fontWeight: '700',
        color: '#FFFFFF',
        align: 'center',
        italic: false,
        underline: false,
        letterSpacing: 0,
        textShadow: true,
        ...overrides,
      };

      commit((prev) => ({
        ...prev,
        elements: [...prev.elements, newElement],
      }));
      setSelectedElementId(newElement.id);
      return newElement.id;
    },
    [commit, currentDimensions, doc]
  );

  const addShapeLayer = useCallback(
    (shapeType = 'rectangle', overrides = {}) => {
      if (!doc) return null;
      const { width: dw, height: dh } = currentDimensions;
      const baseDim = Math.round(clamp(Math.min(dw, dh) * 0.28, 72, 340));
      const isLinear = shapeType === 'line' || shapeType === 'arrow';
      const w = isLinear ? Math.round(clamp(dw * 0.35, 120, 420)) : baseDim;
      const h = isLinear ? Math.round(clamp(baseDim * 0.25, 36, 72)) : baseDim;

      const newElement = {
        id: createId('shape'),
        type: 'shape',
        shapeType,
        x: Math.round((dw - w) / 2),
        y: Math.round((dh - h) / 2),
        width: w,
        height: h,
        rotation: 0,
        opacity: 1,
        fillColor: isLinear ? 'transparent' : '#8B5CF6',
        strokeColor: isLinear ? '#8B5CF6' : '#FAFAFA',
        strokeWidth: isLinear ? 6 : 3,
        cornerRadius: shapeType === 'rectangle' ? 12 : 0,
        ...overrides,
      };

      commit((prev) => ({
        ...prev,
        elements: [...prev.elements, newElement],
      }));
      setSelectedElementId(newElement.id);
      return newElement.id;
    },
    [commit, currentDimensions, doc]
  );

  const addStickerLayer = useCallback(
    (stickerId) => {
      if (!doc) return null;
      const { width: dw, height: dh } = currentDimensions;
      const size = Math.round(clamp(Math.min(dw, dh) * 0.24, 68, 280));

      const newElement = {
        id: createId('sticker'),
        type: 'sticker',
        stickerId,
        x: Math.round((dw - size) / 2),
        y: Math.round((dh - size) / 2),
        width: size,
        height: size,
        rotation: 0,
        opacity: 1,
      };

      commit((prev) => ({
        ...prev,
        elements: [...prev.elements, newElement],
      }));
      setSelectedElementId(newElement.id);
      return newElement.id;
    },
    [commit, currentDimensions, doc]
  );

  const updateElement = useCallback(
    (elementId, patch, { commitChange = true } = {}) => {
      const updater = (prev) => {
        if (!prev) return prev;
        let changed = false;
        const nextElements = prev.elements.map((el) => {
          if (el.id !== elementId) return el;
          const next = typeof patch === 'function' ? patch(el) : { ...el, ...patch };
          changed = true;
          return next;
        });
        return changed ? { ...prev, elements: nextElements } : prev;
      };

      if (commitChange) {
        commit(updater);
      } else {
        preview(updater);
      }
    },
    [commit, preview]
  );

  const deleteElement = useCallback(
    (elementId) => {
      if (!elementId) return;
      commit((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          elements: prev.elements.filter((el) => el.id !== elementId),
        };
      });
      if (selectedElementId === elementId) {
        setSelectedElementId(null);
      }
      if (editingTextId === elementId) {
        setEditingTextId(null);
      }
    },
    [commit, editingTextId, selectedElementId]
  );

  const duplicateElement = useCallback(
    (elementId) => {
      if (!doc || !elementId) return;
      const target = doc.elements.find((el) => el.id === elementId);
      if (!target) return;
      const offset = Math.max(16, Math.round(Math.min(currentDimensions.width, currentDimensions.height) * 0.03));
      const copy = {
        ...target,
        id: createId(target.type),
        x: target.x + offset,
        y: target.y + offset,
      };
      commit((prev) => ({
        ...prev,
        elements: [...prev.elements, copy],
      }));
      setSelectedElementId(copy.id);
    },
    [commit, currentDimensions.height, currentDimensions.width, doc]
  );

  const reorderElement = useCallback(
    (elementId, direction) => {
      commit((prev) => {
        if (!prev) return prev;
        const idx = prev.elements.findIndex((el) => el.id === elementId);
        if (idx === -1) return prev;
        const targetIdx = direction === 'forward' ? idx + 1 : idx - 1;
        if (targetIdx < 0 || targetIdx >= prev.elements.length) return prev;
        const next = [...prev.elements];
        const [item] = next.splice(idx, 1);
        next.splice(targetIdx, 0, item);
        return { ...prev, elements: next };
      });
    },
    [commit]
  );

  // Drawing strokes
  const addStroke = useCallback(
    (stroke) => {
      if (!stroke || !stroke.points?.length) return;
      commit((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          strokes: [...prev.strokes, { ...stroke, id: createId('stroke') }],
        };
      });
    },
    [commit]
  );

  const clearStrokes = useCallback(() => {
    commit((prev) => {
      if (!prev || prev.strokes.length === 0) return prev;
      return { ...prev, strokes: [] };
    });
    toast.success('Cleared drawings');
  }, [commit]);

  // Zoom controls
  const zoomIn = useCallback(() => {
    setZoomMode('custom');
    setCustomScale((prev) => {
      const base = zoomMode === 'fit' ? fitScale : prev;
      return clamp(Number((base * 1.25).toFixed(3)), 0.1, 5);
    });
  }, [fitScale, zoomMode]);

  const zoomOut = useCallback(() => {
    setZoomMode('custom');
    setCustomScale((prev) => {
      const base = zoomMode === 'fit' ? fitScale : prev;
      return clamp(Number((base / 1.25).toFixed(3)), 0.1, 5);
    });
  }, [fitScale, zoomMode]);

  const zoomToFit = useCallback(() => {
    setZoomMode('fit');
    setPanOffset({ x: 0, y: 0 });
  }, []);

  const zoomToActual = useCallback(() => {
    setZoomMode('custom');
    setCustomScale(1);
    setPanOffset({ x: 0, y: 0 });
  }, []);

  const setZoomPercentage = useCallback((percent) => {
    setZoomMode('custom');
    setCustomScale(clamp(percent / 100, 0.1, 5));
  }, []);

  const undo = useCallback(() => {
    setEditingTextId(null);
    historyUndo();
  }, [historyUndo]);

  const redo = useCallback(() => {
    setEditingTextId(null);
    historyRedo();
  }, [historyRedo]);

  const selectTool = useCallback((toolId) => {
    setEditingTextId(null);
    setActiveTool((prev) => {
      // Clicking active tool again when it's not select returns to neutral select/info view
      if (prev === toolId && toolId !== 'select') {
        return 'select';
      }
      return toolId;
    });
  }, []);

  return {
    doc,
    originalMeta,
    projectName,
    setProjectName,
    loadedImage,
    filterThumbnails,
    isLoadingImage,
    currentDimensions,
    activeTool,
    setActiveTool,
    selectTool,
    selectedElementId: effectiveSelectedElementId,
    setSelectedElementId,
    selectedElement,
    editingTextId: effectiveEditingTextId,
    setEditingTextId,
    zoomMode,
    effectiveScale,
    fitScale,
    setFitScale,
    panOffset,
    setPanOffset,
    showCheckerboard,
    setShowCheckerboard,
    drawSettings,
    setDrawSettings,
    canUndo,
    canRedo,
    undo,
    redo,
    beginInteraction,
    endInteraction,
    handleImageUpload,
    handleLoadSample,
    closeProject,
    resetAllEdits,
    setFilter,
    previewAdjustment,
    commitAdjustmentSingle,
    resetAdjustments,
    applyTransform,
    applyCrop,
    addTextLayer,
    addShapeLayer,
    addStickerLayer,
    updateElement,
    deleteElement,
    duplicateElement,
    reorderElement,
    addStroke,
    clearStrokes,
    zoomIn,
    zoomOut,
    zoomToFit,
    zoomToActual,
    setZoomPercentage,
  };
}
