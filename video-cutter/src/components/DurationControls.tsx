import React, { useState } from 'react';
import {
  Clock,
  Share2,
  Layers,
  ChevronDown,
  ChevronUp,
  Play,
  SlidersHorizontal,
  AlertCircle,
  Globe,
  Zap,
} from 'lucide-react';
import { ProcessingSettings, VideoFile } from '../types';
import { DURATION_PRESETS, SOCIAL_PRESETS } from '../constants/presets';
import { calculateClipPlan, formatTime, parseTimeString } from '../utils/formatters';
import { TemplatePreview } from './TemplatePreview';

interface DurationControlsProps {
  videos: VideoFile[];
  settings: ProcessingSettings;
  onUpdateSettings: (settings: Partial<ProcessingSettings>) => void;
  onGenerateClips: () => void;
  isProcessing: boolean;
}

export const DurationControls: React.FC<DurationControlsProps> = ({
  videos,
  settings,
  onUpdateSettings,
  onGenerateClips,
  isProcessing,
}) => {
  const [isCustomMode, setIsCustomMode] = useState<boolean>(() => {
    return !DURATION_PRESETS.some((p) => p.value === settings.clipDuration);
  });
  const [customValue, setCustomValue] = useState<string>(settings.clipDuration.toString());
  const [showPlanBreakdown, setShowPlanBreakdown] = useState<boolean>(false);
  const [showRangeOptions, setShowRangeOptions] = useState<boolean>(true);

  // Time range inputs
  const [rangeStartInput, setRangeStartInput] = useState<string>(formatTime(settings.rangeStart || 0));
  const [rangeEndInput, setRangeEndInput] = useState<string>(
    settings.rangeEnd ? formatTime(settings.rangeEnd) : ''
  );

  React.useEffect(() => {
    setRangeStartInput(formatTime(settings.rangeStart || 0));
  }, [settings.rangeStart]);

  React.useEffect(() => {
    setRangeEndInput(settings.rangeEnd ? formatTime(settings.rangeEnd) : '');
  }, [settings.rangeEnd]);

  // Calculate total clips to be generated across all loaded videos
  const totalEstimatedClips = videos.reduce((acc, vid) => {
    const plans = calculateClipPlan(
      vid.duration,
      settings.clipDuration,
      settings.rangeMode === 'custom' ? settings.rangeStart : 0,
      settings.rangeMode === 'custom' ? settings.rangeEnd : undefined,
      settings.maxClipsLimit,
      settings.customStartPartIndex
    );
    return acc + plans.length;
  }, 0);

  const hasZeroDurationVideo = videos.some((v) => v.duration <= 0);
  const hasAv1Video = videos.some((v) => v.codec?.toUpperCase().includes('AV1'));

  const handleSelectPreset = (seconds: number) => {
    setIsCustomMode(false);
    onUpdateSettings({ clipDuration: seconds });
    setCustomValue(seconds.toString());
  };

  const handleCustomDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomValue(val);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed > 0 && parsed <= 7200) {
      onUpdateSettings({ clipDuration: parsed });
    }
  };

  const handleSocialPresetSelect = (presetId: string) => {
    const preset = SOCIAL_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      onUpdateSettings({
        socialPresetId: preset.id,
        clipDuration: preset.recommendedDuration,
        cropAspect: hasAv1Video ? 'original' : preset.id === 'custom' ? settings.cropAspect : '9:16',
      });
      setIsCustomMode(false);
      setCustomValue(preset.recommendedDuration.toString());
    }
  };

  const applyRangeInputs = () => {
    const startSec = parseTimeString(rangeStartInput);
    const endSec = rangeEndInput ? parseTimeString(rangeEndInput) : undefined;
    onUpdateSettings({
      rangeMode: 'custom',
      rangeStart: startSec,
      rangeEnd: endSec && endSec > startSec ? endSec : undefined,
    });
  };

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 shadow-xs space-y-6">
      {/* 1. Clip Duration Selection */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Clip Duration
          </label>
          <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
            {settings.clipDuration}s per clip
          </span>
        </div>

        {/* Duration pills */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {DURATION_PRESETS.map((preset) => {
            const isSelected = !isCustomMode && settings.clipDuration === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                onClick={() => handleSelectPreset(preset.value)}
                disabled={isProcessing}
                className={`py-2 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs shadow-indigo-600/30'
                    : 'bg-neutral-100 dark:bg-neutral-800/80 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                } disabled:opacity-50`}
              >
                {preset.label}
              </button>
            );
          })}

          {/* Custom Button */}
          <button
            type="button"
            onClick={() => {
              setIsCustomMode(true);
            }}
            disabled={isProcessing}
            className={`py-2 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
              isCustomMode
                ? 'bg-indigo-600 text-white shadow-xs shadow-indigo-600/30'
                : 'bg-neutral-100 dark:bg-neutral-800/80 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
            } disabled:opacity-50`}
          >
            Custom
          </button>
        </div>

        {/* Custom duration input field */}
        {isCustomMode && (
          <div className="mt-3 flex items-center gap-3 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 animate-fadeIn">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 shrink-0">
              Custom Length:
            </span>
            <div className="relative flex-1 max-w-[160px]">
              <input
                type="number"
                min="1"
                max="3600"
                value={customValue}
                onChange={handleCustomDurationChange}
                disabled={isProcessing}
                className="w-full pl-3 pr-8 py-1.5 rounded-lg text-sm bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
                placeholder="Seconds"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-neutral-400 pointer-events-none">
                sec
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Enter any duration from 1s to 3600s
            </p>
          </div>
        )}
      </div>

      {/* 2. Social Media Presets */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
            <Share2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Social Media Preset (Optional)
          </label>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Suggested durations
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {SOCIAL_PRESETS.map((preset) => {
            const isSelected = settings.socialPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSocialPresetSelect(preset.id)}
                disabled={isProcessing}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 ring-1 ring-indigo-500/50'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30 hover:border-neutral-300 dark:hover:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                } disabled:opacity-50`}
              >
                <div className="font-semibold text-xs text-neutral-900 dark:text-white flex items-center justify-between">
                  {preset.name}
                </div>
                <div className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-1 truncate">
                  {preset.aspectRatioNote}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Range & Start Offset Controls (Start after 1h, 2h, etc.) */}
      <div className="pt-2 border-t border-neutral-200/80 dark:border-neutral-800/80">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
            Where to Start & Clipping Range
            {settings.rangeStart > 0 && (
              <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Starts after {formatTime(settings.rangeStart)}
              </span>
            )}
          </label>
          <button
            type="button"
            onClick={() => setShowRangeOptions(!showRangeOptions)}
            className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
          >
            <span>{showRangeOptions ? 'Hide range options' : 'Configure start offset & range'}</span>
            {showRangeOptions ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>

        {showRangeOptions && (
          <div className="mt-3 p-3.5 rounded-xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-3.5 animate-fadeIn">
            {/* Quick Start-Time Shortcuts */}
            <div>
              <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">
                Quick Start Offset (Where to begin cutting):
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { label: 'Start (00:00:00)', secs: 0 },
                  { label: 'After 30 mins', secs: 1800 },
                  { label: 'After 1 hour', secs: 3600 },
                  { label: 'After 1.5 hours', secs: 5400 },
                  { label: 'After 2 hours', secs: 7200 },
                  { label: 'After 2.5 hours', secs: 9000 },
                ].map((item) => {
                  const isCurrent = settings.rangeMode === (item.secs === 0 ? 'all' : 'custom') && settings.rangeStart === item.secs;
                  return (
                    <button
                      key={item.secs}
                      type="button"
                      onClick={() => {
                        if (item.secs === 0) {
                          onUpdateSettings({ rangeMode: 'all', rangeStart: 0, rangeEnd: undefined });
                          setRangeStartInput('00:00:00');
                          setRangeEndInput('');
                        } else {
                          onUpdateSettings({ rangeMode: 'custom', rangeStart: item.secs });
                          setRangeStartInput(formatTime(item.secs));
                        }
                      }}
                      className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                        isCurrent
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-neutral-200/60 dark:border-neutral-700/60">
              {/* Range Mode */}
              <div>
                <label className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1 block">
                  Processing Mode:
                </label>
                <div className="flex rounded-lg p-0.5 bg-neutral-200/80 dark:bg-neutral-700/80">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings({ rangeMode: 'all', rangeStart: 0, rangeEnd: undefined });
                      setRangeStartInput('00:00:00');
                      setRangeEndInput('');
                    }}
                    className={`flex-1 py-1 text-xs font-medium rounded-md transition-all ${
                      settings.rangeMode === 'all'
                        ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    Entire Video
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ rangeMode: 'custom' })}
                    className={`flex-1 py-1 text-xs font-medium rounded-md transition-all ${
                      settings.rangeMode === 'custom'
                        ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    Custom Time Range
                  </button>
                </div>
              </div>

              {/* Clip Count Limit */}
              <div>
                <label className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1 block">
                  Batch Clip Limit (Prevent High Memory Usage):
                </label>
                <select
                  value={settings.maxClipsLimit || 'all'}
                  onChange={(e) => {
                    const val = e.target.value === 'all' ? undefined : parseInt(e.target.value, 10);
                    onUpdateSettings({ maxClipsLimit: val });
                  }}
                  className="w-full py-1.5 px-2.5 rounded-lg text-xs bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white"
                >
                  <option value="all">All clips (Full cut)</option>
                  <option value="10">First 10 clips (Recommended for testing)</option>
                  <option value="20">First 20 clips</option>
                  <option value="50">First 50 clips</option>
                  <option value="100">First 100 clips</option>
                </select>
              </div>
            </div>

            {/* Custom Range Inputs */}
            {settings.rangeMode === 'custom' && (
              <div className="pt-2 border-t border-neutral-200/60 dark:border-neutral-700/60 space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-neutral-600 dark:text-neutral-400 font-medium">Start at (From):</span>
                    <input
                      type="text"
                      value={rangeStartInput}
                      onChange={(e) => setRangeStartInput(e.target.value)}
                      onBlur={applyRangeInputs}
                      placeholder="hh:mm:ss"
                      className="w-24 px-2 py-1 rounded text-xs font-mono bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-center"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-neutral-600 dark:text-neutral-400 font-medium">Stop at (To):</span>
                    <input
                      type="text"
                      value={rangeEndInput}
                      onChange={(e) => setRangeEndInput(e.target.value)}
                      onBlur={applyRangeInputs}
                      placeholder="Leave blank for end"
                      className="w-32 px-2 py-1 rounded text-xs font-mono bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-center"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={applyRangeInputs}
                    className="px-2.5 py-1 text-xs font-semibold rounded bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60 hover:bg-indigo-100"
                  >
                    Apply Range
                  </button>
                </div>

                {/* Popular Multi-Hour Segments */}
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 flex-wrap">
                  <span className="text-[10px] uppercase font-semibold text-neutral-400">Jump To Range:</span>
                  {[
                    { label: '1h to 1h 30m', start: 3600, end: 5400, startStr: '01:00:00', endStr: '01:30:00' },
                    { label: '1h to 2h', start: 3600, end: 7200, startStr: '01:00:00', endStr: '02:00:00' },
                    { label: '2h to 2h 30m', start: 7200, end: 9000, startStr: '02:00:00', endStr: '02:30:00' },
                    { label: '2h to 3h', start: 7200, end: 10800, startStr: '02:00:00', endStr: '03:00:00' },
                  ].map((seg) => {
                    const isSelected =
                      settings.rangeMode === 'custom' &&
                      settings.rangeStart === seg.start &&
                      settings.rangeEnd === seg.end;
                    return (
                      <button
                        key={seg.label}
                        type="button"
                        onClick={() => {
                          setRangeStartInput(seg.startStr);
                          setRangeEndInput(seg.endStr);
                          onUpdateSettings({ rangeMode: 'custom', rangeStart: seg.start, rangeEnd: seg.end });
                        }}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                            : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700'
                        }`}
                      >
                        {seg.label}
                      </button>
                    );
                  })}
                </div>

                {/* Starting Part Number Customization */}
                <div className="flex items-center gap-2 pt-1 text-xs flex-wrap">
                  <span className="text-neutral-600 dark:text-neutral-400 font-medium">Starting Part Number:</span>
                  <input
                    type="number"
                    min={1}
                    value={
                      settings.customStartPartIndex ??
                      (Math.floor((settings.rangeMode === 'custom' ? settings.rangeStart : 0) / settings.clipDuration) + 1)
                    }
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      onUpdateSettings({ customStartPartIndex: !isNaN(val) && val > 0 ? val : undefined });
                    }}
                    className="w-20 px-2 py-1 rounded text-xs font-mono font-semibold bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-center"
                  />
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    (Auto-continued series numbering, e.g. Part 121 for Hour 2)
                  </span>
                  {settings.customStartPartIndex !== undefined && (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ customStartPartIndex: undefined })}
                      className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Reset to auto
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Live Visual Status Box */}
            {settings.rangeStart > 0 && (
              <div className="p-2.5 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/60 text-xs text-indigo-900 dark:text-indigo-200 flex items-center justify-between">
                <span>
                  ✂️ <strong>Clips will start at {formatTime(settings.rangeStart)}</strong>{' '}
                  {settings.rangeEnd ? `and stop at ${formatTime(settings.rangeEnd)}` : '(continuing until end of video)'}.
                </span>
                <span className="font-mono font-medium text-[11px] text-indigo-600 dark:text-indigo-400">
                  Part {settings.customStartPartIndex ?? (Math.floor(settings.rangeStart / settings.clipDuration) + 1)}: {formatTime(settings.rangeStart)} – {formatTime(settings.rangeStart + settings.clipDuration)}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Multi-Audio Language Selection (when multi-audio video is loaded) */}
      {videos.some((v) => v.audioTracks && v.audioTracks.length > 1) && (
        <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div>
              <span className="font-semibold text-neutral-900 dark:text-neutral-100 block">
                Preferred Audio Language
              </span>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Choose the audio stream language to include in your clips
              </span>
            </div>
          </div>
          <select
            value={settings.selectedAudioTrackIndex ?? 0}
            onChange={(e) => onUpdateSettings({ selectedAudioTrackIndex: parseInt(e.target.value, 10) })}
            disabled={isProcessing}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white font-medium text-xs shadow-2xs focus:ring-1 focus:ring-indigo-500"
          >
            {(videos.find((v) => v.audioTracks && v.audioTracks.length > 1)?.audioTracks || []).map((t) => (
              <option key={t.index} value={t.index}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* 4. Aspect Ratio Format & Cutting Engine Mode */}
      <div className="pt-2 border-t border-neutral-200/80 dark:border-neutral-800/80 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Aspect Ratio choice */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block">
                Aspect Ratio Format
              </label>
              {hasAv1Video && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                  AV1 Stream Copy
                </span>
              )}
            </div>
            <div className="flex rounded-lg p-0.5 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700/60">
              <button
                type="button"
                onClick={() => onUpdateSettings({ cropAspect: 'original' })}
                disabled={isProcessing}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                  settings.cropAspect === 'original'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
                }`}
              >
                Original (Lossless / Fast)
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ cropAspect: '9:16' })}
                disabled={isProcessing || hasAv1Video}
                title={hasAv1Video ? 'AV1 YouTube videos use Original (Stream Copy) for instant cutting' : undefined}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                  settings.cropAspect === '9:16'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                9:16 Vertical (Reels/Shorts)
              </button>
            </div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
              {hasAv1Video
                ? '⚡ AV1 video detected: Stream Copy in Original mode cuts clips in ~0.2s without quality loss.'
                : settings.cropAspect === 'original'
                ? 'Maintains source dimensions without modifying or cropping video.'
                : 'Pads video into standard 9:16 vertical resolution (1080×1920).'}
            </p>
          </div>

          {/* Processing mode */}
          <div>
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5 block">
              Cutting Engine Mode
            </label>
            <div className="flex rounded-lg p-0.5 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700/60">
              <button
                type="button"
                onClick={() => onUpdateSettings({ mode: 'fast' })}
                disabled={isProcessing || settings.cropAspect === '9:16' || settings.bgImage?.enabled}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                  settings.mode === 'fast' && settings.cropAspect === 'original' && !settings.bgImage?.enabled
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
                } disabled:opacity-50`}
              >
                Stream Copy (Instant)
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ mode: 'exact' })}
                disabled={isProcessing || hasAv1Video}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                  settings.mode === 'exact' || settings.cropAspect === '9:16' || settings.bgImage?.enabled
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                Exact Re-encode
              </button>
            </div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
              {settings.cropAspect === '9:16' || settings.bgImage?.enabled
                ? 'Re-encoding active to composite background image and adjust dimensions.'
                : 'Stream Copy cuts video in under 1 second without quality loss.'}
            </p>
          </div>
        </div>

        {/* Encoding Speed & Resolution Profile */}
        {(settings.cropAspect === '9:16' || settings.bgImage?.enabled || settings.mode === 'exact') && (
          <div className="p-3.5 rounded-xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-2 animate-fadeIn">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Encoding Resolution & Speed Profile:
              </label>
              <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                {settings.quality === '1080p' ? 'Full HD (1080p)' : settings.quality === '540p' ? 'Ultra-Fast (540p)' : 'Fast HD (720p - Recommended)'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: '720p', label: '720p HD (Recommended)', badge: '⚡ 3.5x Faster', sub: 'Optimized for social media' },
                { id: '540p', label: '540p Ultra-Fast', badge: '🚀 8x Faster', sub: 'Best for long anime & episodes' },
                { id: '1080p', label: '1080p Full HD', badge: 'Slowest', sub: 'Maximum fidelity for short clips' },
              ].map((res) => {
                const isSelected = (settings.quality || '720p') === res.id;
                return (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => onUpdateSettings({ quality: res.id as any })}
                    disabled={isProcessing}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-indigo-500 bg-white dark:bg-neutral-800 ring-2 ring-indigo-500/30 shadow-xs'
                        : 'border-neutral-200 dark:border-neutral-700/80 bg-white/70 dark:bg-neutral-900/60 hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="text-xs font-bold text-neutral-900 dark:text-white truncate">{res.label}</span>
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 shrink-0">{res.badge}</span>
                    </div>
                    <div className="text-[10px] text-neutral-500 truncate">{res.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Processing Mode Banner (Explaining why it is Fast or Re-encoding) */}
        {settings.mode === 'fast' && settings.cropAspect === 'original' && !settings.bgImage?.enabled && !settings.bgm?.enabled ? (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2.5">
            <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <strong>Instant Stream Copy Active:</strong> Splits your video in <strong>under 0.5s per clip</strong> with zero quality degradation.
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2.5 flex-wrap">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                <strong>Frame Re-encoding Active:</strong> Compositing frames locally in browser ({settings.quality || '720p'} active).
              </span>
            </div>
            {settings.cropAspect === 'original' && !settings.bgImage?.enabled && !settings.bgm?.enabled && (
              <button
                type="button"
                onClick={() => onUpdateSettings({ mode: 'fast' })}
                disabled={isProcessing}
                className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition-colors shrink-0"
              >
                Switch to Instant Stream Copy (&lt;1s)
              </button>
            )}
          </div>
        )}

        {/* 9:16 Vertical Template Preview & Selection */}
        {settings.cropAspect === '9:16' && (
          <TemplatePreview
            selectedTemplate={settings.templateStyle}
            onSelectTemplate={(tpl) => {
              onUpdateSettings({
                templateStyle: tpl,
                ...(tpl === 'image'
                  ? {
                      bgImage: {
                        ...settings.bgImage,
                        enabled: true,
                        aspectRatio: '9:16',
                      },
                    }
                  : {}),
              });
            }}
            headerText={settings.headerText}
            onHeaderTextChange={(text) => onUpdateSettings({ headerText: text })}
            primaryVideo={videos[0]}
            bgImageSettings={settings.bgImage}
            disabled={isProcessing}
          />
        )}
      </div>

      {/* 5. Clip Splitting Preview breakdown */}
      {videos.length > 0 && (
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-800/30 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowPlanBreakdown(!showPlanBreakdown)}
            className="w-full flex items-center justify-between p-3 text-left hover:bg-neutral-100/60 dark:hover:bg-neutral-800/60 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                Estimated Output: {totalEstimatedClips} {totalEstimatedClips === 1 ? 'clip' : 'clips'} across {videos.length} {videos.length === 1 ? 'video' : 'videos'}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
              <span>{showPlanBreakdown ? 'Hide segments' : 'View segment plan'}</span>
              {showPlanBreakdown ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </button>

          {showPlanBreakdown && (
            <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 space-y-3 max-h-56 overflow-y-auto">
              {videos.map((vid) => {
                const plans = calculateClipPlan(
                  vid.duration,
                  settings.clipDuration,
                  settings.rangeMode === 'custom' ? settings.rangeStart : 0,
                  settings.rangeMode === 'custom' ? settings.rangeEnd : undefined,
                  settings.maxClipsLimit,
                  settings.customStartPartIndex
                );
                return (
                  <div key={vid.id} className="text-xs">
                    <div className="font-semibold text-neutral-800 dark:text-neutral-200 truncate mb-1">
                      {vid.name} ({vid.formattedDuration}) → {plans.length} clips{' '}
                      {plans.length > 0 && (
                        <span className="font-normal font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                          (Part {plans[0].index} – Part {plans[plans.length - 1].index})
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {plans.slice(0, 50).map((p) => (
                        <span
                          key={p.index}
                          className="px-2 py-0.5 rounded-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-[11px] font-mono text-neutral-600 dark:text-neutral-400"
                        >
                          Part {p.index}: {p.formattedRange} ({Math.round(p.duration)}s)
                        </span>
                      ))}
                      {plans.length > 50 && (
                        <span className="text-[11px] text-neutral-400 px-2 py-0.5">
                          +{plans.length - 50} more clips...
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 6. Primary Generate Clips Button */}
      <div>
        <button
          type="button"
          onClick={onGenerateClips}
          disabled={videos.length === 0 || isProcessing || totalEstimatedClips === 0}
          className={`w-full py-3.5 px-6 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md ${
            videos.length === 0 || isProcessing || totalEstimatedClips === 0
              ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 cursor-not-allowed shadow-none'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25 active:scale-[0.99]'
          }`}
        >
          <Play className="w-4 h-4 fill-current" />
          <span>
            {isProcessing
              ? 'Processing Videos in Browser...'
              : videos.length === 0
              ? 'Upload Videos to Begin'
              : hasZeroDurationVideo && totalEstimatedClips === 0
              ? 'Set Video Duration on Card Above to Begin'
              : `Generate ${totalEstimatedClips} ${totalEstimatedClips === 1 ? 'Clip' : 'Clips'}`}
          </span>
        </button>

        {hasZeroDurationVideo && totalEstimatedClips === 0 && (
          <p className="text-center text-xs text-amber-600 dark:text-amber-400 mt-2 flex items-center justify-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            Please click &quot;Set Duration&quot; on your video card above (e.g. 3 hours) so clips can be calculated.
          </p>
        )}

        {videos.length === 0 && (
          <p className="text-center text-xs text-neutral-500 dark:text-neutral-400 mt-2">
            Please add at least one video file above to generate clips.
          </p>
        )}
      </div>
    </div>
  );
};
