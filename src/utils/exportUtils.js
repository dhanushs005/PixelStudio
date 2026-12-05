import { preloadStickersForElements } from '../features/stickers/stickerData.js';
import { renderDocumentToCanvas } from './canvasUtils.js';
import { getTransformedDimensions, loadImageElement } from './imageUtils.js';

/**
 * Generate an exported Blob for the current edited document at full resolution.
 */
export async function exportDocumentToBlob(doc, { format = 'png', quality = 0.92 } = {}) {
  if (!doc || !doc.source) {
    throw new Error('No image is loaded to export.');
  }

  const [img, stickerImageMap] = await Promise.all([
    loadImageElement(doc.source),
    preloadStickersForElements(doc.elements),
  ]);

  const { width, height } = getTransformedDimensions(
    doc.width,
    doc.height,
    doc.transform?.rotation ?? 0
  );

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const isJpeg = format === 'jpeg' || format === 'jpg';
  const mimeType = isJpeg ? 'image/jpeg' : 'image/png';

  renderDocumentToCanvas(canvas, doc, img, stickerImageMap, {
    includeOverlays: true,
    includeDrawing: true,
    backgroundColor: isJpeg ? '#FFFFFF' : null,
    targetScale: 1,
  });

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, mimeType, isJpeg ? quality : undefined);
  });

  if (!blob) {
    throw new Error('Failed to generate exported image file.');
  }

  return { blob, width, height, mimeType };
}

/**
 * Trigger a browser download for a generated Blob.
 */
export function downloadBlobFile(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}
