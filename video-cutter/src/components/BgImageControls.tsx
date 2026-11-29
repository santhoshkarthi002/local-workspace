import React, { useRef } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Check,
  Trash2,
  Sliders,
  Sparkles,
  Maximize2,
  RefreshCw,
} from 'lucide-react';
import { BgImageSettings, VideoFile } from '../types';
import { BG_IMAGE_PRESETS } from '../constants/presets';

interface BgImageControlsProps {
  settings: BgImageSettings;
  onChange: (updates: Partial<BgImageSettings>) => void;
  primaryVideo?: VideoFile;
  disabled?: boolean;
}

const PRESET_BORDER_COLORS = [
  { name: 'Diagram Green', color: '#22c55e' },
  { name: 'Neon Cyan', color: '#06b6d4' },
  { name: 'Vibrant Indigo', color: '#6366f1' },
  { name: 'Clean White', color: '#ffffff' },
  { name: 'Studio Dark', color: '#0f172a' },
  { name: 'Sunset Amber', color: '#f59e0b' },
  { name: 'Neon Pink', color: '#ec4899' },
];

export const BgImageControls: React.FC<BgImageControlsProps> = ({
  settings,
  onChange,
  primaryVideo,
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCustomImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      onChange({
        customFile: file,
        customUrl: url,
        selectedPresetId: 'custom',
        enabled: true,
      });
    }
  };

  const handleRemoveCustomImage = () => {
    if (settings.customUrl) {
      URL.revokeObjectURL(settings.customUrl);
    }
    onChange({
      customFile: undefined,
      customUrl: undefined,
      selectedPresetId: BG_IMAGE_PRESETS[0].id,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Find active background URL for the mockup
  let activeBgUrl = '';
  if (settings.selectedPresetId === 'custom' && settings.customUrl) {
    activeBgUrl = settings.customUrl;
  } else {
    const preset =
      BG_IMAGE_PRESETS.find((p) => p.id === settings.selectedPresetId) || BG_IMAGE_PRESETS[0];
    activeBgUrl = preset.url;
  }

  const previewVideoThumb =
    primaryVideo?.thumbnailUrl ||
    'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=640&q=80';

  const scalePercent = Math.round((settings.scale || 0.8) * 100);

  // Aspect ratio helper for the mockup
  const getMockupAspectRatioClass = () => {
    switch (settings.aspectRatio) {
      case '9:16':
        return 'w-[190px] h-[338px]'; // 9:16 vertical phone ratio
      case '1:1':
        return 'w-[250px] h-[250px]'; // 1:1 square
      case '16:9':
      default:
        return 'w-[320px] h-[180px]'; // 16:9 widescreen
    }
  };

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 shadow-xs space-y-5">
      {/* Hidden file input for custom background image */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.png,.jpg,.jpeg,.webp,.svg"
        onChange={handleCustomImageUpload}
        className="hidden"
        disabled={disabled}
      />

      {/* Top Toggle Switch */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/40">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                Background Image & Video Framing
              </h3>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                New Feature
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Upload any background image and frame your video content with customizable margin and borders.
            </p>
          </div>
        </div>

        {/* Toggle On/Off Switch */}
        <label className="relative inline-flex items-center cursor-pointer select-none">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
            disabled={disabled}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-hidden rounded-full peer dark:bg-neutral-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-neutral-700 peer-checked:bg-emerald-600" />
        </label>
      </div>

      {/* Expanded Controls when Background Image is enabled */}
      {settings.enabled && (
        <div className="pt-4 border-t border-neutral-200/80 dark:border-neutral-800/80 space-y-6 animate-fadeIn">
          {/* Main 2-Column Layout: Controls on left, Live Mockup on right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Image Selection & Framing Controls */}
            <div className="lg:col-span-7 space-y-5">
              {/* 1. Upload Custom Image / Current Custom Image Display */}
              <div>
                <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-2 flex items-center justify-between">
                  <span>1. Upload Custom Background Image:</span>
                  {settings.selectedPresetId === 'custom' && (
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      Custom Image Active
                    </span>
                  )}
                </label>

                {settings.customUrl ? (
                  <div className="p-3 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-10 rounded-lg overflow-hidden border border-emerald-200 dark:border-emerald-800 bg-neutral-900 shrink-0">
                        <img
                          src={settings.customUrl}
                          alt="Custom Background"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                          {settings.customFile?.name || 'Custom Background Image'}
                        </div>
                        <div className="text-[10px] text-neutral-500 dark:text-neutral-400">
                          {settings.customFile
                            ? `${(settings.customFile.size / (1024 * 1024)).toFixed(2)} MB • Uploaded`
                            : 'Active background image'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={disabled}
                        className="px-2.5 py-1 text-xs font-medium rounded-lg bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 transition-colors flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Change</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveCustomImage}
                        disabled={disabled}
                        className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 transition-colors"
                        title="Remove custom image and return to presets"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer border-2 border-dashed border-neutral-300 dark:border-neutral-700 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-xl p-4 text-center transition-all bg-neutral-50/60 dark:bg-neutral-800/20 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20"
                  >
                    <Upload className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mx-auto mb-1.5" />
                    <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                      Click to upload Background Image
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                      Supports PNG, JPG, WebP, or SVG (1920×1080 or any aspect ratio)
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Preset Backdrops Grid */}
              <div>
                <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-2 block">
                  Or Choose from Built-in Preset Backdrops:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {BG_IMAGE_PRESETS.map((preset) => {
                    const isSelected = settings.selectedPresetId === preset.id;
                    return (
                      <div
                        key={preset.id}
                        onClick={() => {
                          onChange({ selectedPresetId: preset.id });
                        }}
                        className={`cursor-pointer p-2 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 ring-2 ring-emerald-500/30 shadow-xs'
                            : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30 hover:border-neutral-300 dark:hover:border-neutral-700'
                        }`}
                      >
                        <div className="w-full h-11 rounded-lg overflow-hidden mb-1.5 border border-black/10 dark:border-white/10 relative">
                          <img
                            src={preset.url}
                            alt={preset.name}
                            className="w-full h-full object-cover"
                          />
                          {isSelected && (
                            <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-neutral-900 dark:text-white truncate">
                            {preset.name}
                          </div>
                          <div className="text-[9px] text-neutral-500 dark:text-neutral-400 truncate">
                            {preset.tag}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Canvas Aspect Ratio */}
              <div>
                <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1.5 flex items-center justify-between">
                  <span>Canvas Output Format (Outer Frame):</span>
                  <span className="text-[11px] font-mono text-neutral-500">
                    {settings.aspectRatio === '9:16'
                      ? '1080×1920 (Vertical Reels/Shorts)'
                      : settings.aspectRatio === '1:1'
                      ? '1080×1080 (Square)'
                      : settings.aspectRatio === '16:9'
                      ? '1920×1080 (Landscape Widescreen)'
                      : 'Match Source Video Dimensions'}
                  </span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[
                    { id: '16:9', label: '16:9 Widescreen', sub: 'Diagram standard' },
                    { id: '9:16', label: '9:16 Vertical', sub: 'Reels / Shorts / TikTok' },
                    { id: '1:1', label: '1:1 Square', sub: 'Social Feed' },
                    { id: 'original', label: 'Original', sub: 'Match video' },
                  ].map((aspect) => {
                    const isSelected = settings.aspectRatio === aspect.id;
                    return (
                      <button
                        key={aspect.id}
                        type="button"
                        onClick={() => onChange({ aspectRatio: aspect.id as any })}
                        disabled={disabled}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-500/50'
                            : 'border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-800/40 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{aspect.label}</div>
                        <div className="text-[9px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {aspect.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Video Frame Size (Inset / Margin) */}
              <div className="p-3.5 rounded-xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Video Frame Size Inside Background:
                  </label>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {scalePercent}% Size
                  </span>
                </div>

                {/* Range Slider */}
                <input
                  type="range"
                  min="50"
                  max="95"
                  step="5"
                  value={scalePercent}
                  onChange={(e) => onChange({ scale: parseInt(e.target.value, 10) / 100 })}
                  disabled={disabled}
                  className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />

                {/* Quick Size Preset Pills */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {[
                    { label: 'Compact (70%)', val: 0.7 },
                    { label: 'Diagram Fit (80%)', val: 0.8 },
                    { label: 'Medium (85%)', val: 0.85 },
                    { label: 'Fuller (90%)', val: 0.9 },
                  ].map((preset) => {
                    const isSelected = Math.abs((settings.scale || 0.8) - preset.val) < 0.02;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onChange({ scale: preset.val })}
                        disabled={disabled}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                          isSelected
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
                  Controls how much margin surrounds your video so the background image is clearly visible.
                </p>
              </div>

              {/* 5. Video Frame Border Controls (Matching Diagram Green Frame) */}
              <div className="p-3.5 rounded-xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Video Frame Border (Outline):
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.showFrame}
                      onChange={(e) => onChange({ showFrame: e.target.checked })}
                      disabled={disabled}
                      className="rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Show Frame Border</span>
                  </label>
                </div>

                {settings.showFrame && (
                  <div className="space-y-2.5 pt-1 border-t border-neutral-200/60 dark:border-neutral-700/60 animate-fadeIn">
                    {/* Border Width & Swatches */}
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                          Thickness:
                        </span>
                        <div className="flex items-center gap-1">
                          {[
                            { label: 'Thin (4px)', val: 4 },
                            { label: 'Medium (8px)', val: 8 },
                            { label: 'Thick (12px)', val: 12 },
                          ].map((bw) => (
                            <button
                              key={bw.val}
                              type="button"
                              onClick={() => onChange({ borderWidth: bw.val })}
                              disabled={disabled}
                              className={`px-2 py-0.5 text-[11px] rounded font-medium ${
                                settings.borderWidth === bw.val
                                  ? 'bg-emerald-600 text-white font-semibold'
                                  : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                              }`}
                            >
                              {bw.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Color Picker Input */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                          Color:
                        </span>
                        <input
                          type="color"
                          value={settings.borderColor || '#22c55e'}
                          onChange={(e) => onChange({ borderColor: e.target.value })}
                          disabled={disabled}
                          className="w-7 h-7 rounded border border-neutral-300 dark:border-neutral-700 cursor-pointer bg-transparent p-0.5"
                          title="Choose frame color"
                        />
                      </div>
                    </div>

                    {/* Quick Color Swatches */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-neutral-400 uppercase font-semibold">
                        Popular:
                      </span>
                      {PRESET_BORDER_COLORS.map((col) => {
                        const isSelected =
                          (settings.borderColor || '#22c55e').toLowerCase() ===
                          col.color.toLowerCase();
                        return (
                          <button
                            key={col.color}
                            type="button"
                            onClick={() => onChange({ borderColor: col.color })}
                            disabled={disabled}
                            title={col.name}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium transition-all ${
                              isSelected
                                ? 'bg-neutral-900 text-white dark:bg-white dark:text-black ring-1 ring-emerald-500'
                                : 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/20"
                              style={{ backgroundColor: col.color }}
                            />
                            <span>{col.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Live Interactive Mockup (Mirroring user's diagram) */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Live Frame Preview Mockup
              </div>

              {/* Canvas Mockup Box (Shows outer "bg image" and inner "video content" like diagram) */}
              <div className="relative p-2.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-300 dark:border-neutral-700 shadow-lg select-none">
                <div
                  className={`relative ${getMockupAspectRatioClass()} rounded-xl overflow-hidden shadow-inner flex items-center justify-center transition-all border-2 border-cyan-400`}
                  style={{
                    backgroundImage: `url(${activeBgUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  {/* Outer "bg image" label in top-left like user diagram */}
                  <div className="absolute top-2 left-2 z-20 px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 text-[10px] font-bold font-mono tracking-wide border border-cyan-500/40 shadow-xs">
                    bg image
                  </div>

                  {/* Inner "video content" framed box */}
                  <div
                    className="relative z-10 transition-all flex items-center justify-center overflow-hidden shadow-2xl"
                    style={{
                      width: `${scalePercent}%`,
                      height: `${scalePercent}%`,
                      borderWidth: settings.showFrame ? `${settings.borderWidth || 8}px` : '0px',
                      borderColor: settings.borderColor || '#22c55e',
                      borderStyle: 'solid',
                      borderRadius: `${settings.borderRadius || 0}px`,
                    }}
                  >
                    {/* Video thumbnail image */}
                    <img
                      src={previewVideoThumb}
                      alt="Video Content"
                      className="w-full h-full object-cover"
                    />

                    {/* Semi-transparent center badge: "video content" */}
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center pointer-events-none">
                      <div className="px-2.5 py-1 rounded bg-black/60 backdrop-blur-xs text-emerald-400 font-mono font-bold text-[10px] tracking-wide border border-emerald-500/50 shadow-md">
                        video content
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informational label below preview */}
              <div className="text-[11px] text-center text-neutral-500 dark:text-neutral-400 mt-2 max-w-xs">
                Matches your diagram: Outer canvas is the uploaded <strong>bg image</strong>, inner frame is your active <strong>video content</strong>.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
