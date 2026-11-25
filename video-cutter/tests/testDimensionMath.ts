import assert from 'node:assert';

// Verify dimension calculations for 640x360
const inW = 640;
const inH = 360;

// 1. If scaling width to 1080 with -2 (nearest even number):
const outW = 1080;
const rawH = (inH / inW) * outW; // 607.5
const evenH = Math.round(rawH / 2) * 2; // 608

console.log(`Input: ${inW}x${inH} -> Output: ${outW}x${evenH}`);
assert.strictEqual(outW % 2, 0);
assert.strictEqual(evenH % 2, 0);

// Pad / overlay offsets:
const offsetY = (1920 - evenH) / 2;
console.log(`Overlay Y offset: (1920 - ${evenH}) / 2 = ${offsetY}`);
assert.strictEqual(offsetY % 1, 0, 'Offset Y must be an exact integer!');

console.log('Math test passed!');
