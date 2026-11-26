import React, { useRef, useState } from 'react';
import { UploadCloud, Video, Trash2, Film, Sparkles, AlertTriangle, Edit3, Check, X, Globe } from 'lucide-react';
import { VideoFile } from '../types';
import { formatBytes, formatTime, parseTimeString } from '../utils/formatters';

interface VideoUploaderProps {
  videos: VideoFile[];
  onAddVideos: (files: FileList | File[]) => void;
  onRemoveVideo: (id: string) => void;
  onClearVideos: () => void;
  onUpdateVideoDuration?: (id: string, duration: number) => void;
  onSelectAudioTrack?: (id: string, trackIndex: number) => void;
  currentRangeStart?: number;
  onSetRangeStart?: (seconds: number) => void;
  disabled?: boolean;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({
  videos,
  onAddVideos,
  onRemoveVideo,
  onClearVideos,
  onUpdateVideoDuration,
  onSelectAudioTrack,
  currentRangeStart = 0,
  onSetRangeStart,
  disabled = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [editingDurationId, setEditingDurationId] = useState<string | null>(null);
  const [customDurationInput, setCustomDurationInput] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddVideos(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddVideos(e.target.files);
      e.target.value = '';
    }
  };

  const handleLoadSample = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled || isLoadingSample) return;

    try {
      setIsLoadingSample(true);
      const res = await fetch('/sample-video.mp4');
      if (!res.ok) throw new Error('Sample video not found');
      const blob = await res.blob();
      const sampleFile = new File([blob], 'bunny_demo_30s.mp4', { type: 'video/mp4' });
      onAddVideos([sampleFile]);
    } catch (err) {
      console.error('Failed to load sample video:', err);
    } finally {
      setIsLoadingSample(false);
    }
  };

  const startEditDuration = (vid: VideoFile) => {
    if (disabled) return;
    setEditingDurationId(vid.id);
    setCustomDurationInput(vid.duration > 0 ? formatTime(vid.duration) : '03:00:00');
  };

  const saveCustomDuration = (id: string) => {
    if (disabled) return;
    const secs = parseTimeString(customDurationInput);
    if (secs > 0 && onUpdateVideoDuration) {
      onUpdateVideoDuration(id, secs);
    }
    setEditingDurationId(null);
  };

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 shadow-xs">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Upload Videos
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Select one or multiple videos to split into social-ready clips.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {videos.length === 0 && (
            <button
              type="button"
              onClick={handleLoadSample}
              disabled={disabled || isLoadingSample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 border border-indigo-200/60 dark:border-indigo-800/60 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isLoadingSample ? 'Loading Demo...' : 'Try Demo Video'}
            </button>
          )}

          {videos.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                {videos.length} {videos.length === 1 ? 'video' : 'videos'} loaded
              </span>
              <button
                type="button"
                onClick={onClearVideos}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="video/*,.mp4,.mov,.webm,.mkv,.avi,.m4v"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        className={`relative cursor-pointer rounded-xl border-2 border-dashed p-6 sm:p-8 text-center transition-all ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30 scale-[0.99]'
            : 'border-neutral-300 dark:border-neutral-700/80 hover:border-neutral-400 dark:hover:border-neutral-600 bg-neutral-50/50 dark:bg-neutral-800/20'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <div className="flex flex-col items-center justify-center gap-3 max-w-sm mx-auto">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/50">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
              <span className="text-indigo-600 dark:text-indigo-400 font-semibold underline underline-offset-2">
                Click to browse
              </span>{' '}
              or drag & drop videos here
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Supports MP4, MOV, WebM, MKV, AVI (Multi-file & long video support)
            </p>
          </div>
        </div>
      </div>

      {/* Uploaded Videos List */}
      {videos.length > 0 && (
        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Queued Videos ({videos.length})
            </h3>
            <button
              type="button"
              onClick={handleLoadSample}
              disabled={disabled || isLoadingSample}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <Sparkles className="w-3 h-3" />
              + Add demo clip
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {videos.map((vid) => {
              const isUnread = vid.duration <= 0;
              const isEditing = editingDurationId === vid.id;

              return (
                <div
                  key={vid.id}
                  className={`group relative flex flex-col p-3 rounded-xl border transition-all ${
                    isUnread
                      ? 'border-amber-300 dark:border-amber-700/80 bg-amber-50/30 dark:bg-amber-950/20'
                      : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Thumbnail Preview */}
                    <div className="relative w-20 h-14 rounded-lg bg-neutral-900 overflow-hidden shrink-0 flex items-center justify-center border border-neutral-200 dark:border-neutral-800">
                      {vid.thumbnailUrl ? (
                        <img
                          src={vid.thumbnailUrl}
                          alt={vid.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Video className="w-5 h-5 text-neutral-400" />
                      )}

                      {/* Duration Tag */}
                      <span
                        onClick={() => startEditDuration(vid)}
                        title="Click to edit or set duration"
                        className={`absolute bottom-1 right-1 px-1 py-0.5 text-[10px] font-mono font-medium rounded cursor-pointer leading-none flex items-center gap-0.5 ${
                          isUnread
                            ? 'bg-amber-600 text-white animate-pulse'
                            : 'bg-black/80 text-white hover:bg-indigo-600 transition-colors'
                        }`}
                      >
                        {isUnread ? (
                          <>
                            <AlertTriangle className="w-2.5 h-2.5" />
                            00:00 (Set)
                          </>
                        ) : (
                          vid.formattedDuration
                        )}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-xs font-medium text-neutral-900 dark:text-neutral-100 truncate"
                        title={vid.name}
                      >
                        {vid.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-500 dark:text-neutral-400 flex-wrap">
                        <span>{formatBytes(vid.size)}</span>
                        <span>•</span>
                        <span className="uppercase">{vid.format}</span>
                        {vid.codec && (
                          <>
                            <span>•</span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wide ${
                                vid.codec.toUpperCase().includes('AV1')
                                  ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                                  : 'bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200'
                              }`}
                            >
                              {vid.codec}
                            </span>
                          </>
                        )}
                        {vid.width > 0 && vid.height > 0 && (
                          <>
                            <span>•</span>
                            <span>
                              {vid.width}×{vid.height}
                            </span>
                          </>
                        )}
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => startEditDuration(vid)}
                          className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5 font-medium"
                        >
                          <Edit3 className="w-2.5 h-2.5" />
                          {isUnread ? 'Set duration' : 'Edit length & start'}
                        </button>
                        {currentRangeStart > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold font-mono">
                              Starts at {formatTime(currentRangeStart)}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Multi-Language Audio Track Selection */}
                      {vid.audioTracks && vid.audioTracks.length > 1 && (
                        <div className="mt-2.5 flex items-center gap-2 flex-wrap text-xs bg-neutral-50 dark:bg-neutral-800/60 p-2 px-2.5 rounded-lg border border-neutral-200/60 dark:border-neutral-700/60">
                          <span className="font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5 text-[11px]">
                            <Globe className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            Preferred Language:
                          </span>
                          <select
                            value={vid.selectedAudioTrackIndex ?? 0}
                            onChange={(e) => onSelectAudioTrack?.(vid.id, parseInt(e.target.value, 10))}
                            disabled={disabled}
                            className="text-xs px-2.5 py-1 rounded-md bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white font-medium focus:ring-1 focus:ring-indigo-500 shadow-2xs"
                          >
                            {vid.audioTracks.map((track) => (
                              <option key={track.index} value={track.index}>
                                {track.label}
                              </option>
                            ))}
                          </select>
                          <span className="text-[10px] text-neutral-400">
                            ({vid.audioTracks.length} audio tracks available)
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={() => onRemoveVideo(vid.id)}
                      disabled={disabled}
                      title="Remove video"
                      className="opacity-70 group-hover:opacity-100 p-1.5 text-neutral-400 hover:text-rose-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Inline Duration Editor when needed or requested */}
                  {isEditing && (
                    <div className="mt-2.5 pt-2 border-t border-neutral-200/80 dark:border-neutral-800/80 space-y-2.5 animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                          Set Video Duration (hh:mm:ss or mm:ss):
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingDurationId(null)}
                          className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={customDurationInput}
                          onChange={(e) => setCustomDurationInput(e.target.value)}
                          placeholder="e.g. 03:00:00"
                          className="w-28 px-2 py-1 text-xs rounded-md font-mono bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => saveCustomDuration(vid.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-indigo-600 text-white hover:bg-indigo-500"
                        >
                          <Check className="w-3 h-3" />
                          Apply
                        </button>

                        {/* Quick Presets */}
                        <div className="flex items-center gap-1.5">
                          {[
                            { label: '1h', secs: 3600, val: '01:00:00' },
                            { label: '2h', secs: 7200, val: '02:00:00' },
                            { label: '3h', secs: 10800, val: '03:00:00' },
                          ].map((preset) => {
                            const isSelected =
                              parseTimeString(customDurationInput) === preset.secs ||
                              customDurationInput.trim() === preset.val;
                            return (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() => setCustomDurationInput(preset.val)}
                                className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white shadow-xs font-semibold ring-1 ring-indigo-500'
                                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                                }`}
                              >
                                {preset.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Where to Start Clipping Video */}
                      <div className="pt-2 border-t border-neutral-200/60 dark:border-neutral-800/60">
                        <span className="text-[11px] font-medium text-neutral-700 dark:text-neutral-300 block mb-1">
                          Where to Start Clipping Video:
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {[
                            { label: 'Start (00:00)', secs: 0 },
                            { label: 'After 30 mins', secs: 1800 },
                            { label: 'After 1 hour (01:00:00)', secs: 3600 },
                            { label: 'After 2 hours (02:00:00)', secs: 7200 },
                          ].map((item) => {
                            const isSelected = (!currentRangeStart && item.secs === 0) || currentRangeStart === item.secs;
                            return (
                              <button
                                key={item.secs}
                                type="button"
                                onClick={() => onSetRangeStart?.(item.secs)}
                                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white shadow-xs'
                                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700'
                                }`}
                              >
                                {item.label}
                              </button>
                            );
                          })}
                        </div>
                        {currentRangeStart > 0 && (
                          <p className="text-[10px] text-indigo-600 dark:text-indigo-400 mt-1 font-medium">
                            ✓ Clips will start cutting after {formatTime(currentRangeStart)}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Warning banner if duration is 0 */}
                  {isUnread && !isEditing && (
                    <div
                      onClick={() => startEditDuration(vid)}
                      className="cursor-pointer mt-2 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-700 dark:text-amber-300 flex items-center justify-between"
                    >
                      <span className="flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        Video duration unread. Click to enter length (e.g. 3 hours).
                      </span>
                      <span className="font-semibold underline">Set now</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
