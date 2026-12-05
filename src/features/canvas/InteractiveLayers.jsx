import { useEffect, useRef } from 'react';
import { RotateCw } from 'lucide-react';
import { getStickerById } from '../stickers/stickerData.js';
import { TEXT_BOX_PADDING, TEXT_LINE_HEIGHT } from '../../utils/canvasUtils.js';

const RESIZE_HANDLES = [
  { id: 'nw', cursor: 'nwse-resize', style: { left: 0, top: 0 } },
  { id: 'n', cursor: 'ns-resize', style: { left: '50%', top: 0 } },
  { id: 'ne', cursor: 'nesw-resize', style: { left: '100%', top: 0 } },
  { id: 'e', cursor: 'ew-resize', style: { left: '100%', top: '50%' } },
  { id: 'se', cursor: 'nwse-resize', style: { left: '100%', top: '100%' } },
  { id: 's', cursor: 'ns-resize', style: { left: '50%', top: '100%' } },
  { id: 'sw', cursor: 'nesw-resize', style: { left: 0, top: '100%' } },
  { id: 'w', cursor: 'ew-resize', style: { left: 0, top: '50%' } },
];

function ShapeSvg({ element }) {
  const w = Math.max(4, element.width || 100);
  const h = Math.max(4, element.height || 100);
  const strokeWidth = Math.max(0, element.strokeWidth ?? 3);
  const fill =
    element.fillColor && element.fillColor !== 'transparent'
      ? element.fillColor
      : 'none';
  const stroke =
    strokeWidth > 0 && element.strokeColor && element.strokeColor !== 'transparent'
      ? element.strokeColor
      : 'none';
  const pad = strokeWidth / 2;
  const shapeType = element.shapeType || 'rectangle';

  if (shapeType === 'rectangle') {
    const rw = Math.max(1, w - strokeWidth);
    const rh = Math.max(1, h - strokeWidth);
    const radius = Math.min(element.cornerRadius || 0, rw / 2, rh / 2);
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible">
        <rect
          x={pad}
          y={pad}
          width={rw}
          height={rh}
          rx={radius}
          ry={radius}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      </svg>
    );
  }

  if (shapeType === 'circle') {
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible">
        <ellipse
          cx={w / 2}
          cy={h / 2}
          rx={Math.max(1, (w - strokeWidth) / 2)}
          ry={Math.max(1, (h - strokeWidth) / 2)}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      </svg>
    );
  }

  if (shapeType === 'triangle') {
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible">
        <polygon
          points={`${w / 2},${pad} ${w - pad},${h - pad} ${pad},${h - pad}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (shapeType === 'line') {
    const lineColor =
      stroke !== 'none' ? stroke : fill !== 'none' ? fill : '#8B5CF6';
    const effectiveStroke = Math.max(2, strokeWidth || 4);
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible">
        <line
          x1={effectiveStroke / 2}
          y1={h / 2}
          x2={w - effectiveStroke / 2}
          y2={h / 2}
          stroke={lineColor}
          strokeWidth={effectiveStroke}
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (shapeType === 'arrow') {
    const lineColor =
      stroke !== 'none' ? stroke : fill !== 'none' ? fill : '#8B5CF6';
    const effectiveStroke = Math.max(2, strokeWidth || 4);
    const headSize = Math.min(
      w * 0.45,
      Math.max(effectiveStroke * 2.6, Math.min(h * 0.72, 36))
    );
    const tipX = w - effectiveStroke / 2;
    const startX = effectiveStroke / 2;
    const cy = h / 2;

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible">
        <line
          x1={startX}
          y1={cy}
          x2={Math.max(startX, tipX - headSize * 0.75)}
          y2={cy}
          stroke={lineColor}
          strokeWidth={effectiveStroke}
          strokeLinecap="round"
        />
        <polygon
          points={`${tipX},${cy} ${tipX - headSize},${cy - headSize * 0.58} ${tipX - headSize},${cy + headSize * 0.58}`}
          fill={lineColor}
        />
      </svg>
    );
  }

  return null;
}

function TextContentOverlay({
  element,
  isEditing,
  onChangeContent,
  onCommitEdit,
  onAutoHeight,
}) {
  const measureRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  // Keep text bounding box height synchronized with wrapped content height
  useEffect(() => {
    if (!measureRef.current) return;
    const measuredH = Math.max(
      Math.ceil(element.fontSize * TEXT_LINE_HEIGHT + TEXT_BOX_PADDING * 2),
      measureRef.current.scrollHeight
    );
    if (Math.abs(measuredH - element.height) > 3) {
      onAutoHeight(element.id, measuredH);
    }
  }, [
    element.content,
    element.fontSize,
    element.fontFamily,
    element.fontWeight,
    element.italic,
    element.letterSpacing,
    element.width,
    element.height,
    element.id,
    onAutoHeight,
  ]);

  const sharedStyle = {
    fontFamily: `"${element.fontFamily || 'Inter'}", sans-serif`,
    fontSize: `${element.fontSize || 48}px`,
    fontWeight: element.fontWeight || '600',
    fontStyle: element.italic ? 'italic' : 'normal',
    textDecoration: element.underline ? 'underline' : 'none',
    letterSpacing: `${element.letterSpacing || 0}px`,
    color: element.color || '#FFFFFF',
    textAlign: element.align || 'left',
    lineHeight: TEXT_LINE_HEIGHT,
    padding: `${TEXT_BOX_PADDING}px`,
    textShadow: element.textShadow
      ? `0 ${Math.max(2, (element.fontSize || 48) * 0.06)}px ${Math.max(4, (element.fontSize || 48) * 0.16)}px rgba(0,0,0,0.72)`
      : 'none',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  };

  if (isEditing) {
    return (
      <textarea
        ref={textareaRef}
        value={element.content}
        onChange={(e) => onChangeContent(element.id, e.target.value)}
        onBlur={onCommitEdit}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Escape') {
            onCommitEdit();
          }
        }}
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          ...sharedStyle,
          width: '100%',
          height: '100%',
          resize: 'none',
          background: 'rgba(9, 9, 11, 0.28)',
          border: 'none',
          outline: 'none',
          overflow: 'hidden',
        }}
      />
    );
  }

  return (
    <div ref={measureRef} style={sharedStyle} className="w-full select-none">
      {element.content || ' '}
    </div>
  );
}

export function InteractiveLayers({
  elements,
  selectedElementId,
  editingTextId,
  effectiveScale,
  interactive,
  onSelectElement,
  onStartEditText,
  onEndEditText,
  onUpdateElement,
  onBeginInteraction,
  onEndInteraction,
}) {
  const invScale = 1 / Math.max(0.05, effectiveScale);
  const isTouchLayout =
    typeof window !== 'undefined' && window.innerWidth < 768;
  const handleSize = (isTouchLayout ? 14 : 10) * invScale;
  const rotateBtnSize = (isTouchLayout ? 24 : 20) * invScale;

  const handleMoveStart = (e, element) => {
    if (!interactive || editingTextId === element.id) return;
    e.stopPropagation();
    e.preventDefault();

    onSelectElement(element.id);
    onBeginInteraction();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startX = element.x;
    const startY = element.y;

    const onPointerMove = (moveEvt) => {
      const dx = (moveEvt.clientX - startClientX) / effectiveScale;
      const dy = (moveEvt.clientY - startClientY) / effectiveScale;
      onUpdateElement(
        element.id,
        { x: startX + dx, y: startY + dy },
        { commitChange: false }
      );
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      onEndInteraction();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const handleResizeStart = (e, element, handleId) => {
    if (!interactive) return;
    e.stopPropagation();
    e.preventDefault();

    onBeginInteraction();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startBox = {
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      fontSize: element.fontSize || 48,
    };

    const rad = ((element.rotation || 0) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const onPointerMove = (moveEvt) => {
      const worldDx = (moveEvt.clientX - startClientX) / effectiveScale;
      const worldDy = (moveEvt.clientY - startClientY) / effectiveScale;

      // Project movement into element's local rotated axes
      const localDx = worldDx * cos + worldDy * sin;
      const localDy = -worldDx * sin + worldDy * cos;

      let nextW = startBox.width;
      let nextH = startBox.height;
      let localShiftX = 0;
      let localShiftY = 0;

      if (handleId.includes('e')) {
        nextW = Math.max(28, startBox.width + localDx);
      }
      if (handleId.includes('w')) {
        const clampedDx = Math.min(localDx, startBox.width - 28);
        nextW = startBox.width - clampedDx;
        localShiftX = clampedDx;
      }
      if (handleId.includes('s')) {
        nextH = Math.max(24, startBox.height + localDy);
      }
      if (handleId.includes('n')) {
        const clampedDy = Math.min(localDy, startBox.height - 24);
        nextH = startBox.height - clampedDy;
        localShiftY = clampedDy;
      }

      // Preserve aspect ratio on corner drag for stickers
      const isCorner = handleId.length === 2;
      if (element.type === 'sticker' && isCorner) {
        const ratio = startBox.width / Math.max(1, startBox.height);
        const uniform = Math.max(nextW, nextH * ratio);
        nextW = uniform;
        nextH = uniform / ratio;
        if (handleId.includes('w')) localShiftX = startBox.width - nextW;
        if (handleId.includes('n')) localShiftY = startBox.height - nextH;
      }

      const patch = {
        x: startBox.x + (localShiftX * cos - localShiftY * sin),
        y: startBox.y + (localShiftX * sin + localShiftY * cos),
        width: nextW,
        height: nextH,
      };

      // Corner drag on Text proportionally scales fontSize
      if (element.type === 'text' && isCorner) {
        const widthRatio = nextW / Math.max(1, startBox.width);
        patch.fontSize = Math.max(12, Math.min(260, Math.round(startBox.fontSize * widthRatio)));
      }

      onUpdateElement(element.id, patch, { commitChange: false });
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      onEndInteraction();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const handleRotateStart = (e, element) => {
    if (!interactive) return;
    e.stopPropagation();
    e.preventDefault();

    onBeginInteraction();
    const boxEl = e.currentTarget.parentElement;
    const rect = boxEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const onPointerMove = (moveEvt) => {
      const angleRad = Math.atan2(
        moveEvt.clientY - centerY,
        moveEvt.clientX - centerX
      );
      let deg = Math.round((angleRad * 180) / Math.PI + 90);
      if (deg > 180) deg -= 360;
      if (deg < -180) deg += 360;
      if (moveEvt.shiftKey) {
        deg = Math.round(deg / 15) * 15;
      }
      onUpdateElement(element.id, { rotation: deg }, { commitChange: false });
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      onEndInteraction();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  return (
    <div
      className={`absolute inset-0 ${
        interactive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {elements.map((element) => {
        const isSelected = interactive && element.id === selectedElementId;
        const isEditing = editingTextId === element.id;
        const sticker =
          element.type === 'sticker' ? getStickerById(element.stickerId) : null;

        return (
          <div
            key={element.id}
            onPointerDown={(e) => handleMoveStart(e, element)}
            onDoubleClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              if (element.type === 'text') {
                onBeginInteraction();
                onStartEditText(element.id);
              }
            }}
            style={{
              left: element.x,
              top: element.y,
              width: element.width,
              height: element.height,
              opacity: element.opacity ?? 1,
              transform: element.rotation
                ? `rotate(${element.rotation}deg)`
                : undefined,
              transformOrigin: 'center center',
              touchAction: interactive ? 'none' : 'auto',
              cursor: interactive
                ? isEditing
                  ? 'text'
                  : 'move'
                : 'default',
            }}
            className="absolute"
          >
            {/* Layer Visual Content */}
            {element.type === 'text' && (
              <TextContentOverlay
                element={element}
                isEditing={isEditing}
                onChangeContent={(id, content) =>
                  onUpdateElement(id, { content }, { commitChange: false })
                }
                onCommitEdit={() => {
                  onEndEditText();
                  onEndInteraction();
                }}
                onAutoHeight={(id, nextHeight) =>
                  onUpdateElement(id, { height: nextHeight }, { commitChange: false })
                }
              />
            )}

            {element.type === 'shape' && <ShapeSvg element={element} />}

            {element.type === 'sticker' && sticker && (
              <svg
                viewBox={sticker.viewBox}
                className="h-full w-full select-none"
                dangerouslySetInnerHTML={{ __html: sticker.svgContent }}
              />
            )}

            {/* Selection Outline & Screen-Space Handles */}
            {isSelected && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  outline: `${2 * invScale}px solid #8B5CF6`,
                }}
              >
                {/* Rotation Handle */}
                {!isEditing && (
                  <button
                    type="button"
                    aria-label="Rotate layer"
                    onPointerDown={(e) => handleRotateStart(e, element)}
                    style={{
                      left: '50%',
                      top: `${-26 * invScale}px`,
                      width: `${rotateBtnSize}px`,
                      height: `${rotateBtnSize}px`,
                      transform: 'translate(-50%, -50%)',
                      borderWidth: `${1.5 * invScale}px`,
                      touchAction: 'none',
                    }}
                    className="pointer-events-auto absolute flex items-center justify-center rounded-full border-[#09090B] bg-[#8B5CF6] text-[#FAFAFA] shadow cursor-grab active:cursor-grabbing"
                  >
                    <RotateCw
                      style={{
                        width: `${11 * invScale}px`,
                        height: `${11 * invScale}px`,
                      }}
                    />
                  </button>
                )}

                {/* 8 Resize Handles */}
                {!isEditing &&
                  RESIZE_HANDLES.map((h) => (
                    <div
                      key={h.id}
                      role="presentation"
                      onPointerDown={(e) => handleResizeStart(e, element, h.id)}
                      style={{
                        ...h.style,
                        width: `${handleSize}px`,
                        height: `${handleSize}px`,
                        borderWidth: `${1.5 * invScale}px`,
                        transform: 'translate(-50%, -50%)',
                        cursor: h.cursor,
                        touchAction: 'none',
                      }}
                      className="pointer-events-auto absolute rounded-xs border-[#8B5CF6] bg-[#FAFAFA] shadow"
                    />
                  ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
