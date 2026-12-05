export const STICKER_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'stars', label: 'Stars' },
  { id: 'hearts', label: 'Hearts' },
  { id: 'arrows', label: 'Arrows' },
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'bubbles', label: 'Bubbles' },
  { id: 'decorative', label: 'Decor' },
];

export const STICKER_ITEMS = [
  // Stars
  {
    id: 'star-gold',
    name: 'Classic Star',
    category: 'stars',
    viewBox: '0 0 120 120',
    svgContent: `<polygon points="60,8 75,41 112,46 85,71 92,108 60,90 28,108 35,71 8,46 45,41" fill="#FACC15" stroke="#CA8A04" stroke-width="4" stroke-linejoin="round"/><polygon points="60,20 70,44 96,48 77,66 82,92 60,79 38,92 43,66 24,48 50,44" fill="#FEF08A" fill-opacity="0.45"/>`,
  },
  {
    id: 'star-badge',
    name: 'Starburst',
    category: 'stars',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M60 6L71 24L91 16L91 37L112 42L101 60L112 78L91 83L91 104L71 96L60 114L49 96L29 104L29 83L8 78L19 60L8 42L29 37L29 16L49 24Z" fill="#8B5CF6" stroke="#DDD6FE" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="60" r="22" fill="#A78BFA" fill-opacity="0.35"/>`,
  },
  {
    id: 'star-shoot',
    name: 'Shooting Star',
    category: 'stars',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M16 94C32 78 46 66 64 56" stroke="#FBBF24" stroke-width="6" stroke-linecap="round"/><path d="M22 72C36 62 48 54 62 48" stroke="#FDE68A" stroke-width="4" stroke-linecap="round"/><path d="M34 102C44 88 54 78 68 68" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/><polygon points="82,18 90,38 112,40 95,54 100,75 82,64 64,75 69,54 52,40 74,38" fill="#FACC15" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/>`,
  },

  // Hearts
  {
    id: 'heart-classic',
    name: 'Ruby Heart',
    category: 'hearts',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M60 102C60 102 14 74 14 42C14 25 27 14 42 14C51 14 57 19 60 25C63 19 69 14 78 14C93 14 106 25 106 42C106 74 60 102 60 102Z" fill="#F43F5E" stroke="#9F1239" stroke-width="4" stroke-linejoin="round"/><path d="M32 32C28 36 27 42 29 47" stroke="#FDA4AF" stroke-width="5" stroke-linecap="round"/>`,
  },
  {
    id: 'heart-duo',
    name: 'Twin Hearts',
    category: 'hearts',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M46 88C46 88 14 67 14 44C14 32 23 24 34 24C40 24 44 27 46 32C48 27 52 24 58 24C69 24 78 32 78 44C78 67 46 88 46 88Z" fill="#EC4899" stroke="#9D174D" stroke-width="3.5"/><path d="M80 96C80 96 54 80 54 61C54 51 61 45 70 45C75 45 78 48 80 52C82 48 85 45 90 45C99 45 106 51 106 61C106 80 80 96 80 96Z" fill="#A855F7" stroke="#6B21A8" stroke-width="3.5"/>`,
  },
  {
    id: 'heart-outline',
    name: 'Neon Heart',
    category: 'hearts',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M60 100C60 100 16 72 16 42C16 26 28 16 42 16C51 16 57 21 60 27C63 21 69 16 78 16C92 16 104 26 104 42C104 72 60 100 60 100Z" fill="#8B5CF6" fill-opacity="0.2" stroke="#A78BFA" stroke-width="7" stroke-linejoin="round"/>`,
  },

  // Arrows
  {
    id: 'arrow-bold',
    name: 'Bold Pointer',
    category: 'arrows',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M16 50H66V28L106 60L66 92V70H16V50Z" fill="#8B5CF6" stroke="#EDE9FE" stroke-width="4" stroke-linejoin="round"/>`,
  },
  {
    id: 'arrow-curved',
    name: 'Curved Swoop',
    category: 'arrows',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M22 92C22 50 48 30 92 32" fill="none" stroke="#38BDF8" stroke-width="9" stroke-linecap="round"/><path d="M74 14L100 32L76 52" fill="none" stroke="#38BDF8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'arrow-double',
    name: 'Chevron Flow',
    category: 'arrows',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M20 30L50 60L20 90" fill="none" stroke="#F472B6" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 30L82 60L52 90" fill="none" stroke="#A78BFA" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 30L106 60L84 90" fill="none" stroke="#38BDF8" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
  },

  // Sparkles
  {
    id: 'sparkle-four',
    name: 'Prism Sparkle',
    category: 'sparkles',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M60 10C63 40 80 57 110 60C80 63 63 80 60 110C57 80 40 63 10 60C40 57 57 40 60 10Z" fill="#C4B5FD" stroke="#7C3AED" stroke-width="4" stroke-linejoin="round"/>`,
  },
  {
    id: 'sparkle-trio',
    name: 'Sparkle Trio',
    category: 'sparkles',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M48 18C50 38 62 50 82 52C62 54 50 66 48 86C46 66 34 54 14 52C34 50 46 38 48 18Z" fill="#FDE047" stroke="#CA8A04" stroke-width="3"/><path d="M90 66C91 77 98 84 108 85C98 86 91 93 90 104C89 93 82 86 72 85C82 84 89 77 90 66Z" fill="#FEF08A" stroke="#CA8A04" stroke-width="2.5"/><path d="M88 18C89 26 94 31 102 32C94 33 89 38 88 46C87 38 82 33 74 32C82 31 87 26 88 18Z" fill="#FDE047"/>`,
  },
  {
    id: 'sparkle-burst',
    name: 'Magic Flare',
    category: 'sparkles',
    viewBox: '0 0 120 120',
    svgContent: `<circle cx="60" cy="60" r="16" fill="#34D399"/><path d="M60 12V34M60 86V108M12 60H34M86 60H108M26 26L41 41M79 79L94 94M94 26L79 41M41 79L26 94" stroke="#6EE7B7" stroke-width="7" stroke-linecap="round"/>`,
  },

  // Speech Bubbles
  {
    id: 'bubble-chat',
    name: 'Speech Bubble',
    category: 'bubbles',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M18 24H102C106 24 110 28 110 32V76C110 80 106 84 102 84H48L24 104V84H18C14 84 10 80 10 76V32C10 28 14 24 18 24Z" fill="#FAFAFA" stroke="#27272A" stroke-width="4" stroke-linejoin="round"/><circle cx="42" cy="54" r="5" fill="#8B5CF6"/><circle cx="60" cy="54" r="5" fill="#8B5CF6"/><circle cx="78" cy="54" r="5" fill="#8B5CF6"/>`,
  },
  {
    id: 'bubble-thought',
    name: 'Thought Cloud',
    category: 'bubbles',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M36 74C22 74 12 64 12 52C12 42 20 34 30 33C34 21 46 14 59 14C74 14 87 24 90 38C101 40 109 49 109 60C109 71 99 78 86 78H36Z" fill="#F4F4F5" stroke="#3F3F46" stroke-width="4" stroke-linejoin="round"/><circle cx="34" cy="92" r="7" fill="#F4F4F5" stroke="#3F3F46" stroke-width="3"/><circle cx="20" cy="105" r="4.5" fill="#F4F4F5" stroke="#3F3F46" stroke-width="2.5"/>`,
  },
  {
    id: 'bubble-pop',
    name: 'Wow Pop',
    category: 'bubbles',
    viewBox: '0 0 120 120',
    svgContent: `<polygon points="60,8 73,28 98,18 92,42 114,54 94,68 104,92 78,86 64,110 50,86 24,94 32,70 10,56 32,42 24,18 48,28" fill="#FBBF24" stroke="#18181B" stroke-width="4" stroke-linejoin="round"/><text x="60" y="68" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="24" fill="#18181B">WOW!</text>`,
  },

  // Decorative Symbols
  {
    id: 'decor-crown',
    name: 'Royal Crown',
    category: 'decorative',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M16 86L10 38L38 58L60 24L82 58L110 38L104 86H16Z" fill="#FBBF24" stroke="#92400E" stroke-width="4" stroke-linejoin="round"/><rect x="16" y="90" width="88" height="12" rx="4" fill="#F59E0B" stroke="#92400E" stroke-width="3.5"/><circle cx="60" cy="20" r="6" fill="#FEF08A"/><circle cx="10" cy="34" r="5" fill="#FEF08A"/><circle cx="110" cy="34" r="5" fill="#FEF08A"/>`,
  },
  {
    id: 'decor-bolt',
    name: 'Lightning Bolt',
    category: 'decorative',
    viewBox: '0 0 120 120',
    svgContent: `<polygon points="68,10 24,66 56,66 48,110 96,52 64,52" fill="#FACC15" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>`,
  },
  {
    id: 'decor-check',
    name: 'Verified Seal',
    category: 'decorative',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M60 10L71 21L87 18L92 33L107 38L104 54L114 66L102 77L102 93L87 96L77 109L60 104L43 109L33 96L18 93L18 77L6 66L16 54L13 38L28 33L33 18L49 21Z" fill="#8B5CF6" stroke="#DDD6FE" stroke-width="3.5"/><path d="M40 62L54 76L82 46" fill="none" stroke="#FAFAFA" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'decor-sun',
    name: 'Golden Sun',
    category: 'decorative',
    viewBox: '0 0 120 120',
    svgContent: `<circle cx="60" cy="60" r="26" fill="#F59E0B" stroke="#FEF08A" stroke-width="4"/><path d="M60 10V24M60 96V110M10 60H24M96 60H110M24 24L34 34M86 86L96 96M96 24L86 34M34 86L24 96" stroke="#FBBF24" stroke-width="7" stroke-linecap="round"/>`,
  },
  {
    id: 'decor-frame',
    name: 'Focus Corner',
    category: 'decorative',
    viewBox: '0 0 120 120',
    svgContent: `<path d="M16 42V16H42M78 16H104V42M104 78V104H78M42 104H16V78" fill="none" stroke="#A78BFA" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="60" cy="60" r="10" fill="none" stroke="#FAFAFA" stroke-width="4"/>`,
  },
];

export function getStickerById(id) {
  return STICKER_ITEMS.find((item) => item.id === id) || null;
}

const stickerImageCache = new Map();

/**
 * Rasterize an inline SVG sticker into a cached HTMLImageElement for Canvas 2D export.
 * @param {string} stickerId
 * @returns {Promise<HTMLImageElement | null>}
 */
export function loadStickerImage(stickerId) {
  if (stickerImageCache.has(stickerId)) {
    return stickerImageCache.get(stickerId);
  }

  const sticker = getStickerById(stickerId);
  if (!sticker) {
    return Promise.resolve(null);
  }

  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="${sticker.viewBox}">${sticker.svgContent}</svg>`;
  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;

  const promise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });

  stickerImageCache.set(stickerId, promise);
  return promise;
}

/**
 * Preload all stickers currently present in an elements list before Canvas export.
 */
export async function preloadStickersForElements(elements = []) {
  const stickerIds = [...new Set(elements.filter((el) => el.type === 'sticker').map((el) => el.stickerId))];
  const entries = await Promise.all(
    stickerIds.map(async (id) => [id, await loadStickerImage(id)])
  );
  return Object.fromEntries(entries.filter(([, img]) => Boolean(img)));
}
