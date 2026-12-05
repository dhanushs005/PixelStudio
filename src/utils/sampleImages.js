export const SAMPLE_IMAGE_SPECS = [
  {
    id: 'mountain-sunset',
    title: 'Alpine Dusk',
    subtitle: 'Landscape • 1600×1000',
    width: 1600,
    height: 1000,
    filename: 'alpine-dusk.png',
  },
  {
    id: 'neon-geometry',
    title: 'Prism Studio',
    subtitle: 'Abstract • 1280×1280',
    width: 1280,
    height: 1280,
    filename: 'prism-studio.png',
  },
  {
    id: 'botanical-editorial',
    title: 'Minimal Arch',
    subtitle: 'Editorial • 1400×1050',
    width: 1400,
    height: 1050,
    filename: 'minimal-arch.png',
  },
];

function drawMountainSunset(ctx, w, h) {
  // Sunset sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  sky.addColorStop(0, '#1B143D');
  sky.addColorStop(0.35, '#5B2A6E');
  sky.addColorStop(0.68, '#D95B43');
  sky.addColorStop(1, '#F6B352');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Subtle stars
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  const starCoords = [
    [0.12, 0.1], [0.22, 0.16], [0.35, 0.08], [0.48, 0.14],
    [0.64, 0.09], [0.78, 0.15], [0.89, 0.11], [0.18, 0.24], [0.73, 0.22],
  ];
  for (const [sx, sy] of starCoords) {
    ctx.beginPath();
    ctx.arc(w * sx, h * sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sun glow
  const sunX = w * 0.56;
  const sunY = h * 0.51;
  const glow = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, w * 0.28);
  glow.addColorStop(0, 'rgba(255, 240, 175, 0.95)');
  glow.addColorStop(0.25, 'rgba(255, 196, 102, 0.65)');
  glow.addColorStop(1, 'rgba(255, 140, 66, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#FFF3C4';
  ctx.beginPath();
  ctx.arc(sunX, sunY, w * 0.068, 0, Math.PI * 2);
  ctx.fill();

  // Distant ridge
  ctx.fillStyle = '#4B2852';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.66);
  ctx.lineTo(w * 0.14, h * 0.48);
  ctx.lineTo(w * 0.3, h * 0.59);
  ctx.lineTo(w * 0.48, h * 0.44);
  ctx.lineTo(w * 0.67, h * 0.58);
  ctx.lineTo(w * 0.85, h * 0.43);
  ctx.lineTo(w, h * 0.56);
  ctx.lineTo(w, h * 0.72);
  ctx.lineTo(0, h * 0.72);
  ctx.closePath();
  ctx.fill();

  // Mid ridge
  ctx.fillStyle = '#2A183B';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.7);
  ctx.lineTo(w * 0.18, h * 0.56);
  ctx.lineTo(w * 0.36, h * 0.66);
  ctx.lineTo(w * 0.58, h * 0.52);
  ctx.lineTo(w * 0.78, h * 0.65);
  ctx.lineTo(w, h * 0.57);
  ctx.lineTo(w, h * 0.74);
  ctx.lineTo(0, h * 0.74);
  ctx.closePath();
  ctx.fill();

  // Lake water reflection
  const lake = ctx.createLinearGradient(0, h * 0.7, 0, h);
  lake.addColorStop(0, '#D46E5A');
  lake.addColorStop(0.35, '#4A2454');
  lake.addColorStop(1, '#120C21');
  ctx.fillStyle = lake;
  ctx.fillRect(0, h * 0.7, w, h * 0.3);

  // Shimmering water lines
  ctx.fillStyle = 'rgba(255, 224, 150, 0.38)';
  for (let i = 0; i < 14; i += 1) {
    const ry = h * (0.725 + i * 0.018);
    const rw = w * (0.14 - i * 0.006);
    ctx.fillRect(sunX - rw / 2 + Math.sin(i) * 14, ry, Math.max(24, rw), 4);
  }

  // Foreground silhouettes
  ctx.fillStyle = '#110B1C';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.lineTo(w * 0.25, h * 0.82);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w, h * 0.69);
  ctx.lineTo(w * 0.72, h * 0.84);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
}

function drawNeonGeometry(ctx, w, h) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0D0B1A');
  bg.addColorStop(0.5, '#17153B');
  bg.addColorStop(1, '#0F172A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Glowing spheres
  const orb1 = ctx.createRadialGradient(w * 0.32, h * 0.36, 10, w * 0.32, h * 0.36, w * 0.35);
  orb1.addColorStop(0, 'rgba(139, 92, 246, 0.85)');
  orb1.addColorStop(0.45, 'rgba(139, 92, 246, 0.25)');
  orb1.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, w, h);

  const orb2 = ctx.createRadialGradient(w * 0.72, h * 0.66, 10, w * 0.72, h * 0.66, w * 0.34);
  orb2.addColorStop(0, 'rgba(56, 189, 248, 0.78)');
  orb2.addColorStop(0.5, 'rgba(236, 72, 153, 0.22)');
  orb2.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, w, h);

  // Geometric prism ring
  ctx.strokeStyle = 'rgba(250, 250, 250, 0.22)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, w * 0.3, 0, Math.PI * 2);
  ctx.stroke();

  // Layered gradient glass cards
  const cardGrad = ctx.createLinearGradient(w * 0.28, h * 0.28, w * 0.72, h * 0.72);
  cardGrad.addColorStop(0, '#A78BFA');
  cardGrad.addColorStop(0.5, '#EC4899');
  cardGrad.addColorStop(1, '#38BDF8');

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.22);
  ctx.fillStyle = cardGrad;
  ctx.beginPath();
  ctx.roundRect(-w * 0.22, -h * 0.22, w * 0.44, h * 0.44, 48);
  ctx.fill();

  ctx.rotate(0.44);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(-w * 0.16, -h * 0.16, w * 0.32, h * 0.32, 36);
  ctx.stroke();
  ctx.restore();

  // Accent floating circle
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.28, w * 0.055, 0, Math.PI * 2);
  ctx.fill();
}

function drawBotanicalEditorial(ctx, w, h) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#F5EFE6');
  bg.addColorStop(1, '#E8DFCA');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Warm terracotta arch
  const archGrad = ctx.createLinearGradient(0, h * 0.15, 0, h);
  archGrad.addColorStop(0, '#D97757');
  archGrad.addColorStop(1, '#AE5338');
  ctx.fillStyle = archGrad;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.46, w * 0.22, Math.PI, 0);
  ctx.lineTo(w * 0.72, h);
  ctx.lineTo(w * 0.28, h);
  ctx.closePath();
  ctx.fill();

  // Sun disc behind arch
  ctx.fillStyle = '#EAB308';
  ctx.beginPath();
  ctx.arc(w * 0.68, h * 0.26, w * 0.075, 0, Math.PI * 2);
  ctx.fill();

  // Botanical leaves silhouette
  ctx.fillStyle = '#1E3A2F';
  const drawLeaf = (cx, cy, rx, ry, angle) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  ctx.strokeStyle = '#1E3A2F';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(w * 0.37, h);
  ctx.quadraticCurveTo(w * 0.44, h * 0.65, w * 0.56, h * 0.36);
  ctx.stroke();

  drawLeaf(w * 0.42, h * 0.74, 58, 22, -0.5);
  drawLeaf(w * 0.51, h * 0.67, 62, 22, 0.35);
  drawLeaf(w * 0.46, h * 0.56, 54, 20, -0.55);
  drawLeaf(w * 0.56, h * 0.5, 56, 20, 0.32);
  drawLeaf(w * 0.54, h * 0.38, 46, 18, -0.2);

  // Subtle floor shadow strip
  ctx.fillStyle = 'rgba(30, 58, 47, 0.08)';
  ctx.fillRect(0, h * 0.88, w, h * 0.12);
}

/**
 * Create a local File object for one of the built-in sample images using HTML Canvas.
 */
export async function createSampleImageFile(sampleId) {
  const spec = SAMPLE_IMAGE_SPECS.find((item) => item.id === sampleId) || SAMPLE_IMAGE_SPECS[0];
  const canvas = document.createElement('canvas');
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');

  if (spec.id === 'mountain-sunset') {
    drawMountainSunset(ctx, spec.width, spec.height);
  } else if (spec.id === 'neon-geometry') {
    drawNeonGeometry(ctx, spec.width, spec.height);
  } else {
    drawBotanicalEditorial(ctx, spec.width, spec.height);
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    throw new Error('Failed to generate sample image.');
  }
  return new File([blob], spec.filename, { type: 'image/png' });
}

/**
 * Generate a lightweight thumbnail data URL for the sample picker card.
 */
export function getSampleThumbnailUrl(sampleId) {
  const spec = SAMPLE_IMAGE_SPECS.find((item) => item.id === sampleId) || SAMPLE_IMAGE_SPECS[0];
  const scale = 240 / spec.width;
  const w = Math.round(spec.width * scale);
  const h = Math.round(spec.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (spec.id === 'mountain-sunset') {
    drawMountainSunset(ctx, w, h);
  } else if (spec.id === 'neon-geometry') {
    drawNeonGeometry(ctx, w, h);
  } else {
    drawBotanicalEditorial(ctx, w, h);
  }

  return canvas.toDataURL('image/png');
}
