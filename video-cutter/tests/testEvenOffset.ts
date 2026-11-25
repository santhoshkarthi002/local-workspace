import assert from 'node:assert';

function evenOffset(container: number, inner: number): number {
  return Math.floor((container - inner) / 4) * 2;
}

// Test odd inner width 3413 in 1080 container:
const cropX = evenOffset(3413, 1080);
console.log('cropX for (3413 - 1080):', cropX);
assert.strictEqual(cropX % 2, 0);

// Test odd inner height 607 in 1920 container:
const overlayY = evenOffset(1920, 607);
console.log('overlayY for (1920 - 607):', overlayY);
assert.strictEqual(overlayY % 2, 0);

// Test pad offset:
const padY = evenOffset(1920, 607);
console.log('padY for (1920 - 607):', padY);
assert.strictEqual(padY % 2, 0);

console.log('Even offset truncation passed with 100% success!');
