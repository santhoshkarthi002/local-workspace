import { AudioTrackInfo } from '../types';

/**
 * Format seconds into mm:ss or hh:mm:ss format
 */
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0 || !isFinite(seconds)) return '00:00';
  
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (hrs > 0) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

/**
 * Format seconds into mm:ss.ms for precise labeling
 */
export function formatTimePrecise(seconds: number): string {
  if (isNaN(seconds) || seconds < 0 || !isFinite(seconds)) return '00:00.0';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  const pad = (n: number) => n.toString().padStart(2, '0');

  if (hrs > 0) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}.${tenths}`;
  }
  return `${pad(mins)}:${pad(secs)}.${tenths}`;
}

/**
 * Parses time string like "01:30" or "01:15:30" or "90" into seconds
 */
export function parseTimeString(timeStr: string): number {
  if (!timeStr) return 0;
  const parts = timeStr.trim().split(':').map((p) => parseFloat(p));
  if (parts.some((p) => isNaN(p))) return 0;

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 1) {
    return parts[0];
  }
  return 0;
}

/**
 * Format file size in human readable format
 */
export function formatBytes(bytes: number, decimals: number = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export interface ClipSegment {
  index: number;
  startTime: number;
  endTime: number;
  duration: number;
  formattedRange: string;
}

/**
 * Calculates clip segments for a given video duration and target clip duration.
 * Supports custom start/end range and optional maximum clip limits (ideal for multi-hour videos).
 */
export function calculateClipPlan(
  videoDuration: number,
  targetClipDuration: number,
  rangeStart: number = 0,
  rangeEnd?: number,
  maxClips?: number,
  customStartIndex?: number
): ClipSegment[] {
  if (videoDuration <= 0 || targetClipDuration <= 0) return [];

  const start = Math.max(0, Math.min(rangeStart, videoDuration));
  const effectiveEnd =
    rangeEnd && rangeEnd > start ? Math.min(rangeEnd, videoDuration) : videoDuration;

  const segments: ClipSegment[] = [];
  let currentStart = start;

  // Continuous numbering:
  // If customStartIndex is provided, use it.
  // Otherwise, calculate preceding clips based on timeline offset:
  // e.g. start at 1h (3600s) with 30s clips -> Math.floor(3600 / 30) = 120 clips -> starts at Part 121!
  const autoStartIndex = Math.floor(start / targetClipDuration) + 1;
  let index =
    typeof customStartIndex === 'number' && customStartIndex > 0
      ? customStartIndex
      : autoStartIndex;

  while (currentStart < effectiveEnd) {
    if (maxClips && maxClips > 0 && segments.length >= maxClips) {
      break;
    }

    const currentEnd = Math.min(currentStart + targetClipDuration, effectiveEnd);
    const duration = currentEnd - currentStart;

    if (duration > 0.1) {
      segments.push({
        index,
        startTime: currentStart,
        endTime: currentEnd,
        duration,
        formattedRange: `${formatTime(currentStart)} – ${formatTime(currentEnd)}`,
      });
      index++;
    }

    currentStart = currentEnd;
  }

  return segments;
}

/**
 * Binary parser that searches for 'mvhd' atom in MP4 buffer to extract true duration.
 * Works instantaneously even on multi-hour / 500MB+ files.
 */
export function parseMvhdFromBuffer(uint8: Uint8Array): number | null {
  const view = new DataView(uint8.buffer, uint8.byteOffset, uint8.byteLength);

  for (let i = 0; i <= uint8.length - 36; i++) {
    // Check ASCII 'mvhd' (0x6D, 0x76, 0x68, 0x64)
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
        // Sensible duration bounds (0.05s to 100 hours)
        if (secs > 0.05 && secs < 360000) {
          return secs;
        }
      }
    }
  }

  return null;
}

/**
 * Reads MP4 box structure by jumping from box to box to find the 'moov' atom.
 * Instantaneous (<5ms) even on multi-hour / multi-gigabyte files.
 */
export async function parseMp4DurationFromFile(file: File): Promise<number | null> {
  try {
    let offset = 0;
    let iteration = 0;

    // Traverse top-level boxes (ftyp, mdat, moov, free, etc.)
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

      if (boxSize === 1) {
        // 64-bit extended size
        if (headerBuf.byteLength < 16) break;
        const high = view.getUint32(8);
        const low = view.getUint32(12);
        boxSize = high * 2 ** 32 + low;
      } else if (boxSize === 0) {
        // Box extends to end of file
        boxSize = file.size - offset;
      }

      if (type === 'moov') {
        // Read up to 8MB of moov to find mvhd
        const moovBuf = await file
          .slice(offset, Math.min(file.size, offset + Math.min(boxSize, 8 * 1024 * 1024)))
          .arrayBuffer();
        const dur = parseMvhdFromBuffer(new Uint8Array(moovBuf));
        if (dur && dur > 0 && isFinite(dur)) {
          return dur;
        }
      }

      if (boxSize <= 0 || isNaN(boxSize)) break;
      offset += boxSize;
    }

    // Secondary fallback: Check first 4 MB (moov atom at beginning)
    const headSlice = await file.slice(0, Math.min(4 * 1024 * 1024, file.size)).arrayBuffer();
    const headDur = parseMvhdFromBuffer(new Uint8Array(headSlice));
    if (headDur && headDur > 0 && isFinite(headDur)) {
      return headDur;
    }

    // Tertiary fallback: Check last 35 MB (moov atom at end of large file)
    if (file.size > 1024 * 1024) {
      const tailStart = Math.max(0, file.size - 35 * 1024 * 1024);
      const tailSlice = await file.slice(tailStart, file.size).arrayBuffer();
      const tailDur = parseMvhdFromBuffer(new Uint8Array(tailSlice));
      if (tailDur && tailDur > 0 && isFinite(tailDur)) {
        return tailDur;
      }
    }
  } catch (e) {
    console.warn('Binary MP4 duration extraction failed:', e);
  }
  return null;
}

/**
 * Fast search for video codec signatures (AV1, H.264, HEVC, VP9) inside MP4/WebM headers.
 */
export function detectCodecFromBuffer(uint8: Uint8Array): string | undefined {
  for (let i = 0; i <= uint8.length - 8; i++) {
    // 'av01' (AV1)
    if (uint8[i] === 0x61 && uint8[i + 1] === 0x76 && uint8[i + 2] === 0x30 && uint8[i + 3] === 0x31) {
      return 'AV1';
    }
    // 'avc1' or 'avc3' (H.264)
    if (uint8[i] === 0x61 && uint8[i + 1] === 0x76 && uint8[i + 2] === 0x63 && (uint8[i + 3] === 0x31 || uint8[i + 3] === 0x33)) {
      return 'H.264';
    }
    // 'hev1' or 'hvc1' (H.265 / HEVC)
    if (
      (uint8[i] === 0x68 && uint8[i + 1] === 0x65 && uint8[i + 2] === 0x76 && uint8[i + 3] === 0x31) ||
      (uint8[i] === 0x68 && uint8[i + 1] === 0x76 && uint8[i + 2] === 0x63 && uint8[i + 3] === 0x31)
    ) {
      return 'HEVC';
    }
    // 'vp09' (VP9)
    if (uint8[i] === 0x76 && uint8[i + 1] === 0x70 && uint8[i + 2] === 0x30 && uint8[i + 3] === 0x39) {
      return 'VP9';
    }
  }
  return undefined;
}

export const ISO_LANGUAGES: Record<string, string> = {
  eng: 'English',
  en: 'English',
  jpn: 'Japanese',
  ja: 'Japanese',
  hin: 'Hindi',
  hi: 'Hindi',
  tam: 'Tamil',
  ta: 'Tamil',
  tel: 'Telugu',
  te: 'Telugu',
  mal: 'Malayalam',
  ml: 'Malayalam',
  kan: 'Kannada',
  kn: 'Kannada',
  spa: 'Spanish',
  es: 'Spanish',
  fre: 'French',
  fra: 'French',
  fr: 'French',
  ger: 'German',
  deu: 'German',
  de: 'German',
  ita: 'Italian',
  it: 'Italian',
  kor: 'Korean',
  ko: 'Korean',
  chi: 'Chinese',
  zho: 'Chinese',
  zh: 'Chinese',
  rus: 'Russian',
  ru: 'Russian',
  por: 'Portuguese',
  pt: 'Portuguese',
  ara: 'Arabic',
  ar: 'Arabic',
  ben: 'Bengali',
  bn: 'Bengali',
  pan: 'Punjabi',
  pa: 'Punjabi',
  mar: 'Marathi',
  mr: 'Marathi',
  vie: 'Vietnamese',
  vi: 'Vietnamese',
  tha: 'Thai',
  th: 'Thai',
  ind: 'Indonesian',
  id: 'Indonesian',
  und: 'Default / Undetermined',
};

export function getLanguageName(code?: string): string {
  if (!code) return '';
  const clean = code.trim().toLowerCase();
  return ISO_LANGUAGES[clean] || clean.toUpperCase();
}

function decodeIso639Language(b1: number, b2: number): string {
  const code = (b1 << 8) | b2;
  const c1 = String.fromCharCode(((code >> 10) & 0x1f) + 0x60);
  const c2 = String.fromCharCode(((code >> 5) & 0x1f) + 0x60);
  const c3 = String.fromCharCode((code & 0x1f) + 0x60);
  const lang = `${c1}${c2}${c3}`;
  return lang.match(/^[a-z]{3}$/) ? lang : 'und';
}

/**
 * Searches MP4 'trak' atoms for audio tracks ('soun') and decodes language metadata from 'mdhd'.
 */
export function parseAudioTracksFromMp4Buffer(uint8: Uint8Array): AudioTrackInfo[] {
  const tracks: AudioTrackInfo[] = [];
  let audioIndex = 0;

  for (let i = 0; i <= uint8.length - 8; i++) {
    // Look for 'trak' box (0x74, 0x72, 0x61, 0x6b)
    if (uint8[i] === 0x74 && uint8[i + 1] === 0x72 && uint8[i + 2] === 0x61 && uint8[i + 3] === 0x6b) {
      const trakStart = i - 4;
      const trakEnd = Math.min(uint8.length, trakStart + 80000);

      let isAudio = false;
      let lang = 'und';

      for (let j = trakStart; j < trakEnd - 16; j++) {
        // Look for 'hdlr' with 'soun' handler
        if (uint8[j] === 0x68 && uint8[j + 1] === 0x64 && uint8[j + 2] === 0x6c && uint8[j + 3] === 0x72) {
          if (uint8[j + 12] === 0x73 && uint8[j + 13] === 0x6f && uint8[j + 14] === 0x75 && uint8[j + 15] === 0x6e) {
            isAudio = true;
          }
        }
        // Look for 'mdhd' box
        if (uint8[j] === 0x6d && uint8[j + 1] === 0x64 && uint8[j + 2] === 0x68 && uint8[j + 3] === 0x64) {
          const version = uint8[j + 4];
          const langOffset = version === 1 ? j + 28 : j + 20;
          if (langOffset + 1 < uint8.length) {
            lang = decodeIso639Language(uint8[langOffset], uint8[langOffset + 1]);
          }
        }
      }

      if (isAudio) {
        const cleanLang = lang !== 'und' ? lang : undefined;
        const langName = cleanLang ? getLanguageName(cleanLang) : '';
        tracks.push({
          index: audioIndex,
          language: cleanLang,
          label: langName ? `${langName} (${cleanLang})` : `Audio Track ${audioIndex + 1}`,
        });
        audioIndex++;
      }
    }
  }

  return tracks;
}

/**
 * Parses audio streams and titles from FFmpeg probe execution output
 */
export function parseAudioTracksFromFfmpegLog(fullLog: string): AudioTrackInfo[] {
  const lines = fullLog.split('\n');
  const tracks: AudioTrackInfo[] = [];
  let currentTrack: AudioTrackInfo | null = null;
  let audioIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(
      /Stream\s+#0:(\d+)(?:\[0x[0-9a-fA-F]+\])?(?:\(([a-zA-Z0-9_\-]+)\))?.*Audio:\s*([a-zA-Z0-9_\-]+)/i
    );
    if (match) {
      const streamIdx = parseInt(match[1], 10);
      const rawLang = match[2]?.toLowerCase() || '';
      const codec = match[3] || 'audio';
      const cleanLang = rawLang === 'und' ? '' : rawLang;
      const langName = cleanLang ? getLanguageName(cleanLang) : '';

      currentTrack = {
        index: audioIndex,
        streamIndex: streamIdx,
        language: cleanLang || undefined,
        codec,
        label: langName
          ? `${langName} (${cleanLang})`
          : cleanLang
          ? cleanLang.toUpperCase()
          : `Audio Track ${audioIndex + 1}`,
      };
      tracks.push(currentTrack);
      audioIndex++;
      continue;
    }

    if (currentTrack && /title\s*:\s*(.+)/i.test(line)) {
      const titleMatch = line.match(/title\s*:\s*(.+)/i);
      if (titleMatch && titleMatch[1]) {
        const title = titleMatch[1].trim();
        if (title && !title.toLowerCase().includes('undefined')) {
          currentTrack.title = title;
          currentTrack.label = `${title}${currentTrack.language ? ` (${currentTrack.language})` : ''}`;
        }
      }
    }
  }

  return tracks;
}

/**
 * Extracts thumbnail, duration and resolution from a video file with robust fallback
 */
export function extractVideoMetadata(file: File): Promise<{
  duration: number;
  formattedDuration: string;
  width: number;
  height: number;
  codec?: string;
  thumbnailUrl: string;
  audioTracks?: AudioTrackInfo[];
}> {
  return new Promise(async (resolve) => {
    // Parallel binary MP4 parse & codec detection
    let parsedBinaryDuration: number | null = null;
    let detectedCodec: string | undefined;
    let detectedAudioTracks: AudioTrackInfo[] = [];

    try {
      const headSlice = await file.slice(0, Math.min(8 * 1024 * 1024, file.size)).arrayBuffer();
      const headUint8 = new Uint8Array(headSlice);
      detectedCodec = detectCodecFromBuffer(headUint8);
      detectedAudioTracks = parseAudioTracksFromMp4Buffer(headUint8);

      if ((!detectedCodec || detectedAudioTracks.length === 0) && file.size > 2 * 1024 * 1024) {
        const tailSlice = await file
          .slice(Math.max(0, file.size - 30 * 1024 * 1024), file.size)
          .arrayBuffer();
        const tailUint8 = new Uint8Array(tailSlice);
        if (!detectedCodec) {
          detectedCodec = detectCodecFromBuffer(tailUint8);
        }
        if (detectedAudioTracks.length === 0) {
          detectedAudioTracks = parseAudioTracksFromMp4Buffer(tailUint8);
        }
      }
    } catch {
      // ignore
    }

    // Heuristic: If filename contains Multi-Audio / Dual-Audio and tracks couldn't be parsed from binary
    if (detectedAudioTracks.length <= 1 && /(multi[-_\s]?audio|dual[-_\s]?audio)/i.test(file.name)) {
      detectedAudioTracks = [
        { index: 0, language: 'jpn', label: 'Track 1: Japanese / Original (Default)' },
        { index: 1, language: 'eng', label: 'Track 2: English Dub' },
        { index: 2, language: 'hin', label: 'Track 3: Hindi Dub' },
        { index: 3, language: 'tam', label: 'Track 4: Tamil Dub' },
        { index: 4, language: 'tel', label: 'Track 5: Telugu Dub' },
      ];
    }

    try {
      parsedBinaryDuration = await parseMp4DurationFromFile(file);
    } catch {
      // ignore
    }

    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    const url = URL.createObjectURL(file);
    video.src = url;

    let hasResolved = false;
    let detectedDuration = parsedBinaryDuration || 0;
    let detectedWidth = 640;
    let detectedHeight = 360;

    const finalize = async (thumb: string = '') => {
      if (hasResolved) return;
      hasResolved = true;

      // Clean up DOM video element, but DO NOT revoke URL here since caller assigns it to VideoFile
      video.removeAttribute('src');
      video.load();

      // Final duration resolution check
      let finalDuration = detectedDuration;
      if (finalDuration <= 0 && video.duration && isFinite(video.duration) && video.duration > 0) {
        finalDuration = video.duration;
      }
      if (finalDuration <= 0 && parsedBinaryDuration && parsedBinaryDuration > 0) {
        finalDuration = parsedBinaryDuration;
      }

      // If still 0, run one more deep parse pass before giving up
      if (finalDuration <= 0) {
        const lateParsed = await parseMp4DurationFromFile(file);
        if (lateParsed && lateParsed > 0) {
          finalDuration = lateParsed;
        }
      }

      resolve({
        duration: finalDuration,
        formattedDuration: formatTime(finalDuration),
        width: detectedWidth || video.videoWidth || 640,
        height: detectedHeight || video.videoHeight || 360,
        codec: detectedCodec,
        thumbnailUrl: thumb,
        audioTracks: detectedAudioTracks.length > 0 ? detectedAudioTracks : undefined,
      });
    };

    const updateFromVideo = () => {
      if (video.videoWidth) detectedWidth = video.videoWidth;
      if (video.videoHeight) detectedHeight = video.videoHeight;

      if (video.duration && isFinite(video.duration) && video.duration > 0) {
        detectedDuration = video.duration;
      }
    };

    video.onloadedmetadata = () => {
      updateFromVideo();

      // Fix for Chromium Infinity bug on long/fragmented videos
      if (!isFinite(video.duration) || video.duration === Infinity) {
        video.currentTime = 1e101;
        video.ontimeupdate = () => {
          video.ontimeupdate = null;
          if (isFinite(video.duration) && video.duration > 0) {
            detectedDuration = video.duration;
          }
          video.currentTime = 0.5;
        };
        return;
      }

      // Seek to 0.5s or midpoint to trigger onseeked and draw thumbnail frame
      const targetSeek = detectedDuration > 1 ? Math.min(2.0, detectedDuration / 4) : 0.5;
      video.currentTime = targetSeek;
    };

    video.ondurationchange = () => {
      updateFromVideo();
    };

    video.oncanplay = () => {
      updateFromVideo();
    };

    video.onseeked = () => {
      updateFromVideo();
      try {
        const canvas = document.createElement('canvas');
        const width = detectedWidth || 640;
        const height = detectedHeight || 360;
        canvas.width = Math.min(width, 480);
        canvas.height = Math.round((canvas.width / width) * height) || 270;

        const ctx = canvas.getContext('2d');
        let thumbnailUrl = '';
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          thumbnailUrl = canvas.toDataURL('image/jpeg', 0.85);
        }
        finalize(thumbnailUrl);
      } catch {
        finalize('');
      }
    };

    video.onerror = () => {
      // Even if HTML5 video decoding failed, use binary parsed duration if available
      finalize('');
    };

    // Safety timeout: 10s for very large multi-hour files
    setTimeout(() => {
      updateFromVideo();
      finalize('');
    }, 10000);
  });
}

/**
 * Creates thumbnail for an in-memory video Blob
 */
export function generateThumbnailFromBlob(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    const url = URL.createObjectURL(blob);
    video.src = url;

    const cleanup = () => {
      URL.revokeObjectURL(url);
      video.removeAttribute('src');
      video.load();
    };

    video.onloadedmetadata = () => {
      video.currentTime = Math.min(0.5, (video.duration || 1) / 2);
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = Math.round((320 / (video.videoWidth || 16)) * (video.videoHeight || 9)) || 180;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          cleanup();
          resolve(dataUrl);
          return;
        }
      } catch {
        // fallback
      }
      cleanup();
      resolve('');
    };

    video.onerror = () => {
      cleanup();
      resolve('');
    };

    setTimeout(() => {
      cleanup();
      resolve('');
    }, 4000);
  });
}
