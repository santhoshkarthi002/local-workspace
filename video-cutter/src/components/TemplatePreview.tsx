import React from 'react';
import { Smartphone, Heart, MessageCircle, Share2, Music, Check, Type, Sparkles } from 'lucide-react';
import { TemplateStyle, VideoFile, BgImageSettings } from '../types';
import { TEMPLATE_DEFINITIONS } from '../constants/presets';

interface TemplatePreviewProps {
  selectedTemplate: TemplateStyle;
  onSelectTemplate: (template: TemplateStyle) => void;
  headerText: string;
  onHeaderTextChange: (text: string) => void;
  primaryVideo?: VideoFile;
  bgImageSettings?: BgImageSettings;
  disabled?: boolean;
}

export const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  selectedTemplate,
  onSelectTemplate,
  headerText,
  onHeaderTextChange,
  primaryVideo,
  bgImageSettings,
  disabled = false,
}) => {
  // Use uploaded video thumbnail, or a high-quality cinematic default sample image
  const previewImage =
    primaryVideo?.thumbnailUrl ||
    'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=640&q=80';

  return (
    <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h4 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
            9:16 Vertical Template Styles & Live Mockup
          </h4>
        </div>
        <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-200/60 dark:border-indigo-800/60">
          Reels / Shorts / TikTok Ready
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Template Cards Selection */}
        <div className="lg:col-span-7 space-y-3">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block">
            Choose Layout Template:
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TEMPLATE_DEFINITIONS.map((tpl) => {
              const isSelected = selectedTemplate === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onSelectTemplate(tpl.id)}
                  disabled={disabled}
                  className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                    isSelected
                      ? 'border-indigo-500 bg-white dark:bg-neutral-800 ring-2 ring-indigo-500/30 shadow-xs'
                      : 'border-neutral-200 dark:border-neutral-700/80 bg-white/70 dark:bg-neutral-900/60 hover:border-neutral-300 dark:hover:border-neutral-600'
                  } disabled:opacity-50`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-xs font-bold text-neutral-900 dark:text-white">
                        {tpl.name}
                      </span>
                      {isSelected ? (
                        <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      ) : (
                        <span className="text-[10px] text-neutral-500 font-medium px-1.5 py-0.2 rounded bg-neutral-100 dark:bg-neutral-800">
                          {tpl.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-snug">
                      {tpl.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* If Header Banner template selected, allow editing headline */}
          {selectedTemplate === 'header' && (
            <div className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700/80 space-y-2 animate-fadeIn">
              <label className="text-xs font-medium text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-indigo-500" />
                Headline Banner Text:
              </label>
              <input
                type="text"
                value={headerText}
                onChange={(e) => onHeaderTextChange(e.target.value)}
                maxLength={45}
                disabled={disabled}
                placeholder="e.g. WAIT TILL THE END 😱"
                className="w-full px-3 py-1.5 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
              <p className="text-[10px] text-neutral-400">
                Overlayed prominently on top of the vertical frame to hook viewer retention.
              </p>
            </div>
          )}

          {/* If Custom BG Image template selected, show note */}
          {selectedTemplate === 'image' && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1.5 animate-fadeIn">
              <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Custom Background Image Active
              </div>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                You can upload your own custom background image, choose frame thickness, and customize border colors in the <strong>Background Image & Video Framing</strong> section below!
              </p>
            </div>
          )}

          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 bg-indigo-50/50 dark:bg-indigo-950/30 p-2.5 rounded-xl border border-indigo-100 dark:border-indigo-900/40">
            <span className="font-semibold text-indigo-700 dark:text-indigo-300">Creator Tip:</span>{' '}
            {selectedTemplate === 'blur' && 'Blurred background gives 16:9 widescreen videos a natural high-production look without black bars.'}
            {selectedTemplate === 'pad' && 'Letterbox preserves all original framing and text overlays intact.'}
            {selectedTemplate === 'crop' && 'Full screen center crop fills modern edge-to-edge smartphone displays completely.'}
            {selectedTemplate === 'header' && 'Top header banners dramatically increase initial 3-second watch-through rates.'}
            {selectedTemplate === 'image' && 'Custom background image frames your video with professional borders, ideal for branding and social media.'}
          </div>
        </div>

        {/* Right: Live Interactive Smartphone Mockup */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            Live Feed Preview Mockup
          </div>

          {/* Smartphone Frame (9:16 Aspect Ratio) */}
          <div className="relative w-[190px] h-[338px] rounded-[32px] bg-black p-2.5 shadow-xl border-4 border-neutral-800 ring-1 ring-neutral-700/50 overflow-hidden select-none">
            {/* Speaker & Notch */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-16 h-3 bg-neutral-900 rounded-full z-30 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-neutral-950 mr-1" />
              <div className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
            </div>

            {/* Inner Screen */}
            <div className="relative w-full h-full rounded-[22px] overflow-hidden bg-neutral-950 flex items-center justify-center">
              {/* TEMPLATE: BLUR */}
              {selectedTemplate === 'blur' && (
                <>
                  {/* Blurred Backdrop */}
                  <div
                    className="absolute inset-0 bg-cover bg-center filter blur-md scale-125 opacity-70"
                    style={{ backgroundImage: `url(${previewImage})` }}
                  />
                  <div className="absolute inset-0 bg-black/30" />
                  {/* Foreground Centered Sharp Video */}
                  <div className="relative z-10 w-full aspect-video shadow-2xl overflow-hidden border-y border-white/10">
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </>
              )}

              {/* TEMPLATE: PAD (BLACK LETTERBOX) */}
              {selectedTemplate === 'pad' && (
                <div className="relative z-10 w-full aspect-video shadow-md overflow-hidden">
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* TEMPLATE: CROP (EDGE TO EDGE) */}
              {selectedTemplate === 'crop' && (
                <div className="absolute inset-0 w-full h-full">
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* TEMPLATE: HEADER BANNER */}
              {selectedTemplate === 'header' && (
                <div className="w-full h-full flex flex-col justify-between py-6 relative z-10">
                  {/* Top Header Banner */}
                  <div className="px-2 py-1.5 mx-2 rounded-lg bg-yellow-400 text-black font-extrabold text-[10px] text-center uppercase tracking-tight shadow-md">
                    {headerText || 'WAIT TILL THE END 🔥'}
                  </div>

                  {/* Centered Video */}
                  <div className="w-full aspect-video overflow-hidden shadow-md">
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Bottom Subtitle Placeholder */}
                  <div className="text-center text-[9px] font-mono text-white/70 px-2">
                    [Smart Social Clip]
                  </div>
                </div>
              )}

              {/* TEMPLATE: CUSTOM BG IMAGE */}
              {selectedTemplate === 'image' && (
                <div
                  className="absolute inset-0 w-full h-full flex items-center justify-center bg-cover bg-center"
                  style={{
                    backgroundImage: `url(${
                      bgImageSettings?.customUrl ||
                      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%25" stop-color="%23022c22"/><stop offset="50%25" stop-color="%23064e3b"/><stop offset="100%25" stop-color="%230f172a"/></linearGradient></defs><rect width="1080" height="1920" fill="url(%23g)"/></svg>'
                    })`,
                  }}
                >
                  <div
                    className="relative z-10 w-[85%] aspect-video shadow-2xl overflow-hidden"
                    style={{
                      borderWidth: bgImageSettings?.showFrame !== false ? `${bgImageSettings?.borderWidth ?? 6}px` : '0px',
                      borderColor: bgImageSettings?.borderColor || '#22c55e',
                      borderStyle: 'solid',
                    }}
                  >
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              {/* Mock Social Media Overlay UI (TikTok/Reels Style) */}
              <div className="absolute right-2 bottom-6 z-20 flex flex-col items-center gap-2.5 text-white drop-shadow-md">
                <div className="flex flex-col items-center">
                  <Heart className="w-4 h-4 fill-white" />
                  <span className="text-[8px] font-semibold mt-0.5">24.5k</span>
                </div>
                <div className="flex flex-col items-center">
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-[8px] font-semibold mt-0.5">812</span>
                </div>
                <div className="flex flex-col items-center">
                  <Share2 className="w-4 h-4" />
                  <span className="text-[8px] font-semibold mt-0.5">Share</span>
                </div>
                <div className="w-5 h-5 rounded-full bg-neutral-900 border border-white/60 flex items-center justify-center animate-spin">
                  <Music className="w-2.5 h-2.5 text-white" />
                </div>
              </div>

              {/* Mock Feed User Info */}
              <div className="absolute left-3 bottom-4 z-20 text-white max-w-[110px] drop-shadow-md">
                <p className="text-[10px] font-bold truncate">@videocutter</p>
                <p className="text-[8px] text-neutral-300 truncate">Clip #01 • Original Sound</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
