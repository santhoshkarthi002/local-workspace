import fs from 'fs';

export function parseMvhdFromBuffer(uint8: Uint8Array): number | null {
  const view = new DataView(uint8.buffer, uint8.byteOffset, uint8.byteLength);

  // Scan for 'mvhd' signature (0x6D, 0x76, 0x68, 0x64)
  for (let i = 0; i <= uint8.length - 36; i++) {
    if (
      uint8[i] === 0x6d &&
      uint8[i + 1] === 0x76 &&
      uint8[i + 2] === 0x68 &&
      uint8[i + 3] === 0x64
    ) {
      const version = uint8[i + 4];
      let timescale = 0;
      let duration = 0;

      if (version === 0 && i + 24 <= uint8.length) {
        timescale = view.getUint32(i + 16);
        duration = view.getUint32(i + 20);
      } else if (version === 1 && i + 36 <= uint8.length) {
        timescale = view.getUint32(i + 24);
        duration = Number(view.getBigUint64(i + 28));
      }

      if (timescale > 0 && duration > 0) {
        const secs = duration / timescale;
        if (secs > 0.05 && secs < 3600000) {
          return secs;
        }
      }
    }
  }

  return null;
}

const sampleBuf = fs.readFileSync('c:/workspace/local/local-workspace/video-cutter/public/sample-video.mp4');
const parsed = parseMvhdFromBuffer(new Uint8Array(sampleBuf));
console.log('Signature Scan Parsed Duration:', parsed, 'seconds');
