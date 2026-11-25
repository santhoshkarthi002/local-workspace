import { describe, it } from 'node:test';
import assert from 'node:assert';
import { parseMvhdFromBuffer } from '../src/utils/formatters.ts';

// Create a synthetic MP4 buffer with ftyp, mdat, and moov/mvhd
function createMockMp4(timescale: number, durationSecs: number, moovAtEnd: boolean): Buffer {
  const ftyp = Buffer.from([
    0x00, 0x00, 0x00, 0x18, // size 24
    0x66, 0x74, 0x79, 0x70, // 'ftyp'
    0x69, 0x73, 0x6f, 0x6d, // 'isom'
    0x00, 0x00, 0x02, 0x00,
    0x69, 0x73, 0x6f, 0x6d,
    0x69, 0x73, 0x6f, 0x32,
  ]);

  // mvhd box (version 0): size 108 bytes
  const mvhd = Buffer.alloc(108);
  mvhd.writeUInt32BE(108, 0);
  mvhd.write('mvhd', 4, 'ascii');
  mvhd.writeUInt8(0, 8); // version 0
  mvhd.writeUInt32BE(timescale, 20); // timescale at offset 12 + 8 = 20
  mvhd.writeUInt32BE(Math.round(timescale * durationSecs), 24); // duration at offset 16 + 8 = 24

  const moov = Buffer.concat([
    Buffer.from([0x00, 0x00, 0x00, 116, 0x6d, 0x6f, 0x6f, 0x76]), // moov header
    mvhd,
  ]);

  const mdatHeader = Buffer.alloc(16);
  mdatHeader.writeUInt32BE(1, 0); // 64-bit size flag
  mdatHeader.write('mdat', 4, 'ascii');
  // 64-bit size: 1000000 bytes
  mdatHeader.writeUInt32BE(0, 8);
  mdatHeader.writeUInt32BE(1000000, 12);
  const mdatPayload = Buffer.alloc(100); // placeholder payload

  if (moovAtEnd) {
    return Buffer.concat([ftyp, mdatHeader, mdatPayload, moov]);
  } else {
    return Buffer.concat([ftyp, moov, mdatHeader, mdatPayload]);
  }
}

const mockBuf = createMockMp4(1000, 11605, true); // 3h 13m 25s
const parsed = parseMvhdFromBuffer(new Uint8Array(mockBuf));
console.log('Parsed duration:', parsed, 'Expected ~11605 seconds');
assert.strictEqual(Math.round(parsed!), 11605);
console.log('Test passed successfully!');
