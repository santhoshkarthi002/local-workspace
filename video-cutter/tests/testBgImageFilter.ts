import assert from 'node:assert';

export interface BgFilterParams {
  videoWidth: number;
  videoHeight: number;
  canvasAspect: 'original' | '9:16' | '16:9' | '1:1';
  scale: number;
  borderWidth: number;
  borderColor: string;
  showFrame: boolean;
  bgInputIdx: number;
  quality?: '720p' | '1080p' | '540p';
}

export function buildBgImageFilter(params: BgFilterParams): {
  filter: string;
  targetW: number;
  targetH: number;
  fitW: number;
  fitH: number;
  posX: number;
  posY: number;
} {
  const is1080p = params.quality === '1080p';
  const is540p = params.quality === '540p';
  const maxDim = is1080p ? 1920 : is540p ? 960 : 1280;
  const minDim = is1080p ? 1080 : is540p ? 540 : 720;

  let targetW = maxDim;
  let targetH = minDim;
  if (params.canvasAspect === '9:16') {
    targetW = minDim;
    targetH = maxDim;
  } else if (params.canvasAspect === '1:1') {
    targetW = minDim;
    targetH = minDim;
  } else if (params.canvasAspect === '16:9') {
    targetW = maxDim;
    targetH = minDim;
  } else {
    const vw = params.videoWidth > 0 ? params.videoWidth : 16;
    const vh = params.videoHeight > 0 ? params.videoHeight : 9;
    const aspect = vw / vh;
    if (aspect >= 1) {
      targetW = maxDim;
      targetH = Math.round((maxDim / aspect) / 2) * 2;
    } else {
      targetH = maxDim;
      targetW = Math.round((maxDim * aspect) / 2) * 2;
    }
  }

  const vw = params.videoWidth > 0 ? params.videoWidth : 16;
  const vh = params.videoHeight > 0 ? params.videoHeight : 9;
  const videoAspect = vw / vh;

  const scale = Math.min(0.95, Math.max(0.4, params.scale || 0.8));
  const maxW = targetW * scale;
  const maxH = targetH * scale;

  let fitW: number;
  let fitH: number;
  if (maxW / maxH > videoAspect) {
    fitH = Math.round(maxH / 2) * 2;
    fitW = Math.round((fitH * videoAspect) / 2) * 2;
  } else {
    fitW = Math.round(maxW / 2) * 2;
    fitH = Math.round((fitW / videoAspect) / 2) * 2;
  }

  const showFrame = params.showFrame !== false;
  const rawBorder = showFrame ? (params.borderWidth ?? 8) : 0;
  const b = Math.min(rawBorder, Math.floor(fitW / 8), Math.floor(fitH / 8));

  let fgFilter = '';
  if (b > 0) {
    const innerW = Math.max(2, Math.floor((fitW - 2 * b) / 2) * 2);
    const innerH = Math.max(2, Math.floor((fitH - 2 * b) / 2) * 2);
    const outerW = innerW + 2 * b;
    const outerH = innerH + 2 * b;
    fitW = outerW;
    fitH = outerH;
    const hexColor = (params.borderColor || '#22c55e').replace('#', '');
    fgFilter = `[0:v]scale=${innerW}:${innerH},pad=${outerW}:${outerH}:${b}:${b}:color=0x${hexColor}[fg]`;
  } else {
    fgFilter = `[0:v]scale=${fitW}:${fitH}[fg]`;
  }

  const posX = Math.floor((targetW - fitW) / 4) * 2;
  const posY = Math.floor((targetH - fitH) / 4) * 2;

  // Ultra-fast overlay: background image is pre-scaled by prepareImageForFfmpeg
  const filter =
    `${fgFilter};` +
    `[${params.bgInputIdx}:v][fg]overlay=${posX}:${posY}:eof_action=endall:shortest=1[vout]`;

  return { filter, targetW, targetH, fitW, fitH, posX, posY };
}

console.log('Testing Background Image Filter generation...');

// Test 1: 16:9 Landscape Canvas (Fast 720p Social Standard)
const test1 = buildBgImageFilter({
  videoWidth: 1920,
  videoHeight: 1080,
  canvasAspect: '16:9',
  quality: '720p',
  scale: 0.8,
  borderWidth: 8,
  borderColor: '#22c55e',
  showFrame: true,
  bgInputIdx: 1,
});

console.log('\n--- Test 1 (16:9 Landscape 720p - 3.5x Faster) ---');
console.log('Filter:', test1.filter);
console.log('Canvas:', `${test1.targetW}x${test1.targetH}`);
console.log('Fitted Frame:', `${test1.fitW}x${test1.fitH}`);
console.log('Position:', `X=${test1.posX}, Y=${test1.posY}`);

assert.strictEqual(test1.targetW, 1280);
assert.strictEqual(test1.targetH, 720);
assert.strictEqual(test1.targetW % 2, 0);
assert.strictEqual(test1.targetH % 2, 0);
assert.strictEqual(test1.fitW % 2, 0);
assert.strictEqual(test1.fitH % 2, 0);
assert.strictEqual(test1.posX % 2, 0);
assert.strictEqual(test1.posY % 2, 0);
assert.ok(test1.filter.includes('color=0x22c55e'));
assert.ok(test1.filter.includes('eof_action=endall:shortest=1'));

// Test 2: 9:16 Vertical Canvas (720x1280 Reels / Shorts)
const test2 = buildBgImageFilter({
  videoWidth: 1920,
  videoHeight: 1080,
  canvasAspect: '9:16',
  quality: '720p',
  scale: 0.85,
  borderWidth: 6,
  borderColor: '#06b6d4',
  showFrame: true,
  bgInputIdx: 1,
});

console.log('\n--- Test 2 (9:16 Vertical Reels 720x1280) ---');
console.log('Filter:', test2.filter);
console.log('Canvas:', `${test2.targetW}x${test2.targetH}`);
console.log('Fitted Frame:', `${test2.fitW}x${test2.fitH}`);

assert.strictEqual(test2.targetW, 720);
assert.strictEqual(test2.targetH, 1280);
assert.strictEqual(test2.fitW % 2, 0);
assert.strictEqual(test2.fitH % 2, 0);
assert.strictEqual(test2.posX % 2, 0);
assert.strictEqual(test2.posY % 2, 0);
assert.ok(test2.filter.includes('color=0x06b6d4'));

// Test 3: 1080p Full HD Option
const test3 = buildBgImageFilter({
  videoWidth: 1920,
  videoHeight: 1080,
  canvasAspect: '16:9',
  quality: '1080p',
  scale: 0.8,
  borderWidth: 8,
  borderColor: '#22c55e',
  showFrame: true,
  bgInputIdx: 1,
});

console.log('\n--- Test 3 (1080p Full HD) ---');
console.log('Canvas:', `${test3.targetW}x${test3.targetH}`);
assert.strictEqual(test3.targetW, 1920);
assert.strictEqual(test3.targetH, 1080);

console.log('\nAll Background Image Filter tests passed successfully!');
