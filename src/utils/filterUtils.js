export const DEFAULT_ADJUSTMENTS = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  blur: 0,
  grayscale: 0,
  sepia: 0,
};

export const ADJUSTMENT_CONTROLS = [
  { key: 'brightness', label: 'Brightness', min: -100, max: 100, step: 1, unit: '' },
  { key: 'contrast', label: 'Contrast', min: -100, max: 100, step: 1, unit: '' },
  { key: 'saturation', label: 'Saturation', min: -100, max: 100, step: 1, unit: '' },
  { key: 'blur', label: 'Blur', min: 0, max: 20, step: 0.5, unit: 'px' },
  { key: 'grayscale', label: 'Grayscale', min: 0, max: 100, step: 1, unit: '%' },
  { key: 'sepia', label: 'Sepia', min: 0, max: 100, step: 1, unit: '%' },
];

export const FILTER_PRESETS = [
  {
    id: 'original',
    name: 'Original',
    filter: '',
    overlay: null,
    vignette: 0,
  },
  {
    id: 'grayscale',
    name: 'Grayscale',
    filter: 'grayscale(100%)',
    overlay: null,
    vignette: 0,
  },
  {
    id: 'sepia',
    name: 'Sepia',
    filter: 'sepia(85%) contrast(106%)',
    overlay: null,
    vignette: 0,
  },
  {
    id: 'vintage',
    name: 'Vintage',
    filter: 'sepia(45%) contrast(92%) brightness(106%) saturate(82%)',
    overlay: { color: 'rgba(218, 165, 90, 0.12)', blend: 'multiply' },
    vignette: 0.18,
  },
  {
    id: 'warm',
    name: 'Warm',
    filter: 'sepia(22%) saturate(135%) brightness(104%) hue-rotate(-8deg)',
    overlay: { color: 'rgba(255, 145, 50, 0.10)', blend: 'soft-light' },
    vignette: 0,
  },
  {
    id: 'cool',
    name: 'Cool',
    filter: 'saturate(112%) brightness(102%) contrast(106%) hue-rotate(14deg)',
    overlay: { color: 'rgba(56, 152, 255, 0.12)', blend: 'soft-light' },
    vignette: 0,
  },
  {
    id: 'dramatic',
    name: 'Dramatic',
    filter: 'contrast(145%) saturate(85%) brightness(92%)',
    overlay: null,
    vignette: 0.28,
  },
  {
    id: 'fade',
    name: 'Fade',
    filter: 'contrast(78%) brightness(112%) saturate(75%)',
    overlay: { color: 'rgba(235, 235, 245, 0.14)', blend: 'screen' },
    vignette: 0,
  },
  {
    id: 'noir',
    name: 'Noir',
    filter: 'grayscale(100%) contrast(155%) brightness(90%)',
    overlay: null,
    vignette: 0.34,
  },
  {
    id: 'invert',
    name: 'Invert',
    filter: 'invert(100%)',
    overlay: null,
    vignette: 0,
  },
];

export function getFilterPresetById(filterId) {
  return FILTER_PRESETS.find((preset) => preset.id === filterId) || FILTER_PRESETS[0];
}

/**
 * Build a unified CSS / Canvas 2D filter string from the active filter preset and adjustments.
 * @param {string} filterId
 * @param {object} adjustments
 * @param {number} blurScale - scale factor for preview canvases relative to full resolution
 * @returns {string}
 */
export function buildCanvasFilterString(filterId, adjustments = DEFAULT_ADJUSTMENTS, blurScale = 1) {
  const parts = [];
  const preset = getFilterPresetById(filterId);
  if (preset.filter) {
    parts.push(preset.filter);
  }

  const brightness = adjustments.brightness ?? 0;
  const contrast = adjustments.contrast ?? 0;
  const saturation = adjustments.saturation ?? 0;
  const blur = adjustments.blur ?? 0;
  const grayscale = adjustments.grayscale ?? 0;
  const sepia = adjustments.sepia ?? 0;

  if (brightness !== 0) {
    parts.push(`brightness(${Math.max(0, 100 + brightness)}%)`);
  }
  if (contrast !== 0) {
    parts.push(`contrast(${Math.max(0, 100 + contrast)}%)`);
  }
  if (saturation !== 0) {
    parts.push(`saturate(${Math.max(0, 100 + saturation)}%)`);
  }
  if (blur > 0) {
    parts.push(`blur(${(blur * blurScale).toFixed(2)}px)`);
  }
  if (grayscale > 0) {
    parts.push(`grayscale(${grayscale}%)`);
  }
  if (sepia > 0) {
    parts.push(`sepia(${sepia}%)`);
  }

  return parts.length > 0 ? parts.join(' ') : 'none';
}

export function areAdjustmentsDefault(adjustments = DEFAULT_ADJUSTMENTS) {
  return Object.keys(DEFAULT_ADJUSTMENTS).every(
    (key) => (adjustments[key] ?? DEFAULT_ADJUSTMENTS[key]) === DEFAULT_ADJUSTMENTS[key]
  );
}
