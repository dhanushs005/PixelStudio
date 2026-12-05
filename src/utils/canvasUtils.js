import {
  buildCanvasFilterString,
  DEFAULT_ADJUSTMENTS,
  FILTER_PRESETS,
  getFilterPresetById,
} from './filterUtils.js';
import { getTransformedDimensions, loadImageElement } from './imageUtils.js';

export const TEXT_BOX_PADDING = 8;
export const TEXT_LINE_HEIGHT = 1.25;
export const MAX_LIVE_CANVAS_DIMENSION = 1920;

let reusableFxCanvas = null;
let reusableStrokeCanvas = null;

function getOffscreenCanvas(existing, width, height) {
  const canvas = existing || document.createElement('canvas');
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  return canvas;
}

/**
 * Render the base photo with transform, filter preset, and adjustments onto a target 2D context.
 */
export function renderPhotoLayer(
  ctx,
  img,
  targetW,
  targetH,
  { transform, filterId = 'original', adjustments = DEFAULT_ADJUSTMENTS, blurScale = 1 }
) {
  ctx.clearRect(0, 0, targetW, targetH);
  if (!img || targetW <= 0 || targetH <= 0) return;

  const rotation = (((transform?.rotation ?? 0) % 360) + 360) % 360;
  const flipX = Boolean(transform?.flipX);
  const flipY = Boolean(transform?.flipY);
  const preset = getFilterPresetById(filterId);
  const filterStr = buildCanvasFilterString(filterId, adjustments, blurScale);

  const drawTransformedPhoto = (targetCtx) => {
    targetCtx.save();
    targetCtx.translate(targetW / 2, targetH / 2);
    if (rotation !== 0) {
      targetCtx.rotate((rotation * Math.PI) / 180);
    }
    targetCtx.scale(flipX ? -1 : 1, flipY ? -1 : 1);

    const isSwapped = rotation === 90 || rotation === 270;
    const drawW = isSwapped ? targetH : targetW;
    const drawH = isSwapped ? targetW : targetH;
    targetCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    targetCtx.restore();
  };

  ctx.save();
  if ('filter' in ctx) {
    ctx.filter = filterStr;
  }
  drawTransformedPhoto(ctx);
  ctx.restore();

  // Apply optional preset color grade & vignette while preserving transparent PNG edges
  if (preset.overlay || preset.vignette > 0) {
    reusableFxCanvas = getOffscreenCanvas(reusableFxCanvas, targetW, targetH);
    const fxCtx = reusableFxCanvas.getContext('2d');
    fxCtx.clearRect(0, 0, targetW, targetH);
    fxCtx.drawImage(ctx.canvas, 0, 0, targetW, targetH);

    if (preset.overlay) {
      fxCtx.save();
      fxCtx.globalCompositeOperation = preset.overlay.blend;
      fxCtx.fillStyle = preset.overlay.color;
      fxCtx.fillRect(0, 0, targetW, targetH);
      fxCtx.restore();
    }

    if (preset.vignette > 0) {
      fxCtx.save();
      const cx = targetW / 2;
      const cy = targetH / 2;
      const outerR = Math.hypot(cx, cy);
      const grad = fxCtx.createRadialGradient(cx, cy, outerR * 0.35, cx, cy, outerR);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${preset.vignette})`);
      fxCtx.fillStyle = grad;
      fxCtx.fillRect(0, 0, targetW, targetH);
      fxCtx.restore();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.drawImage(reusableFxCanvas, 0, 0, targetW, targetH);
    ctx.restore();
  }
}

/**
 * Draw a single smooth polyline stroke onto a transparent drawing layer context.
 */
export function drawSingleStroke(ctx, stroke, scale = 1) {
  const points = stroke?.points;
  if (!points || points.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const strokeWidth = Math.max(1, (stroke.size || 6) * scale);
  ctx.lineWidth = strokeWidth;

  if (stroke.tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.fillStyle = 'rgba(0,0,0,1)';
  } else {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = stroke.opacity ?? 1;
    ctx.strokeStyle = stroke.color || '#8B5CF6';
    ctx.fillStyle = stroke.color || '#8B5CF6';
  }

  if (points.length === 1) {
    ctx.beginPath();
    ctx.arc(points[0].x * scale, points[0].y * scale, strokeWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(points[0].x * scale, points[0].y * scale);
  if (points.length === 2) {
    ctx.lineTo(points[1].x * scale, points[1].y * scale);
  } else {
    for (let i = 1; i < points.length - 1; i += 1) {
      const midX = ((points[i].x + points[i + 1].x) / 2) * scale;
      const midY = ((points[i].y + points[i + 1].y) / 2) * scale;
      ctx.quadraticCurveTo(points[i].x * scale, points[i].y * scale, midX, midY);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x * scale, last.y * scale);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Render all freehand drawing strokes onto a dedicated canvas context.
 */
export function renderStrokesLayer(ctx, strokes = [], scale = 1) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  for (let i = 0; i < strokes.length; i += 1) {
    drawSingleStroke(ctx, strokes[i], scale);
  }
}

/**
 * Measure text width accounting for custom letter spacing.
 */
function measureTextLineWidth(ctx, text, letterSpacing = 0) {
  if (!text) return 0;
  if (!letterSpacing) {
    return ctx.measureText(text).width;
  }
  const chars = Array.from(text);
  let total = 0;
  for (let i = 0; i < chars.length; i += 1) {
    total += ctx.measureText(chars[i]).width;
    if (i < chars.length - 1) total += letterSpacing;
  }
  return total;
}

/**
 * Draw a single line of text with deterministic letter spacing and optional underline.
 */
function drawTextLine(ctx, text, startX, y, fontSize, letterSpacing = 0, underline = false, color = '#FAFAFA') {
  const lineWidth = measureTextLineWidth(ctx, text, letterSpacing);

  if (!letterSpacing) {
    ctx.fillText(text, startX, y);
  } else {
    const chars = Array.from(text);
    let cursorX = startX;
    for (let i = 0; i < chars.length; i += 1) {
      ctx.fillText(chars[i], cursorX, y);
      cursorX += ctx.measureText(chars[i]).width + letterSpacing;
    }
  }

  if (underline && lineWidth > 0) {
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = color;
    const thickness = Math.max(1, fontSize * 0.075);
    ctx.fillRect(startX, y + fontSize * 1.05, lineWidth, thickness);
    ctx.restore();
  }
}

/**
 * Wrap text into visual lines matching DOM white-space: pre-wrap + word-wrap behavior.
 */
export function wrapTextLines(ctx, content, maxWidth, letterSpacing = 0) {
  const paragraphs = String(content ?? '').split('\n');
  const lines = [];

  for (let p = 0; p < paragraphs.length; p += 1) {
    const paragraph = paragraphs[p];
    if (paragraph === '') {
      lines.push('');
      continue;
    }

    const words = paragraph.split(/(\s+)/);
    let currentLine = '';

    for (let w = 0; w < words.length; w += 1) {
      const token = words[w];
      const testLine = currentLine + token;
      if (measureTextLineWidth(ctx, testLine, letterSpacing) <= maxWidth || currentLine === '') {
        if (measureTextLineWidth(ctx, token, letterSpacing) > maxWidth && currentLine === '') {
          // Break long single word by character
          let chunk = '';
          for (const ch of Array.from(token)) {
            if (measureTextLineWidth(ctx, chunk + ch, letterSpacing) > maxWidth && chunk !== '') {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = testLine;
        }
      } else {
        lines.push(currentLine.replace(/\s+$/, ''));
        currentLine = token.trimStart();
      }
    }

    lines.push(currentLine.replace(/\s+$/, ''));
  }

  return lines;
}

function renderTextElement(ctx, el) {
  const fontStyle = el.italic ? 'italic' : 'normal';
  const fontWeight = el.fontWeight || '600';
  const fontSize = el.fontSize || 48;
  const fontFamily = el.fontFamily || 'Inter';
  const letterSpacing = el.letterSpacing || 0;
  const color = el.color || '#FFFFFF';
  const align = el.align || 'left';
  const boxWidth = Math.max(40, el.width || 300);
  const contentWidth = Math.max(16, boxWidth - TEXT_BOX_PADDING * 2);

  ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px "${fontFamily}", sans-serif`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  if (el.textShadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = Math.max(4, fontSize * 0.16);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(2, fontSize * 0.06);
  } else {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  const lines = wrapTextLines(ctx, el.content, contentWidth, letterSpacing);
  const lineHeightPx = fontSize * TEXT_LINE_HEIGHT;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const lineWidth = measureTextLineWidth(ctx, line, letterSpacing);
    let drawX = TEXT_BOX_PADDING;
    if (align === 'center') {
      drawX = TEXT_BOX_PADDING + (contentWidth - lineWidth) / 2;
    } else if (align === 'right') {
      drawX = TEXT_BOX_PADDING + contentWidth - lineWidth;
    }
    const drawY = TEXT_BOX_PADDING + i * lineHeightPx;
    drawTextLine(ctx, line, drawX, drawY, fontSize, letterSpacing, Boolean(el.underline), color);
  }
}

function renderShapeElement(ctx, el) {
  const w = Math.max(4, el.width || 100);
  const h = Math.max(4, el.height || 100);
  const strokeWidth = Math.max(0, el.strokeWidth ?? 3);
  const hasFill = el.fillColor && el.fillColor !== 'transparent';
  const hasStroke = strokeWidth > 0 && el.strokeColor && el.strokeColor !== 'transparent';
  const pad = strokeWidth / 2;

  ctx.fillStyle = hasFill ? el.fillColor : 'transparent';
  ctx.strokeStyle = hasStroke ? el.strokeColor : 'transparent';
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const shapeType = el.shapeType || 'rectangle';

  if (shapeType === 'rectangle') {
    const rw = Math.max(1, w - strokeWidth);
    const rh = Math.max(1, h - strokeWidth);
    const radius = Math.min(el.cornerRadius || 0, rw / 2, rh / 2);
    ctx.beginPath();
    if (ctx.roundRect && radius > 0) {
      ctx.roundRect(pad, pad, rw, rh, radius);
    } else {
      ctx.rect(pad, pad, rw, rh);
    }
    if (hasFill) ctx.fill();
    if (hasStroke) ctx.stroke();
    return;
  }

  if (shapeType === 'circle') {
    ctx.beginPath();
    ctx.ellipse(
      w / 2,
      h / 2,
      Math.max(1, (w - strokeWidth) / 2),
      Math.max(1, (h - strokeWidth) / 2),
      0,
      0,
      Math.PI * 2
    );
    if (hasFill) ctx.fill();
    if (hasStroke) ctx.stroke();
    return;
  }

  if (shapeType === 'triangle') {
    ctx.beginPath();
    ctx.moveTo(w / 2, pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.lineTo(pad, h - pad);
    ctx.closePath();
    if (hasFill) ctx.fill();
    if (hasStroke) ctx.stroke();
    return;
  }

  if (shapeType === 'line') {
    const lineColor = hasStroke ? el.strokeColor : hasFill ? el.fillColor : '#8B5CF6';
    const effectiveStroke = Math.max(2, strokeWidth || 4);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = effectiveStroke;
    ctx.beginPath();
    ctx.moveTo(effectiveStroke / 2, h / 2);
    ctx.lineTo(w - effectiveStroke / 2, h / 2);
    ctx.stroke();
    return;
  }

  if (shapeType === 'arrow') {
    const lineColor = hasStroke ? el.strokeColor : hasFill ? el.fillColor : '#8B5CF6';
    const effectiveStroke = Math.max(2, strokeWidth || 4);
    const headSize = Math.min(w * 0.45, Math.max(effectiveStroke * 2.6, Math.min(h * 0.72, 36)));
    const tipX = w - effectiveStroke / 2;
    const startX = effectiveStroke / 2;
    const cy = h / 2;

    ctx.strokeStyle = lineColor;
    ctx.fillStyle = lineColor;
    ctx.lineWidth = effectiveStroke;

    ctx.beginPath();
    ctx.moveTo(startX, cy);
    ctx.lineTo(Math.max(startX, tipX - headSize * 0.75), cy);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tipX, cy);
    ctx.lineTo(tipX - headSize, cy - headSize * 0.58);
    ctx.lineTo(tipX - headSize, cy + headSize * 0.58);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * Render a single overlay element (text, shape, or sticker) onto a Canvas 2D context.
 */
export function renderElementToCanvas(ctx, element, stickerImageMap = {}) {
  ctx.save();
  ctx.globalAlpha = element.opacity ?? 1;

  const w = element.width || 100;
  const h = element.height || 100;
  const cx = (element.x || 0) + w / 2;
  const cy = (element.y || 0) + h / 2;

  ctx.translate(cx, cy);
  if (element.rotation) {
    ctx.rotate((element.rotation * Math.PI) / 180);
  }
  ctx.translate(-w / 2, -h / 2);

  if (element.type === 'text') {
    renderTextElement(ctx, element);
  } else if (element.type === 'shape') {
    renderShapeElement(ctx, element);
  } else if (element.type === 'sticker') {
    const stickerImg = stickerImageMap[element.stickerId];
    if (stickerImg) {
      ctx.drawImage(stickerImg, 0, 0, w, h);
    }
  }

  ctx.restore();
}

/**
 * Render the complete document (photo + transforms + filters + adjustments + drawing + elements)
 * onto the given canvas. Used for both live workspace preview and full-res export.
 */
export function renderDocumentToCanvas(
  canvas,
  doc,
  img,
  stickerImageMap = {},
  {
    includeOverlays = true,
    includeDrawing = true,
    backgroundColor = null,
    targetScale = 1,
  } = {}
) {
  if (!canvas || !doc || !img) return;
  const { width: docW, height: docH } = getTransformedDimensions(
    doc.width,
    doc.height,
    doc.transform?.rotation ?? 0
  );

  const pixelW = Math.max(1, Math.round(docW * targetScale));
  const pixelH = Math.max(1, Math.round(docH * targetScale));
  if (canvas.width !== pixelW) canvas.width = pixelW;
  if (canvas.height !== pixelH) canvas.height = pixelH;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, pixelW, pixelH);

  // Render photo layer (with transparency preserved until background composite)
  renderPhotoLayer(ctx, img, pixelW, pixelH, {
    transform: doc.transform,
    filterId: doc.filter,
    adjustments: doc.adjustments,
    blurScale: targetScale,
  });

  if (backgroundColor) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, pixelW, pixelH);
    ctx.restore();
  }

  if (includeDrawing && doc.strokes?.length > 0) {
    reusableStrokeCanvas = getOffscreenCanvas(reusableStrokeCanvas, pixelW, pixelH);
    const strokeCtx = reusableStrokeCanvas.getContext('2d');
    renderStrokesLayer(strokeCtx, doc.strokes, targetScale);
    ctx.drawImage(reusableStrokeCanvas, 0, 0, pixelW, pixelH);
  }

  if (includeOverlays && doc.elements?.length > 0) {
    ctx.save();
    ctx.scale(targetScale, targetScale);
    for (let i = 0; i < doc.elements.length; i += 1) {
      renderElementToCanvas(ctx, doc.elements[i], stickerImageMap);
    }
    ctx.restore();
  }
}

/**
 * Generate a Blob URL of the current base photo with transform (rotation/flip) applied,
 * without filters/adjustments, so Crop mode displays exact upright orientation.
 */
export async function createOrientedImageUrl(sourceUrl, transform) {
  const rotation = (((transform?.rotation ?? 0) % 360) + 360) % 360;
  const flipX = Boolean(transform?.flipX);
  const flipY = Boolean(transform?.flipY);

  if (rotation === 0 && !flipX && !flipY) {
    return { url: sourceUrl, isTemporary: false };
  }

  const img = await loadImageElement(sourceUrl);
  const { width, height } = getTransformedDimensions(img.naturalWidth, img.naturalHeight, rotation);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  renderPhotoLayer(ctx, img, width, height, {
    transform: { rotation, flipX, flipY },
    filterId: 'original',
    adjustments: DEFAULT_ADJUSTMENTS,
    blurScale: 1,
  });

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    throw new Error('Failed to orient image for cropping.');
  }
  return { url: URL.createObjectURL(blob), isTemporary: true };
}

/**
 * Compute bounding box dimensions of a rotated rectangle.
 */
export function getRotatedBoundingBox(width, height, rotationDeg) {
  const rad = (rotationDeg * Math.PI) / 180;
  return {
    width: Math.abs(Math.cos(rad) * width) + Math.abs(Math.sin(rad) * height),
    height: Math.abs(Math.sin(rad) * width) + Math.abs(Math.cos(rad) * height),
  };
}

/**
 * Crop an image at full pixel resolution (with optional fine rotation) and return a PNG Blob + URL.
 */
export async function getCroppedImageResult(imageSrc, pixelCrop, rotationDeg = 0) {
  const img = await loadImageElement(imageSrc);
  const cropW = Math.max(1, Math.round(pixelCrop.width));
  const cropH = Math.max(1, Math.round(pixelCrop.height));
  const cropX = Math.round(pixelCrop.x);
  const cropY = Math.round(pixelCrop.y);

  const outputCanvas = document.createElement('canvas');
  outputCanvas.width = cropW;
  outputCanvas.height = cropH;
  const outCtx = outputCanvas.getContext('2d');

  if (Math.abs(rotationDeg) < 0.01) {
    outCtx.drawImage(
      img,
      cropX,
      cropY,
      cropW,
      cropH,
      0,
      0,
      cropW,
      cropH
    );
  } else {
    const rotBox = getRotatedBoundingBox(img.naturalWidth, img.naturalHeight, rotationDeg);
    const rotW = Math.ceil(rotBox.width);
    const rotH = Math.ceil(rotBox.height);

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = rotW;
    tempCanvas.height = rotH;
    const tempCtx = tempCanvas.getContext('2d');

    tempCtx.translate(rotW / 2, rotH / 2);
    tempCtx.rotate((rotationDeg * Math.PI) / 180);
    tempCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

    outCtx.drawImage(
      tempCanvas,
      cropX,
      cropY,
      cropW,
      cropH,
      0,
      0,
      cropW,
      cropH
    );
  }

  const blob = await new Promise((resolve) => outputCanvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    throw new Error('Could not generate cropped image.');
  }
  return {
    url: URL.createObjectURL(blob),
    width: cropW,
    height: cropH,
    blob,
  };
}

/**
 * Generate small data-URL preview thumbnails for every filter preset using the current image.
 */
export function generateFilterThumbnails(img, transform, maxSide = 128) {
  if (!img) return {};
  const { width: baseW, height: baseH } = getTransformedDimensions(
    img.naturalWidth,
    img.naturalHeight,
    transform?.rotation ?? 0
  );
  const scale = Math.min(1, maxSide / Math.max(baseW, baseH));
  const thumbW = Math.max(24, Math.round(baseW * scale));
  const thumbH = Math.max(24, Math.round(baseH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = thumbW;
  canvas.height = thumbH;
  const ctx = canvas.getContext('2d');

  const thumbnails = {};
  for (let i = 0; i < FILTER_PRESETS.length; i += 1) {
    const preset = FILTER_PRESETS[i];
    renderPhotoLayer(ctx, img, thumbW, thumbH, {
      transform,
      filterId: preset.id,
      adjustments: DEFAULT_ADJUSTMENTS,
      blurScale: scale,
    });
    thumbnails[preset.id] = canvas.toDataURL('image/jpeg', 0.82);
  }
  return thumbnails;
}
