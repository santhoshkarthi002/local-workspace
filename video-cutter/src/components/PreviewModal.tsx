import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Download,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
} from 'lucide-react';
import { ClipItem } from '../types';
import { formatBytes, formatTime } from '../utils/formatters';

interface PreviewModalProps {
  clip: ClipItem | null;
  clips: ClipItem[];
  onClose: () => void;
  onSelectClip: (clip: ClipItem) => void;
  onDownloadClip: (clip: ClipItem) => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({
  clip,
  clips,
  onClose,
  onSelectClip,
  onDownloadClip,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ' && clip) {
        // Space to toggle play/pause
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clip]);

  // Reset video state when clip changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  }, [clip?.id]);

  if (!clip) return null;

  const currentIndex = clips.findIndex((c) => c.id === clip.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < clips.length - 1;

  const handlePrev = () => {
    if (hasPrev) {
      onSelectClip(clips[currentIndex - 1]);
    }
  };

  const handleNext = () => {
    if (hasNext) {
      onSelectClip(clips[currentIndex + 1]);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || clip.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      videoRef.current.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm animate-fadeIn">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-4xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-800 bg-neutral-900/90 text-white">
          <div className="flex items-center gap-2 truncate pr-4">
            <Film className="w-4 h-4 text-indigo-400 shrink-0" />
            <h3 className="text-sm font-semibold truncate" title={clip.name}>
              {clip.name}
            </h3>
            <span className="text-xs text-neutral-400 font-mono px-2 py-0.5 rounded bg-neutral-800 shrink-0">
              {currentIndex + 1} of {clips.length}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Player Display */}
        <div className="relative bg-black flex items-center justify-center min-h-[320px] max-h-[58vh] overflow-hidden group">
          <video
            ref={videoRef}
            src={clip.objectUrl}
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={() => setIsPlaying(false)}
            onClick={togglePlay}
            className="w-full h-full max-h-[58vh] object-contain cursor-pointer"
          />

          {/* Central play trigger if paused */}
          {!isPlaying && (
            <button
              type="button"
              onClick={togglePlay}
              className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-indigo-600/90 text-white flex items-center justify-center shadow-xl hover:scale-110 transition-transform"
            >
              <Play className="w-7 h-7 fill-current ml-1" />
            </button>
          )}

          {/* Previous & Next overlay buttons */}
          {hasPrev && (
            <button
              type="button"
              onClick={handlePrev}
              title="Previous clip"
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/85 text-white backdrop-blur-xs transition-transform hover:scale-105"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {hasNext && (
            <button
              type="button"
              onClick={handleNext}
              title="Next clip"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/85 text-white backdrop-blur-xs transition-transform hover:scale-105"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Custom Video Controls & Scrubber */}
        <div className="p-4 bg-neutral-900 border-t border-neutral-800 space-y-3">
          {/* Timeline slider */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-neutral-400 min-w-[42px]">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min="0"
              max={duration || clip.duration}
              step="0.05"
              value={currentTime}
              onChange={handleSeek}
              className="flex-1 h-1.5 rounded-lg bg-neutral-700 appearance-none accent-indigo-500 cursor-pointer"
            />
            <span className="text-xs font-mono text-neutral-400 min-w-[42px] text-right">
              {formatTime(duration || clip.duration)}
            </span>
          </div>

          {/* Bottom controls row */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white transition-colors"
                title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              </button>

              {/* Volume */}
              <div className="flex items-center gap-1.5 pl-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  className="p-1.5 text-neutral-400 hover:text-white transition-colors"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-16 h-1 rounded bg-neutral-700 appearance-none accent-indigo-500 cursor-pointer"
                />
              </div>

              {/* Time Range Info */}
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-neutral-400 pl-3 border-l border-neutral-800">
                <Clock className="w-3.5 h-3.5" />
                <span>Segment: {clip.formattedRange}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="p-2 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                title="Fullscreen"
              >
                <Maximize className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onDownloadClip(clip)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                Download Clip
              </button>
            </div>
          </div>
        </div>

        {/* Clip Details Footer */}
        <div className="px-5 py-3 bg-neutral-950 border-t border-neutral-800/80 text-xs text-neutral-400 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <span>
              Source: <strong className="text-neutral-200">{clip.originalVideoName}</strong>
            </span>
            <span>•</span>
            <span>
              Size: <strong className="text-neutral-200">{formatBytes(clip.size)}</strong>
            </span>
          </div>

          <div className="text-[11px] text-neutral-500">
            Use Left/Right arrows or buttons to switch clips
          </div>
        </div>
      </div>
    </div>
  );
};
