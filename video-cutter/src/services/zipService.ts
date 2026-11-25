import JSZip from 'jszip';
import { ClipItem, ZipExportProgress } from '../types';

/**
 * Creates a structured ZIP archive containing selected clips organized by original video name.
 * 
 * Example ZIP Structure:
 * Video-Cutter-Export.zip
 *   ├── Video-1/
 *   │     ├── Video-1_Part-01.mp4
 *   │     └── Video-1_Part-02.mp4
 *   └── Video-2/
 *         ├── Video-2_Part-01.mp4
 *         └── Video-2_Part-02.mp4
 */
export async function createZipArchive(
  clips: ClipItem[],
  onProgress?: (progress: ZipExportProgress) => void
): Promise<Blob> {
  const zip = new JSZip();

  // Clean folder name helper
  const sanitizeName = (name: string) => {
    return name.replace(/\.[^/.]+$/, '').trim().replace(/[/\\?%*:|"<>]/g, '_');
  };

  const totalFiles = clips.length;

  for (let i = 0; i < clips.length; i++) {
    const clip = clips[i];
    const folderName = sanitizeName(clip.originalVideoName);
    const videoFolder = zip.folder(folderName) || zip;

    if (onProgress) {
      onProgress({
        isZipping: true,
        currentFile: clip.name,
        percent: Math.round(((i) / totalFiles) * 50), // first 50% adding files
      });
    }

    // Add binary blob to zip folder
    videoFolder.file(clip.name, clip.blob);
  }

  // Generate the zip with compression and progress reporting
  const zipBlob = await zip.generateAsync(
    {
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 2 }, // fast compression for pre-compressed video files
    },
    (metadata) => {
      if (onProgress) {
        onProgress({
          isZipping: true,
          currentFile: metadata.currentFile || 'Generating ZIP bundle...',
          percent: Math.min(100, Math.round(50 + (metadata.percent / 2))),
        });
      }
    }
  );

  return zipBlob;
}

/**
 * Triggers standard browser download for a Blob
 */
export function triggerDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();

  // Clean up
  setTimeout(() => {
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }, 1000);
}
