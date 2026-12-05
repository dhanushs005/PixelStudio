import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import { Check, X } from 'lucide-react';
import { buildCanvasFilterString } from '../../utils/filterUtils.js';
import {
  createOrientedImageUrl,
  getRotatedBoundingBox,
} from '../../utils/canvasUtils.js';
import { clamp } from '../../utils/imageUtils.js';
import { CROP_ASPECT_OPTIONS } from './cropOptions.js';

const FREE_HANDLES = [
  { id: 'nw', cursor: 'nwse-resize', posClass: '-left-1.5 -top-1.5' },
  { id: 'n', cursor: 'ns-resize', posClass: 'left-1/2 -top-1.5 -translate-x-1/2' },
  { id: 'ne', cursor: 'nesw-resize', posClass: '-right-1.5 -top-1.5' },
  { id: 'e', cursor: 'ew-resize', posClass: '-right-1.5 top-1/2 -translate-y-1/2' },
  { id: 'se', cursor: 'nwse-resize', posClass: '-bottom-1.5 -right-1.5' },
  { id: 's', cursor: 'ns-resize', posClass: 'left-1/2 -bottom-1.5 -translate-x-1/2' },
  { id: 'sw', cursor: 'nesw-resize', posClass: '-bottom-1.5 -left-1.5' },
  { id: 'w', cursor: 'ew-resize', posClass: '-left-1.5 top-1/2 -translate-y-1/2' },
];

export function CropOverlay({
  doc,
  aspectId,
  zoom,
  rotation,
  onZoomChange,
  onRotationChange,
  onCropCompletePixels,
  onOrientedSourceReady,
  onApply,
  onCancel,
  isApplying,
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [orientedUrl, setOrientedUrl] = useState(null);
  const [mediaSize, setMediaSize] = useState(null);
  const [freeCropSize, setFreeCropSize] = useState(null);
  const [containerBounds, setContainerBounds] = useState(null);
  const containerRef = useRef(null);

  // Measure crop container bounds cleanly with ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateBounds = () => {
      const rect = el.getBoundingClientRect();
      setContainerBounds({ width: rect.width, height: rect.height });
    };
    updateBounds();
    const ro = new ResizeObserver(updateBounds);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Prepare oriented source image reflecting active transforms (rotate/flip) without filters
  useEffect(() => {
    let active = true;
    let tempUrlToRevoke = null;

    createOrientedImageUrl(doc.source, doc.transform).then((res) => {
      if (!active) {
        if (res.isTemporary) URL.revokeObjectURL(res.url);
        return;
      }
      if (res.isTemporary) {
        tempUrlToRevoke = res.url;
      }
      setOrientedUrl(res.url);
      onOrientedSourceReady(res.url);
    });

    return () => {
      active = false;
      if (tempUrlToRevoke) {
        URL.revokeObjectURL(tempUrlToRevoke);
      }
    };
  }, [doc.source, doc.transform, onOrientedSourceReady]);

  // Derive clamped free crop size so it stays inside the rotated image and container
  const effectiveFreeCropSize = useMemo(() => {
    if (aspectId !== 'free' || !mediaSize) return null;
    const raw = freeCropSize || {
      width: Math.max(60, Math.round(mediaSize.width * 0.85)),
      height: Math.max(60, Math.round(mediaSize.height * 0.85)),
    };
    const rotBox = getRotatedBoundingBox(
      mediaSize.width * zoom,
      mediaSize.height * zoom,
      rotation
    );
    const maxW = Math.min(
      rotBox.width,
      containerBounds ? containerBounds.width - 24 : rotBox.width
    );
    const maxH = Math.min(
      rotBox.height,
      containerBounds ? containerBounds.height - 24 : rotBox.height
    );
    return {
      width: Math.round(clamp(raw.width, 48, Math.max(48, maxW))),
      height: Math.round(clamp(raw.height, 48, Math.max(48, maxH))),
    };
  }, [aspectId, containerBounds, freeCropSize, mediaSize, rotation, zoom]);

  const selectedAspect = useMemo(() => {
    const found = CROP_ASPECT_OPTIONS.find((item) => item.id === aspectId);
    if (found?.aspect) return found.aspect;
    if (effectiveFreeCropSize) {
      return effectiveFreeCropSize.width / effectiveFreeCropSize.height;
    }
    return mediaSize ? mediaSize.width / mediaSize.height : 4 / 3;
  }, [aspectId, effectiveFreeCropSize, mediaSize]);

  const filterCss = useMemo(
    () => buildCanvasFilterString(doc.filter, doc.adjustments, 0.65),
    [doc.filter, doc.adjustments]
  );

  const handleMediaLoaded = useCallback((size) => {
    setMediaSize(size);
    setFreeCropSize({
      width: Math.max(60, Math.round(size.width * 0.85)),
      height: Math.max(60, Math.round(size.height * 0.85)),
    });
  }, []);

  const handleFreeHandlePointerDown = (e, handleId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!effectiveFreeCropSize || !mediaSize) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startSize = { ...effectiveFreeCropSize };

    const containerRect = containerRef.current?.getBoundingClientRect();
    const rotBox = getRotatedBoundingBox(
      mediaSize.width * zoom,
      mediaSize.height * zoom,
      rotation
    );
    const maxW = Math.min(
      rotBox.width,
      containerRect ? containerRect.width - 24 : rotBox.width
    );
    const maxH = Math.min(
      rotBox.height,
      containerRect ? containerRect.height - 24 : rotBox.height
    );

    const onPointerMove = (moveEvt) => {
      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;

      let nextW = startSize.width;
      let nextH = startSize.height;

      if (handleId.includes('e')) nextW = startSize.width + dx * 2;
      if (handleId.includes('w')) nextW = startSize.width - dx * 2;
      if (handleId.includes('s')) nextH = startSize.height + dy * 2;
      if (handleId.includes('n')) nextH = startSize.height - dy * 2;

      setFreeCropSize({
        width: Math.round(clamp(nextW, 48, Math.max(48, maxW))),
        height: Math.round(clamp(nextH, 48, Math.max(48, maxH))),
      });
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full select-none overflow-hidden bg-[#09090B]"
    >
      {orientedUrl && (
        <Cropper
          image={orientedUrl}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={selectedAspect}
          cropSize={
            aspectId === 'free' && effectiveFreeCropSize
              ? effectiveFreeCropSize
              : undefined
          }
          minZoom={1}
          maxZoom={3}
          showGrid
          onCropChange={setCrop}
          onZoomChange={onZoomChange}
          onRotationChange={onRotationChange}
          onMediaLoaded={handleMediaLoaded}
          onCropComplete={(_, croppedPixels) => {
            onCropCompletePixels(croppedPixels);
          }}
          style={{
            containerStyle: {
              backgroundColor: 'transparent',
            },
            mediaStyle: {
              filter: filterCss,
            },
            cropAreaStyle: {
              border: '1.5px solid #8B5CF6',
              boxShadow: '0 0 0 9999em rgba(9, 9, 11, 0.72)',
            },
          }}
        />
      )}

      {/* Free-aspect interactive resize handles */}
      {aspectId === 'free' && effectiveFreeCropSize && (
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
          style={{
            width: effectiveFreeCropSize.width,
            height: effectiveFreeCropSize.height,
          }}
        >
          {FREE_HANDLES.map((h) => (
            <div
              key={h.id}
              role="presentation"
              data-testid={`crop-handle-${h.id}`}
              onPointerDown={(e) => handleFreeHandlePointerDown(e, h.id)}
              style={{ cursor: h.cursor }}
              className={`pointer-events-auto absolute h-3.5 w-3.5 rounded-sm border border-[#09090B] bg-[#FAFAFA] shadow ${h.posClass}`}
            />
          ))}
        </div>
      )}

      {/* Quick floating Apply / Cancel actions */}
      <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[#27272A] bg-[#18181B]/95 px-3 py-1.5 sm:py-2 shadow-xl backdrop-blur-sm">
        <button
          type="button"
          disabled={isApplying}
          onClick={onCancel}
          className="flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111114] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] disabled:opacity-50"
        >
          <X className="h-3.5 w-3.5" />
          <span>Cancel</span>
        </button>
        <button
          type="button"
          disabled={isApplying}
          onClick={onApply}
          className="flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-1.5 text-xs font-semibold text-[#FAFAFA] hover:bg-[#7C3AED] disabled:opacity-50"
        >
          <Check className="h-3.5 w-3.5" />
          <span>{isApplying ? 'Applying…' : 'Apply Crop'}</span>
        </button>
      </div>
    </div>
  );
}
