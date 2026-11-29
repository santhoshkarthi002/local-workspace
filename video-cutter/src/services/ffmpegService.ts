import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { AudioTrackInfo, ClipItem, ProcessingSettings, VideoFile } from '../types';
import { calculateClipPlan, ClipSegment, formatTime, generateThumbnailFromBlob, parseAudioTracksFromFfmpegLog } from '../utils/formatters';
import { BGM_TRACKS, BG_IMAGE_PRESETS } from '../constants/presets';
import { prepareImageForFfmpeg } from '../utils/imageUtils';

class FFmpegService {
  private ffmpeg: FFmpeg | null = null;
  private isLoaded: boolean = false;
  private loadPromise: Promise<void> | null = null;
  private logBuffer: string[] = [];
  private onProgressCallback: ((progress: number, time: number) => void) | null = null;

  /**
   * Initializes FFmpeg with local assets or fallback CDN
   */
  public async load(): Promise<void> {
    if (this.isLoaded && this.ffmpeg) return;
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = (async () => {
      const ffmpeg = new FFmpeg();

      ffmpeg.on('log', ({ message }) => {
        this.logBuffer.push(message);
        if (this.logBuffer.length > 100) {
          this.logBuffer.shift();
        }
        if (message.includes('Error') || message.includes('failed') || message.includes('Invalid')) {
          console.warn('[FFmpeg Log]:', message);
        }
      });

      ffmpeg.on('progress', ({ progress, time }) => {
        if (this.onProgressCallback) {
          this.onProgressCallback(progress, time);
        }
      });

      try {
        const baseLocal = window.location.origin + '/ffmpeg';
        const coreURL = await toBlobURL(`${baseLocal}/ffmpeg-core.js`, 'text/javascript');
        const wasmURL = await toBlobURL(`${baseLocal}/ffmpeg-core.wasm`, 'application/wasm');

        await ffmpeg.load({ coreURL, wasmURL });
        this.ffmpeg = ffmpeg;
        this.isLoaded = true;
      } catch (localErr) {
        console.warn('Local FFmpeg core load failed, trying CDN fallback...', localErr);
        try {
          const cdnURL = 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm';
          const coreURL = await toBlobURL(`${cdnURL}/ffmpeg-core.js`, 'text/javascript');
          const wasmURL = await toBlobURL(`${cdnURL}/ffmpeg-core.wasm`, 'application/wasm');

          await ffmpeg.load({ coreURL, wasmURL });
          this.ffmpeg = ffmpeg;
          this.isLoaded = true;
        } catch (cdnErr) {
          this.loadPromise = null;
          throw new Error('Failed to initialize local video processing engine (FFmpeg).');
        }
      }
    })();

    return this.loadPromise;
  }

  /**
   * Returns recent log lines for debugging errors
   */
  public getRecentLogs(): string {
    const primaryError = this.logBuffer.find((l) =>
      /error|failed|invalid|cannot|unable|corrupt/i.test(l) &&
      !l.includes('Conversion failed') &&
      !l.includes('Aborted()') &&
      !l.includes('Error marking filters as finished') &&
      !l.includes('left in the queue on closing')
    );
    if (primaryError) {
      return primaryError;
    }
    return this.logBuffer.slice(-5).join(' | ');
  }

  /**
   * Resets and cleans up FFmpeg instance, freeing linear WebAssembly heap memory
   */
  public async reset(): Promise<void> {
    try {
      if (this.ffmpeg) {
        await this.ffmpeg.terminate();
      }
    } catch {
      // ignore
    }
    this.ffmpeg = null;
    this.isLoaded = false;
    this.loadPromise = null;
    this.logBuffer = [];
  }

  /**
   * Probes duration, video codec, and audio tracks directly from video file container via FFmpeg
   */
  public async probeDuration(inputVirtualName: string): Promise<{ duration: number | null; codec?: string; audioTracks?: AudioTrackInfo[] }> {
    if (!this.ffmpeg) return { duration: null };
    try {
      this.logBuffer = [];
      await this.ffmpeg.exec(['-i', inputVirtualName]);
      const fullLog = this.logBuffer.join('\n');

      let codec: string | undefined;
      const codecMatch = fullLog.match(/Video:\s*([a-zA-Z0-9_\-]+)/i);
      if (codecMatch) {
        codec = codecMatch[1].toUpperCase();
      }

      const audioTracks = parseAudioTracksFromFfmpegLog(fullLog);

      const match = fullLog.match(/Duration:\s*(\d+):(\d+):(\d+(\.\d+)?)/);
      if (match) {
        const hrs = parseInt(match[1], 10);
        const mins = parseInt(match[2], 10);
        const secs = parseFloat(match[3]);
        const total = hrs * 3600 + mins * 60 + secs;
        if (total > 0 && isFinite(total)) {
          return { duration: total, codec, audioTracks };
        }
      }
      return { duration: null, codec, audioTracks };
    } catch {
      // ignore
    }
    return { duration: null };
  }

  /**
   * Prepares and writes the selected BGM audio track into FFmpeg virtual filesystem
   */
  private async prepareBgm(settings: ProcessingSettings): Promise<string | null> {
    if (!settings.bgm?.enabled || !this.ffmpeg) return null;

    try {
      const bgmVirtualName = 'bgm_audio.wav';

      let audioSource: File | Blob | string | null = null;

      if (settings.bgm.selectedTrackId === 'custom' && settings.bgm.customFile) {
        audioSource = settings.bgm.customFile;
      } else {
        const preset = BGM_TRACKS.find((t) => t.id === settings.bgm.selectedTrackId) || BGM_TRACKS[0];
        const res = await fetch(preset.url);
        if (!res.ok) throw new Error('BGM preset file could not be loaded');
        audioSource = await res.blob();
      }

      if (audioSource) {
        let audioData: Uint8Array | null = await fetchFile(audioSource);
        await this.ffmpeg.writeFile(bgmVirtualName, audioData);
        audioData = null; // Free JS memory
        return bgmVirtualName;
      }
    } catch (e) {
      console.warn('Failed to prepare BGM track, continuing without BGM:', e);
    }
    return null;
  }

  /**
   * Prepares and writes the background image into FFmpeg virtual filesystem
   */
  private async prepareBgImage(video: VideoFile, settings: ProcessingSettings): Promise<string | null> {
    const isBgActive =
      (settings.bgImage && settings.bgImage.enabled) || settings.templateStyle === 'image';
    if (!isBgActive || !this.ffmpeg) return null;

    try {
      // Determine canvas target dimensions based on quality
      const is1080p = settings.quality === '1080p';
      const is540p = settings.quality === '540p';
      const maxDim = is1080p ? 1920 : is540p ? 960 : 1280;
      const minDim = is1080p ? 1080 : is540p ? 540 : 720;

      let targetW = maxDim;
      let targetH = minDim;
      if (settings.cropAspect === '9:16' || settings.bgImage?.aspectRatio === '9:16') {
        targetW = minDim;
        targetH = maxDim;
      } else if (settings.bgImage?.aspectRatio === '1:1') {
        targetW = minDim;
        targetH = minDim;
      } else if (settings.bgImage?.aspectRatio === '16:9') {
        targetW = maxDim;
        targetH = minDim;
      } else {
        // original
        const vw = video.width > 0 ? video.width : 16;
        const vh = video.height > 0 ? video.height : 9;
        const aspect = vw / vh;
        if (aspect >= 1) {
          targetW = maxDim;
          targetH = Math.round((maxDim / aspect) / 2) * 2;
        } else {
          targetH = maxDim;
          targetW = Math.round((maxDim * aspect) / 2) * 2;
        }
      }

      let imageSource: File | Blob | string | null = null;
      if (settings.bgImage?.selectedPresetId === 'custom') {
        if (settings.bgImage.customFile) {
          imageSource = settings.bgImage.customFile;
        } else if (settings.bgImage.customUrl) {
          imageSource = settings.bgImage.customUrl;
        }
      } else {
        const preset =
          BG_IMAGE_PRESETS.find((p) => p.id === settings.bgImage?.selectedPresetId) ||
          BG_IMAGE_PRESETS[0];
        imageSource = preset.url;
      }

      if (!imageSource) return null;

      const { data, extension } = await prepareImageForFfmpeg(imageSource, targetW, targetH);
      const bgVirtualName = `bg_frame.${extension}`;
      try {
        await this.ffmpeg.deleteFile(bgVirtualName);
      } catch {
        // ignore
      }
      await this.ffmpeg.writeFile(bgVirtualName, data);
      return bgVirtualName;
    } catch (e) {
      console.warn('Failed to prepare background image for FFmpeg, continuing without:', e);
      return null;
    }
  }

  /**
   * Cuts a single segment with optional 9:16 templates, BG image framing, and optional BGM audio mixing
   */
  private async cutSegment(
    video: VideoFile,
    inputName: string,
    bgmVirtualName: string | null,
    bgImageVirtualName: string | null,
    segment: ClipSegment,
    settings: ProcessingSettings,
    outputIndex: number,
    onProgressUpdate?: (percent: number) => void
  ): Promise<Uint8Array> {
    if (!this.ffmpeg) throw new Error('FFmpeg not initialized');

    const outputName = `out_${outputIndex}.mp4`;
    const ssStr = segment.startTime.toFixed(3);
    const durStr = segment.duration.toFixed(3);

    try {
      await this.ffmpeg.deleteFile(outputName);
    } catch {
      // ignore
    }

    const hasBgm = Boolean(bgmVirtualName && settings.bgm?.enabled);
    const hasBgImage = Boolean(
      bgImageVirtualName && ((settings.bgImage && settings.bgImage.enabled) || settings.templateStyle === 'image')
    );
    const audioTrackIdx = video.selectedAudioTrackIndex ?? settings.selectedAudioTrackIndex ?? 0;

    // 1. Fast Stream Copy Optimization (lossless, instant <0.5s per clip)
    // Only used when original aspect ratio is requested, mode is fast, and neither BGM nor BG image is enabled
    if (settings.cropAspect === 'original' && settings.mode === 'fast' && !hasBgm && !hasBgImage) {
      try {
        const fastArgs = [
          '-ss', ssStr,
          '-i', inputName,
          '-t', durStr,
          '-map', '0:v:0',
          '-map', `0:a:${audioTrackIdx}?`,
          '-sn',
          '-dn',
          '-c', 'copy',
          '-avoid_negative_ts', 'make_zero',
          outputName,
        ];

        const exitCode = await this.ffmpeg.exec(fastArgs);

        if (exitCode === 0) {
          const fileData = await this.ffmpeg.readFile(outputName);
          let uint8: Uint8Array;
          if (fileData instanceof Uint8Array) {
            uint8 = fileData;
          } else if (typeof fileData === 'string') {
            uint8 = new TextEncoder().encode(fileData);
          } else {
            uint8 = new Uint8Array(fileData as unknown as ArrayBuffer);
          }

          if (uint8.byteLength > 1024) {
            await this.ffmpeg.deleteFile(outputName);
            return uint8;
          }
        }
      } catch (e) {
        console.warn('Fast stream copy failed for segment, throwing for engine recovery:', e);
        throw e;
      }
    }

    // 2. Re-encoding (Templates, Aspect Ratio & BGM Audio Mixing)
    if (video.codec?.toUpperCase().includes('AV1')) {
      throw new Error(
        `AV1 Codec: WebAssembly cannot decode AV1 video frames for vertical re-encoding. Please select Original (Lossless / Fast) mode.`
      );
    }

    const args: string[] = [
      '-ss', ssStr,
      '-i', inputName,
    ];

    let bgImageInputIdx = -1;
    let bgmInputIdx = -1;
    let nextInputIdx = 1;

    if (hasBgImage && bgImageVirtualName) {
      bgImageInputIdx = nextInputIdx++;
      // Provide fixed framerate to avoid overlay timestamp stalls
      args.push('-framerate', '30', '-loop', '1', '-i', bgImageVirtualName);
    }

    if (hasBgm && bgmVirtualName) {
      bgmInputIdx = nextInputIdx++;
      if (settings.bgm?.loop) {
        args.push('-stream_loop', '-1');
      }
      args.push('-i', bgmVirtualName);
    }

    // Video Filtering Logic (using exact integer dimensions calculated in JS)
    let videoFilter = '';

    const is1080p = settings.quality === '1080p';
    const is540p = settings.quality === '540p';
    const maxDim = is1080p ? 1920 : is540p ? 960 : 1280;
    const minDim = is1080p ? 1080 : is540p ? 540 : 720;

    if (hasBgImage && bgImageInputIdx >= 0) {
      // Background Image Overlay & Framing
      let targetW = maxDim;
      let targetH = minDim;
      if (settings.cropAspect === '9:16' || settings.bgImage?.aspectRatio === '9:16') {
        targetW = minDim;
        targetH = maxDim;
      } else if (settings.bgImage?.aspectRatio === '1:1') {
        targetW = minDim;
        targetH = minDim;
      } else if (settings.bgImage?.aspectRatio === '16:9') {
        targetW = maxDim;
        targetH = minDim;
      } else {
        const vw = video.width > 0 ? video.width : 16;
        const vh = video.height > 0 ? video.height : 9;
        const aspect = vw / vh;
        if (aspect >= 1) {
          targetW = maxDim;
          targetH = Math.round((maxDim / aspect) / 2) * 2;
        } else {
          targetH = maxDim;
          targetW = Math.round((maxDim * aspect) / 2) * 2;
        }
      }

      const vw = video.width > 0 ? video.width : 16;
      const vh = video.height > 0 ? video.height : 9;
      const videoAspect = vw / vh;

      // Video frame scaling inside background
      const scale = Math.min(0.95, Math.max(0.4, settings.bgImage?.scale || 0.8));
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

      // Border frame calculation
      const showFrame = settings.bgImage?.showFrame !== false;
      const rawBorder = showFrame ? (settings.bgImage?.borderWidth ?? 8) : 0;
      const b = Math.min(rawBorder, Math.floor(fitW / 8), Math.floor(fitH / 8));

      let fgFilter = '';
      if (b > 0) {
        const innerW = Math.max(2, Math.floor((fitW - 2 * b) / 2) * 2);
        const innerH = Math.max(2, Math.floor((fitH - 2 * b) / 2) * 2);
        const outerW = innerW + 2 * b;
        const outerH = innerH + 2 * b;
        fitW = outerW;
        fitH = outerH;
        const hexColor = (settings.bgImage?.borderColor || '#22c55e').replace('#', '');
        fgFilter = `[0:v]scale=${innerW}:${innerH},pad=${outerW}:${outerH}:${b}:${b}:color=0x${hexColor}[fg]`;
      } else {
        fgFilter = `[0:v]scale=${fitW}:${fitH}[fg]`;
      }

      const posX = Math.floor((targetW - fitW) / 4) * 2;
      const posY = Math.floor((targetH - fitH) / 4) * 2;

      // Fast overlay: background image is ALREADY pre-scaled to targetW:targetH by prepareImageForFfmpeg
      videoFilter =
        `${fgFilter};` +
        `[${bgImageInputIdx}:v][fg]overlay=${posX}:${posY}:eof_action=endall:shortest=1[vout]`;
    } else if (settings.cropAspect === '9:16') {
      const template = settings.templateStyle || 'blur';
      const targetW = minDim;
      const targetH = maxDim;
      const vw = video.width > 0 ? video.width : 640;
      const vh = video.height > 0 ? video.height : 360;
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
        videoFilter = `[0:v]scale=${scaleW}:${scaleH},crop=${targetW}:${targetH}:${cropX}:${cropY}[vout]`;
      } else {
        // Fit inside targetW x targetH for pad / blur / header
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
          const bannerH = Math.round((targetH * 0.135) / 2) * 2;
          videoFilter = `[0:v]scale=${fitW}:${fitH},pad=${targetW}:${targetH}:${padX}:${padY}:black,drawbox=y=0:h=${bannerH}:color=black@0.9:t=fill[vout]`;
        } else if (template === 'blur') {
          // Ultra-fast 60fps WebAssembly blur: downscale background to 90x160, blur, scale up
          videoFilter =
            `[0:v]split=2[v_bg][v_fg];` +
            `[v_bg]scale=90:160,boxblur=2:1,scale=${targetW}:${targetH}[bg];` +
            `[v_fg]scale=${fitW}:${fitH}[fg];` +
            `[bg][fg]overlay=${padX}:${padY}:eof_action=endall[vout]`;
        } else {
          // Clean Letterbox (pad)
          videoFilter = `[0:v]scale=${fitW}:${fitH},pad=${targetW}:${targetH}:${padX}:${padY}:black[vout]`;
        }
      }
    } else {
      // Ensure even width and height for H.264
      videoFilter = '[0:v]scale=trunc(iw/2)*2:trunc(ih/2)*2[vout]';
    }

    // Audio Mixing Filter Logic
    let audioFilter = '';
    if (hasBgm && bgmInputIdx >= 0) {
      const origVol = settings.bgm.originalAudioVolume.toFixed(2);
      const bgmVol = settings.bgm.bgmVolume.toFixed(2);

      if (settings.bgm.originalAudioVolume <= 0.01) {
        audioFilter = `[${bgmInputIdx}:a]volume=${bgmVol},aresample=async=1[aout]`;
      } else {
        audioFilter = `[0:a:${audioTrackIdx}]volume=${origVol}[va];[${bgmInputIdx}:a]volume=${bgmVol}[ba];[va][ba]amix=inputs=2:duration=first:dropout_transition=2,aresample=async=1[aout]`;
      }
    }

    if (videoFilter && audioFilter) {
      args.push('-filter_complex', `${videoFilter};${audioFilter}`);
      args.push('-map', '[vout]', '-map', '[aout]');
    } else if (videoFilter) {
      args.push('-filter_complex', videoFilter);
      args.push('-map', '[vout]', '-map', `0:a:${audioTrackIdx}?`);
    } else if (audioFilter) {
      args.push('-filter_complex', audioFilter);
      args.push('-map', '0:v', '-map', '[aout]');
    } else {
      args.push('-map', '0:v', '-map', `0:a:${audioTrackIdx}?`);
    }

    // Apply clip duration and encoder options with WebAssembly optimizations
    args.push(
      '-t', durStr,
      '-avoid_negative_ts', 'make_zero',
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-tune', 'fastdecode,zerolatency',
      '-threads', '0',
      '-crf', '24',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-ar', '44100',
      '-max_muxing_queue_size', '9999',
      outputName
    );

    // Register live progress callback for this clip
    this.onProgressCallback = (p, time) => {
      let percent = 0;
      if (p > 0 && p <= 1) {
        percent = p;
      } else if (segment.duration > 0 && time > 0) {
        const currentSec = time / 1000000;
        percent = Math.min(0.99, currentSec / segment.duration);
      }
      if (onProgressUpdate) {
        onProgressUpdate(Math.round(percent * 100));
      }
    };

    let execRes = 1;
    try {
      execRes = await this.ffmpeg.exec(args);
    } finally {
      this.onProgressCallback = null;
    }

    // If audio mixing failed because source video had no audio channel, fallback to pure BGM audio
    if (execRes !== 0 && hasBgm && bgmVirtualName) {
      console.warn('Audio mix failed (likely silent source video), retrying with BGM audio only...');
      const fallbackArgs = [
        '-ss', ssStr,
        '-i', inputName,
      ];
      if (hasBgImage && bgImageVirtualName) {
        fallbackArgs.push('-framerate', '30', '-loop', '1', '-i', bgImageVirtualName);
      }
      fallbackArgs.push('-i', bgmVirtualName);

      const bgmAudioIdx = hasBgImage ? 2 : 1;
      if (videoFilter) {
        fallbackArgs.push('-filter_complex', `${videoFilter};[${bgmAudioIdx}:a]volume=${settings.bgm.bgmVolume.toFixed(2)}[aout]`);
        fallbackArgs.push('-map', '[vout]', '-map', '[aout]');
      } else {
        fallbackArgs.push('-filter_complex', `[${bgmAudioIdx}:a]volume=${settings.bgm.bgmVolume.toFixed(2)}[aout]`);
        fallbackArgs.push('-map', '0:v', '-map', '[aout]');
      }
      fallbackArgs.push(
        '-t', durStr,
        '-avoid_negative_ts', 'make_zero',
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-tune', 'fastdecode,zerolatency',
        '-threads', '0',
        '-crf', '24',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '128k',
        '-ar', '44100',
        '-max_muxing_queue_size', '9999',
        outputName
      );
      execRes = await this.ffmpeg.exec(fallbackArgs);
    }

    if (execRes !== 0) {
      const recentLogs = this.getRecentLogs();
      if (/av1|Failed to get pixel format/i.test(recentLogs)) {
        throw new Error(
          `AV1 Codec: WebAssembly cannot decode AV1 video frames for vertical re-encoding. Please select Original (Lossless / Fast) mode.`
        );
      }
      throw new Error(`FFmpeg failed (exit code ${execRes}): ${recentLogs || 'Check video format compatibility'}`);
    }

    const data = await this.ffmpeg.readFile(outputName);
    let uint8: Uint8Array;
    if (data instanceof Uint8Array) {
      uint8 = data;
    } else if (typeof data === 'string') {
      uint8 = new TextEncoder().encode(data);
    } else {
      uint8 = new Uint8Array(data as unknown as ArrayBuffer);
    }

    await this.ffmpeg.deleteFile(outputName);
    return uint8;
  }

  /**
   * Processes all clips for a single video file sequentially with memory cleanup
   */
  public async processVideo(
    video: VideoFile,
    settings: ProcessingSettings,
    onClipProgress: (currentClip: number, totalClips: number, clipName: string, clipPercent: number) => void,
    isCancelled: () => boolean
  ): Promise<ClipItem[]> {
    await this.load();
    if (!this.ffmpeg) throw new Error('FFmpeg failed to load');

    const safeBaseName = video.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_\-]/g, '_');
    const inputVirtualName = `in_${video.id.replace(/[^a-zA-Z0-9]/g, '')}.mp4`;

    // Load file into FFmpeg virtual filesystem and free JS heap memory immediately
    let inputData: Uint8Array | null = await fetchFile(video.file);
    await this.ffmpeg.writeFile(inputVirtualName, inputData);
    inputData = null; // Release memory

    // Probe container directly from FFmpeg to update duration, codec, and audioTracks
    const probed = await this.probeDuration(inputVirtualName);
    if (probed.duration && probed.duration > 0 && video.duration <= 0) {
      video.duration = probed.duration;
      video.formattedDuration = formatTime(probed.duration);
    }
    if (probed.codec && !video.codec) {
      video.codec = probed.codec;
    }
    if (probed.audioTracks && probed.audioTracks.length > 0) {
      video.audioTracks = probed.audioTracks;
    }

    const segments = calculateClipPlan(
      video.duration,
      settings.clipDuration,
      settings.rangeMode === 'custom' ? settings.rangeStart : 0,
      settings.rangeMode === 'custom' ? settings.rangeEnd : undefined,
      settings.maxClipsLimit,
      settings.customStartPartIndex
    );
    if (segments.length === 0) {
      try {
        await this.ffmpeg.deleteFile(inputVirtualName);
      } catch {
        // ignore
      }
      return [];
    }

    // Prepare optional BGM
    let bgmVirtualName = await this.prepareBgm(settings);
    // Prepare optional BG Image
    let bgImageVirtualName = await this.prepareBgImage(video, settings);

    const generatedClips: ClipItem[] = [];
    const padWidth = segments.some((s) => s.index >= 100) ? 3 : 2;

    try {
      for (let i = 0; i < segments.length; i++) {
        if (isCancelled()) {
          break;
        }

        const seg = segments[i];
        const clipNum = String(seg.index).padStart(padWidth, '0');
        const clipName = `${safeBaseName}_Part-${clipNum}.mp4`;

        onClipProgress(i + 1, segments.length, clipName, 0);

        let clipBytes: Uint8Array;
        try {
          clipBytes = await this.cutSegment(
            video,
            inputVirtualName,
            bgmVirtualName,
            bgImageVirtualName,
            seg,
            settings,
            i,
            (pct) => onClipProgress(i + 1, segments.length, clipName, pct)
          );
          onClipProgress(i + 1, segments.length, clipName, 100);
        } catch (segmentErr: any) {
          // If user cancelled, stop immediately and cleanly exit
          if (isCancelled()) {
            break;
          }

          // If AV1 decoding failed, throw immediately with helpful guidance (never retry re-encoding loop)
          if (
            segmentErr?.message?.includes('AV1') ||
            segmentErr?.message?.includes('pixel format') ||
            /av1|Failed to get pixel format/i.test(this.getRecentLogs())
          ) {
            throw segmentErr;
          }

          console.warn(
            `Segment ${i + 1} cut failed, resetting WebAssembly engine and retrying with safe ultrafast re-encode:`,
            segmentErr
          );

          // If WASM crashed (RuntimeError: memory access out of bounds or abort), cleanly reset and reload
          await this.reset();
          await this.load();
          if (!this.ffmpeg) throw segmentErr;

          // Re-write input file into fresh virtual filesystem
          let reloadData: Uint8Array | null = await fetchFile(video.file);
          await this.ffmpeg.writeFile(inputVirtualName, reloadData);
          reloadData = null;

          bgmVirtualName = await this.prepareBgm(settings);
          bgImageVirtualName = await this.prepareBgImage(video, settings);

          // Retry strictly with ultrafast re-encode (never stream copy, safe memory profile)
          const fallbackSettings: ProcessingSettings = { ...settings, mode: 'exact' };
          try {
            clipBytes = await this.cutSegment(
              video,
              inputVirtualName,
              bgmVirtualName,
              bgImageVirtualName,
              seg,
              fallbackSettings,
              i,
              (pct) => onClipProgress(i + 1, segments.length, clipName, pct)
            );
            onClipProgress(i + 1, segments.length, clipName, 100);
          } catch (retryErr) {
            console.warn(`Template retry failed, falling back to clean pad:`, retryErr);
            const safePadSettings: ProcessingSettings = {
              ...settings,
              mode: 'exact',
              cropAspect: '9:16',
              templateStyle: 'pad',
            };
            clipBytes = await this.cutSegment(
              video,
              inputVirtualName,
              bgmVirtualName,
              bgImageVirtualName,
              seg,
              safePadSettings,
              i,
              (pct) => onClipProgress(i + 1, segments.length, clipName, pct)
            );
            onClipProgress(i + 1, segments.length, clipName, 100);
          }
        }

        const clipBlob = new Blob([clipBytes as unknown as BlobPart], { type: 'video/mp4' });
        const objectUrl = URL.createObjectURL(clipBlob);

        let thumbnailUrl = video.thumbnailUrl;
        // Only generate unique canvas thumbnails for small batches (<= 30 clips) to prevent DOM memory freezing
        if (segments.length <= 30) {
          try {
            thumbnailUrl = await generateThumbnailFromBlob(clipBlob);
          } catch {
            thumbnailUrl = video.thumbnailUrl;
          }
        }

        const chosenTrackIdx = video.selectedAudioTrackIndex ?? settings.selectedAudioTrackIndex ?? 0;
        const activeTrack = video.audioTracks?.find((t) => t.index === chosenTrackIdx);

        generatedClips.push({
          id: `clip_${video.id}_${seg.index}_${Date.now()}`,
          videoId: video.id,
          originalVideoName: video.name,
          clipIndex: seg.index,
          totalClips: segments.length,
          name: clipName,
          startTime: seg.startTime,
          endTime: seg.endTime,
          duration: seg.duration,
          formattedRange: seg.formattedRange,
          formattedDuration: `${Math.round(seg.duration)}s`,
          blob: clipBlob,
          objectUrl,
          size: clipBlob.size,
          thumbnailUrl: thumbnailUrl || video.thumbnailUrl,
          selected: true,
          audioTrackLabel: activeTrack?.label,
        });
      }
    } finally {
      // Memory cleanup: Always remove input file from FFmpeg memory
      try {
        await this.ffmpeg.deleteFile(inputVirtualName);
      } catch {
        // ignore
      }
      if (bgmVirtualName) {
        try {
          await this.ffmpeg.deleteFile(bgmVirtualName);
        } catch {
          // ignore
        }
      }
      if (bgImageVirtualName) {
        try {
          await this.ffmpeg.deleteFile(bgImageVirtualName);
        } catch {
          // ignore
        }
      }
    }

    return generatedClips;
  }
}

export const ffmpegService = new FFmpegService();
