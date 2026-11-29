import { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { VideoUploader } from './components/VideoUploader';
import { DurationControls } from './components/DurationControls';
import { BgImageControls } from './components/BgImageControls';
import { BgmControls } from './components/BgmControls';
import { ProcessingBar } from './components/ProcessingBar';
import { ClipsGallery } from './components/ClipsGallery';
import { PreviewModal } from './components/PreviewModal';
import { SettingsModal } from './components/SettingsModal';
import { useTheme } from './hooks/useTheme';
import {
  VideoFile,
  ClipItem,
  ProcessingSettings,
  ProcessingState,
  ZipExportProgress,
  BgmSettings,
  BgImageSettings,
} from './types';
import { extractVideoMetadata, formatTime } from './utils/formatters';
import { ffmpegService } from './services/ffmpegService';
import { createZipArchive, triggerDownload } from './services/zipService';
import { AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';

export function App() {
  const { theme, setTheme } = useTheme();

  // State
  const [videos, setVideos] = useState<VideoFile[]>([]);
  const [clips, setClips] = useState<ClipItem[]>([]);
  const [settings, setSettings] = useState<ProcessingSettings>({
    clipDuration: 30,
    socialPresetId: 'instagram',
    cropAspect: 'original',
    templateStyle: 'blur',
    headerText: 'WAIT TILL THE END 😱',
    mode: 'fast',
    quality: '720p',
    rangeMode: 'all',
    rangeStart: 0,
    rangeEnd: undefined,
    maxClipsLimit: undefined,
    bgm: {
      enabled: false,
      selectedTrackId: 'lofi',
      bgmVolume: 0.25,
      originalAudioVolume: 1.0,
      loop: true,
    },
    bgImage: {
      enabled: false,
      selectedPresetId: 'emerald',
      scale: 0.8,
      aspectRatio: '16:9',
      borderWidth: 8,
      borderColor: '#22c55e',
      borderRadius: 0,
      showFrame: true,
    },
  });

  const [processingState, setProcessingState] = useState<ProcessingState>({
    isProcessing: false,
    currentVideoIndex: 0,
    totalVideos: 0,
    currentVideoName: '',
    currentClipIndex: 0,
    totalClipsForCurrentVideo: 0,
    overallProgress: 0,
    clipProgress: 0,
    statusMessage: '',
    error: null,
    cancelled: false,
  });

  const [zipProgress, setZipProgress] = useState<ZipExportProgress>({
    isZipping: false,
    currentFile: '',
    percent: 0,
  });

  const [previewClip, setPreviewClip] = useState<ClipItem | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [userNotification, setUserNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const cancellationRef = useRef<boolean>(false);

  // Auto-dismiss notifications
  useEffect(() => {
    if (userNotification) {
      const timer = setTimeout(() => {
        setUserNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [userNotification]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      videos.forEach((v) => URL.revokeObjectURL(v.objectUrl));
      clips.forEach((c) => URL.revokeObjectURL(c.objectUrl));
      if (settings.bgm.customUrl) {
        URL.revokeObjectURL(settings.bgm.customUrl);
      }
      if (settings.bgImage.customUrl) {
        URL.revokeObjectURL(settings.bgImage.customUrl);
      }
    };
  }, []);

  // Show friendly notification
  const notify = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setUserNotification({ message, type });
  };

  // Add video files
  const handleAddVideos = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const validVideoFiles = fileArray.filter((f) => f.type.startsWith('video/') || /\.(mp4|mov|webm|mkv|avi|m4v)$/i.test(f.name));

    if (validVideoFiles.length === 0) {
      notify('Please select valid video files (MP4, MOV, WebM, MKV).', 'error');
      return;
    }

    notify(`Loading ${validVideoFiles.length} video(s)...`, 'info');

    const newVideos: VideoFile[] = [];

    for (const file of validVideoFiles) {
      // Prevent exact duplicates by name and size
      const isDuplicate = videos.some((v) => v.name === file.name && v.size === file.size);
      if (isDuplicate) continue;

      try {
        const meta = await extractVideoMetadata(file);
        const objectUrl = URL.createObjectURL(file);
        const format = file.name.split('.').pop() || 'mp4';

        newVideos.push({
          id: `vid_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          file,
          name: file.name,
          size: file.size,
          duration: meta.duration,
          formattedDuration: meta.formattedDuration,
          width: meta.width,
          height: meta.height,
          format,
          codec: meta.codec,
          thumbnailUrl: meta.thumbnailUrl,
          objectUrl,
          audioTracks: meta.audioTracks,
          selectedAudioTrackIndex: 0,
        });
      } catch (err: any) {
        console.warn(`Failed reading metadata for ${file.name}:`, err);
        notify(err.message || `Error reading ${file.name}`, 'error');
      }
    }

    if (newVideos.length > 0) {
      setVideos((prev) => [...prev, ...newVideos]);
      const hasAv1 = newVideos.some((v) => v.codec?.toUpperCase().includes('AV1'));
      if (hasAv1 && settings.cropAspect !== 'original') {
        handleUpdateSettings({ cropAspect: 'original', mode: 'fast' });
        notify('AV1 video detected — auto-selected Original (Stream Copy) for instant cutting.', 'info');
      } else {
        notify(`Successfully added ${newVideos.length} video(s).`, 'success');
      }
    }
  };

  // Remove individual video
  const handleRemoveVideo = (id: string) => {
    if (processingState.isProcessing) {
      if (!window.confirm('Video processing is currently active. Are you sure you want to remove this video?')) {
        return;
      }
    }
    const target = videos.find((v) => v.id === id);
    if (target) {
      URL.revokeObjectURL(target.objectUrl);
    }
    setVideos((prev) => prev.filter((v) => v.id !== id));
  };

  // Clear all videos
  const handleClearVideos = () => {
    if (processingState.isProcessing) {
      if (!window.confirm('Video processing is currently active. Are you sure you want to clear all videos?')) {
        return;
      }
    }
    videos.forEach((v) => URL.revokeObjectURL(v.objectUrl));
    setVideos([]);
  };

  // Update video duration manually if needed
  const handleUpdateVideoDuration = (id: string, newDuration: number) => {
    setVideos((prev) =>
      prev.map((v) =>
        v.id === id
          ? {
              ...v,
              duration: newDuration,
              formattedDuration: formatTime(newDuration),
            }
          : v
      )
    );
    notify(`Updated video length to ${formatTime(newDuration)}`, 'success');
  };

  // Update preferred audio track / language for multi-audio video
  const handleUpdateAudioTrack = (id: string, trackIndex: number) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, selectedAudioTrackIndex: trackIndex } : v))
    );
    handleUpdateSettings({ selectedAudioTrackIndex: trackIndex });
    const target = videos.find((v) => v.id === id);
    const track = target?.audioTracks?.find((t) => t.index === trackIndex);
    notify(`Preferred audio track set to: ${track?.label || `Track ${trackIndex + 1}`}`, 'info');
  };

  // Update duration / preset settings
  const handleUpdateSettings = (updates: Partial<ProcessingSettings>) => {
    const hasAv1 = videos.some((v) => v.codec?.toUpperCase().includes('AV1'));
    if (hasAv1 && updates.cropAspect === '9:16') {
      updates.cropAspect = 'original';
      updates.mode = 'fast';
    }
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      // If switching to original aspect ratio and no BG image/BGM, auto-enable fast mode unless explicitly set
      if (updates.cropAspect === 'original' && !next.bgImage.enabled && !next.bgm.enabled && !updates.mode) {
        next.mode = 'fast';
      }
      return next;
    });
  };

  // Update optional BGM settings
  const handleUpdateBgm = (updates: Partial<BgmSettings>) => {
    setSettings((prev) => {
      const nextBgm = { ...prev.bgm, ...updates };
      return {
        ...prev,
        bgm: nextBgm,
        mode: nextBgm.enabled
          ? 'exact'
          : prev.cropAspect === 'original' && !prev.bgImage.enabled
          ? 'fast'
          : prev.mode,
      };
    });
  };

  // Update Background Image settings
  const handleUpdateBgImage = (updates: Partial<BgImageSettings>) => {
    setSettings((prev) => {
      const nextBg = { ...prev.bgImage, ...updates };
      return {
        ...prev,
        bgImage: nextBg,
        mode: nextBg.enabled
          ? 'exact'
          : prev.cropAspect === 'original' && !prev.bgm.enabled
          ? 'fast'
          : prev.mode,
      };
    });
  };

  // Cancel processing
  const handleCancelProcessing = async () => {
    cancellationRef.current = true;
    setProcessingState((prev) => ({
      ...prev,
      cancelled: true,
      statusMessage: 'Cancelling processing and releasing engine...',
    }));
    notify('Cancelling video processing...', 'info');

    try {
      // Force immediate termination of active FFmpeg WebAssembly worker
      await ffmpegService.reset();
    } catch {
      // ignore
    }

    setProcessingState({
      isProcessing: false,
      currentVideoIndex: 0,
      totalVideos: 0,
      currentVideoName: '',
      currentClipIndex: 0,
      totalClipsForCurrentVideo: 0,
      overallProgress: 0,
      clipProgress: 0,
      statusMessage: 'Processing cancelled by user.',
      error: null,
      cancelled: true,
    });
    notify('Processing cancelled.', 'info');
  };

  // Main video splitting execution
  const handleGenerateClips = async () => {
    if (videos.length === 0) {
      notify('Please upload at least one video to generate clips.', 'error');
      return;
    }

    if (!settings.clipDuration || settings.clipDuration <= 0) {
      notify('Please select or specify a valid clip duration.', 'error');
      return;
    }

    // Clean up old clips
    clips.forEach((c) => URL.revokeObjectURL(c.objectUrl));
    setClips([]);

    cancellationRef.current = false;
    setProcessingState({
      isProcessing: true,
      currentVideoIndex: 1,
      totalVideos: videos.length,
      currentVideoName: videos[0].name,
      currentClipIndex: 0,
      totalClipsForCurrentVideo: 0,
      overallProgress: 0,
      clipProgress: 0,
      statusMessage: 'Initializing video cutter engine...',
      error: null,
      cancelled: false,
    });

    const allNewClips: ClipItem[] = [];

    try {
      // Pre-warm FFmpeg
      await ffmpegService.load();

      for (let vIdx = 0; vIdx < videos.length; vIdx++) {
        if (cancellationRef.current) break;

        const currentVid = videos[vIdx];
        const overallBase = (vIdx / videos.length) * 100;
        const videoWeight = 100 / videos.length;

        setProcessingState((prev) => ({
          ...prev,
          currentVideoIndex: vIdx + 1,
          currentVideoName: currentVid.name,
          statusMessage: `Processing "${currentVid.name}"...`,
        }));

        const vidClips = await ffmpegService.processVideo(
          currentVid,
          settings,
          (clipNum, totalClips, clipName, clipPct) => {
            const overall = overallBase + ((clipNum - 1) + clipPct / 100) / totalClips * videoWeight;
            const isStreamCopy =
              settings.mode === 'fast' &&
              settings.cropAspect === 'original' &&
              !settings.bgImage.enabled &&
              !settings.bgm.enabled;

            setProcessingState((prev) => ({
              ...prev,
              currentClipIndex: clipNum,
              totalClipsForCurrentVideo: totalClips,
              clipProgress: clipPct,
              overallProgress: Math.min(99.9, Math.max(0.1, overall)),
              statusMessage: isStreamCopy
                ? `Extracting ${clipName} (${clipNum}/${totalClips}) [Instant Stream Copy]...`
                : `Extracting ${clipName} (${clipNum}/${totalClips}) • ${clipPct}% [${settings.quality || '720p'}]...`,
            }));
          },
          () => cancellationRef.current
        );

        allNewClips.push(...vidClips);
        setClips((prev) => [...prev, ...vidClips]);
      }

      if (!cancellationRef.current) {
        setProcessingState((prev) => ({
          ...prev,
          isProcessing: false,
          overallProgress: 100,
          statusMessage: `Completed! Generated ${allNewClips.length} clips.`,
        }));
        notify(`Successfully generated ${allNewClips.length} clips!`, 'success');
      } else {
        setProcessingState((prev) => ({
          ...prev,
          isProcessing: false,
          statusMessage: 'Processing was cancelled.',
        }));
      }
    } catch (err: any) {
      if (cancellationRef.current) {
        setProcessingState((prev) => ({
          ...prev,
          isProcessing: false,
          statusMessage: 'Processing was cancelled.',
        }));
        return;
      }
      console.error('Video splitting error:', err);
      // Cleanly reset FFmpeg engine instance to prevent aborted WASM errors on next attempt
      await ffmpegService.reset();

      let errorMessage = 'Video processing encountered an unexpected error.';
      if (typeof err === 'string') {
        errorMessage = err;
      } else if (err?.message) {
        errorMessage = err.message;
      } else if (err?.toString) {
        errorMessage = err.toString();
      }

      const recentLogs = ffmpegService.getRecentLogs();
      if (recentLogs && !errorMessage.includes(recentLogs)) {
        errorMessage = `${errorMessage} (${recentLogs})`;
      }

      setProcessingState((prev) => ({
        ...prev,
        isProcessing: false,
        error: errorMessage,
        statusMessage: 'Processing failed.',
      }));
      notify(errorMessage, 'error');
    }
  };

  // Toggle clip selection
  const handleToggleSelectClip = (id: string) => {
    setClips((prev) =>
      prev.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c))
    );
  };

  // Select / Deselect all
  const handleSelectAll = (select: boolean) => {
    setClips((prev) => prev.map((c) => ({ ...c, selected: select })));
  };

  // Remove individual clip
  const handleRemoveClip = (id: string) => {
    const target = clips.find((c) => c.id === id);
    if (target) {
      URL.revokeObjectURL(target.objectUrl);
    }
    setClips((prev) => prev.filter((c) => c.id !== id));
  };

  // Clear all clips
  const handleClearAllClips = () => {
    clips.forEach((c) => URL.revokeObjectURL(c.objectUrl));
    setClips([]);
    notify('All generated clips cleared.', 'info');
  };

  // Download single clip
  const handleDownloadSingleClip = (clip: ClipItem) => {
    triggerDownload(clip.blob, clip.name);
    notify(`Downloaded ${clip.name}`, 'success');
  };

  // Download selected clips as ZIP
  const handleDownloadZip = async () => {
    const selected = clips.filter((c) => c.selected);
    if (selected.length === 0) {
      notify('Please select at least one clip to download.', 'error');
      return;
    }

    try {
      setZipProgress({
        isZipping: true,
        currentFile: 'Starting ZIP archive...',
        percent: 0,
      });

      const zipBlob = await createZipArchive(selected, (progress) => {
        setZipProgress(progress);
      });

      const timestamp = new Date().toISOString().slice(0, 10);
      const zipFileName = `Video-Cutter-Export-${timestamp}.zip`;

      triggerDownload(zipBlob, zipFileName);
      notify(`ZIP archive generated and downloaded!`, 'success');
    } catch (err: any) {
      console.error('ZIP generation error:', err);
      notify(err?.message || 'Failed to generate ZIP archive.', 'error');
    } finally {
      setZipProgress({
        isZipping: false,
        currentFile: '',
        percent: 0,
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition-colors">
      {/* Global Header */}
      <Header
        theme={theme}
        onThemeChange={setTheme}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Floating Notifications */}
      {userNotification && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce">
          <div
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-lg border text-xs font-medium backdrop-blur-md ${
              userNotification.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800'
                : userNotification.type === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/90 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-800'
                : 'bg-indigo-50 dark:bg-indigo-950/90 text-indigo-800 dark:text-indigo-200 border-indigo-300 dark:border-indigo-800'
            }`}
          >
            {userNotification.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            {userNotification.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-500" />}
            {userNotification.type === 'info' && <Sparkles className="w-4 h-4 text-indigo-500" />}
            <span>{userNotification.message}</span>
          </div>
        </div>
      )}

      {/* Main Workspace Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Hero Banner / Introductory Headline */}
        <div className="text-center sm:text-left max-w-3xl space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Split your videos for social media in seconds
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Upload single or multiple videos, configure clip length, and export high-quality clips for Instagram Reels, YouTube Shorts, and TikTok — 100% locally in your browser.
          </p>
        </div>

        {/* Active Processing Indicator */}
        <ProcessingBar
          state={processingState}
          onCancel={handleCancelProcessing}
        />

        {/* Configuration Sections - Held / Locked while processing is active */}
        <div
          className={`space-y-6 transition-all duration-300 ${
            processingState.isProcessing
              ? 'pointer-events-none opacity-40 select-none cursor-not-allowed filter grayscale-[20%]'
              : ''
          }`}
        >
          {/* Video Upload Section */}
          <VideoUploader
            videos={videos}
            onAddVideos={handleAddVideos}
            onRemoveVideo={handleRemoveVideo}
            onClearVideos={handleClearVideos}
            onUpdateVideoDuration={handleUpdateVideoDuration}
            onSelectAudioTrack={handleUpdateAudioTrack}
            currentRangeStart={settings.rangeStart}
            onSetRangeStart={(seconds) => {
              handleUpdateSettings({
                rangeMode: seconds > 0 ? 'custom' : 'all',
                rangeStart: seconds,
              });
              notify(
                seconds > 0
                  ? `Clips configured to start after ${formatTime(seconds)}!`
                  : 'Clips configured to start from the beginning (00:00).',
                'info'
              );
            }}
            disabled={processingState.isProcessing}
          />

          {/* Clip Duration, Presets & 9:16 Template Preview */}
          <DurationControls
            videos={videos}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onGenerateClips={handleGenerateClips}
            isProcessing={processingState.isProcessing}
          />

          {/* Background Image & Video Framing */}
          <BgImageControls
            settings={settings.bgImage}
            onChange={handleUpdateBgImage}
            primaryVideo={videos[0]}
            disabled={processingState.isProcessing}
          />

          {/* Optional Background Music (BGM) */}
          <BgmControls
            settings={settings.bgm}
            onChange={handleUpdateBgm}
            disabled={processingState.isProcessing}
          />
        </div>

        {/* Generated Clips Gallery */}
        <ClipsGallery
          clips={clips}
          onToggleSelectClip={handleToggleSelectClip}
          onSelectAll={handleSelectAll}
          onPreviewClip={(clip) => setPreviewClip(clip)}
          onDownloadSingleClip={handleDownloadSingleClip}
          onRemoveClip={handleRemoveClip}
          onClearAllClips={handleClearAllClips}
          onDownloadZip={handleDownloadZip}
          zipProgress={zipProgress}
          disabled={processingState.isProcessing}
        />
      </main>

      {/* Video Preview Modal */}
      <PreviewModal
        clip={previewClip}
        clips={clips}
        onClose={() => setPreviewClip(null)}
        onSelectClip={(c) => setPreviewClip(c)}
        onDownloadClip={handleDownloadSingleClip}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800/80 py-6 px-4 text-center text-xs text-neutral-500 dark:text-neutral-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>Video Cutter — Local WebAssembly Social Clip Slicer</span>
          <span>No files are ever uploaded to a server • 100% Client-Side</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
