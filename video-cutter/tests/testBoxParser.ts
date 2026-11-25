import { parseMvhdFromBuffer } from '../src/utils/formatters.ts';

// Mock File implementation for testing in Node
class MockFile {
  private buffer: Buffer;
  public size: number;

  constructor(buffer: Buffer) {
    this.buffer = buffer;
    this.size = buffer.length;
  }

  slice(start: number, end?: number) {
    const s = Math.max(0, start);
    const e = end !== undefined ? Math.min(this.size, end) : this.size;
    const sub = this.buffer.subarray(s, e);
    return {
      arrayBuffer: async () => sub.buffer.slice(sub.byteOffset, sub.byteOffset + sub.byteLength),
    };
  }
}

async function parseMp4Boxes(file: MockFile): Promise<number | null> {
  try {
    let offset = 0;
    let iteration = 0;

    while (offset < file.size && iteration < 30) {
      iteration++;
      const headerBuf = await file.slice(offset, offset + 16).arrayBuffer();
      if (headerBuf.byteLength < 8) break;

      const view = new DataView(headerBuf);
      let boxSize = view.getUint32(0);
      const type = String.fromCharCode(
        view.getUint8(4),
        view.getUint8(5),
        view.getUint8(6),
        view.getUint8(7)
      );

      let headerLen = 8;
      if (boxSize === 1) {
        if (headerBuf.byteLength < 16) break;
        const high = view.getUint32(8);
        const low = view.getUint32(12);
        boxSize = high * 2 ** 32 + low;
        headerLen = 16;
      } else if (boxSize === 0) {
        boxSize = file.size - offset;
      }

      if (type === 'moov') {
        // Read up to 8MB of moov to find mvhd
        const moovBuf = await file
          .slice(offset, Math.min(file.size, offset + Math.min(boxSize, 8 * 1024 * 1024)))
          .arrayBuffer();
        const dur = parseMvhdFromBuffer(new Uint8Array(moovBuf));
        if (dur && dur > 0) return dur;
      }

      if (boxSize <= 0 || isNaN(boxSize)) break;
      offset += boxSize;
    }

    // Fallback: Check last 35 MB if box traversal didn't locate moov
    if (file.size > 1024 * 1024) {
      const tailStart = Math.max(0, file.size - 35 * 1024 * 1024);
      const tailBuf = await file.slice(tailStart, file.size).arrayBuffer();
      const dur = parseMvhdFromBuffer(new Uint8Array(tailBuf));
      if (dur && dur > 0) return dur;
    }
  } catch (err) {
    console.warn('Error parsing boxes:', err);
  }

  return null;
}

// Build synthetic 40MB file where moov is 20MB after mdat
const ftyp = Buffer.from([0, 0, 0, 16, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32, 0, 0, 0, 0]);

const mdatHeader = Buffer.alloc(16);
mdatHeader.writeUInt32BE(1, 0); // 64-bit size
mdatHeader.write('mdat', 4, 'ascii');
const mdatTotalSize = 25 * 1024 * 1024; // 25MB mdat
mdatHeader.writeUInt32BE(0, 8);
mdatHeader.writeUInt32BE(mdatTotalSize, 12);
const mdatDummy = Buffer.alloc(1024); // mock data

const mvhd = Buffer.alloc(108);
mvhd.writeUInt32BE(108, 0);
mvhd.write('mvhd', 4, 'ascii');
mvhd.writeUInt8(0, 8); // version 0
mvhd.writeUInt32BE(1000, 20); // timescale = 1000
mvhd.writeUInt32BE(11605 * 1000, 24); // duration = 11605s

const moov = Buffer.concat([
  Buffer.from([0, 0, 0, 116, 0x6d, 0x6f, 0x6f, 0x76]),
  mvhd,
]);

// Total simulated file:
const fullBuf = Buffer.concat([ftyp, mdatHeader, Buffer.alloc(mdatTotalSize - 16), moov]);
const mockFile = new MockFile(fullBuf);

console.log('Testing parseMp4Boxes on mock file of size:', mockFile.size, 'bytes...');
parseMp4Boxes(mockFile).then((dur) => {
  console.log('Detected duration:', dur, 'seconds (', dur! / 3600, 'hours )');
  if (dur === 11605) {
    console.log('SUCCESS! Box jumping found moov after 25MB mdat atom effortlessly!');
  } else {
    console.error('FAILED to parse duration');
    process.exit(1);
  }
});
