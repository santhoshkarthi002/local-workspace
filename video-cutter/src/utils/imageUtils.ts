/**
 * Utilities for preparing and rasterizing background images for WebAssembly FFmpeg processing
 */

export async function prepareImageForFfmpeg(
  source: File | Blob | string,
  targetWidth: number = 1920,
  targetHeight: number = 1080
): Promise<{ data: Uint8Array; extension: string }> {
  // If source is a standard PNG or JPEG File/Blob that doesn't need SVG rasterization:
  if (source instanceof File || source instanceof Blob) {
    const type = source.type;
    if (type === 'image/png' || type === 'image/jpeg') {
      const ext = type === 'image/png' ? 'png' : 'jpg';
      const arrayBuffer = await source.arrayBuffer();
      return { data: new Uint8Array(arrayBuffer), extension: ext };
    }
  }

  // If it's an SVG or data URL or WebP, rasterize via HTML5 Image & Canvas into clean PNG
  return new Promise<{ data: Uint8Array; extension: string }>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    let objectUrlToRevoke: string | null = null;
    if (source instanceof Blob) {
      objectUrlToRevoke = URL.createObjectURL(source);
      img.src = objectUrlToRevoke;
    } else {
      img.src = source;
    }

    img.onload = () => {
      if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);

      try {
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Failed to create canvas 2d context for image rasterization');
        }

        // Draw image covering the entire canvas
        const srcAspect = (img.width || targetWidth) / (img.height || targetHeight);
        const dstAspect = targetWidth / targetHeight;

        let drawW = targetWidth;
        let drawH = targetHeight;
        let drawX = 0;
        let drawY = 0;

        if (srcAspect > dstAspect) {
          drawW = targetHeight * srcAspect;
          drawX = (targetWidth - drawW) / 2;
        } else {
          drawH = targetWidth / srcAspect;
          drawY = (targetHeight - drawH) / 2;
        }

        ctx.drawImage(img, drawX, drawY, drawW, drawH);

        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Canvas toBlob conversion failed'));
            return;
          }
          blob.arrayBuffer().then((buf) => {
            resolve({ data: new Uint8Array(buf), extension: 'png' });
          }).catch(reject);
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = (err) => {
      if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);
      reject(new Error(`Failed to load background image: ${err}`));
    };
  });
}
