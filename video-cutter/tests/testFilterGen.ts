import assert from 'node:assert';

export function buildVideoFilter(videoWidth: number, videoHeight: number, template: string): string {
  const targetW = 1080;
  const targetH = 1920;
  const vw = videoWidth > 0 ? videoWidth : 640;
  const vh = videoHeight > 0 ? videoHeight : 360;
  const aspect = vw / vh;

  if (template === 'crop') {
    let scaleW: number;
    let scaleH: number;
    if (aspect > targetW / targetH) {
      scaleH = targetH;
      scaleW = Math.round((scaleH * aspect) / 2) * 2;
    } else {
      scaleW = targetW;
      scaleH = Math.round((scaleW / aspect) / 2) * 2;
    }
    const cropX = Math.floor((scaleW - targetW) / 4) * 2;
    const cropY = Math.floor((scaleH - targetH) / 4) * 2;
    return `[0:v]scale=${scaleW}:${scaleH},crop=1080:1920:${cropX}:${cropY}[vout]`;
  }

  // Calculate fit dimensions for Letterbox / Blur / Header
  let fitW: number;
  let fitH: number;
  if (aspect > targetW / targetH) {
    fitW = targetW;
    fitH = Math.round((fitW / aspect) / 2) * 2;
  } else {
    fitH = targetH;
    fitW = Math.round((fitH * aspect) / 2) * 2;
  }
  const padX = Math.floor((targetW - fitW) / 4) * 2;
  const padY = Math.floor((targetH - fitH) / 4) * 2;

  if (template === 'header') {
    return `[0:v]scale=${fitW}:${fitH},pad=1080:1920:${padX}:${padY}:black,drawbox=y=0:h=260:color=black@0.9:t=fill[vout]`;
  }

  if (template === 'blur') {
    // Ultra-fast 60fps WebAssembly blur: downscale background to 90x160, blur, scale up to 1080x1920
    return (
      `[0:v]split=2[v_bg][v_fg];` +
      `[v_bg]scale=90:160,boxblur=2:1,scale=1080:1920[bg];` +
      `[v_fg]scale=${fitW}:${fitH}[fg];` +
      `[bg][fg]overlay=${padX}:${padY}:eof_action=endall[vout]`
    );
  }

  // Default 'pad' (Clean Letterbox)
  return `[0:v]scale=${fitW}:${fitH},pad=1080:1920:${padX}:${padY}:black[vout]`;
}

// Test with 640x360:
const blurF = buildVideoFilter(640, 360, 'blur');
console.log('Generated Blur Filter:');
console.log(blurF);
assert.strictEqual(
  blurF,
  `[0:v]split=2[v_bg][v_fg];[v_bg]scale=90:160,boxblur=2:1,scale=1080:1920[bg];[v_fg]scale=1080:608[fg];[bg][fg]overlay=0:656:eof_action=endall[vout]`
);

const padF = buildVideoFilter(640, 360, 'pad');
console.log('Generated Pad Filter:');
console.log(padF);
assert.strictEqual(padF, `[0:v]scale=1080:608,pad=1080:1920:0:656:black[vout]`);

const cropF = buildVideoFilter(640, 360, 'crop');
console.log('Generated Crop Filter:');
console.log(cropF);
assert.strictEqual(cropF, `[0:v]scale=3414:1920,crop=1080:1920:1166:0[vout]`);

console.log('All filter strings verified successfully!');
