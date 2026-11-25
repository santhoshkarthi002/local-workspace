import React from 'react';
import { X, ShieldCheck, Cpu, Zap, Share2, Info } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Info className="w-4 h-4" />
            </div>
            <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
              About Video Cutter & Settings
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs text-neutral-600 dark:text-neutral-400">
          {/* Privacy & Architecture */}
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/60 space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold text-sm">
              <ShieldCheck className="w-4 h-4" />
              100% Client-Side Video Processing
            </div>
            <p className="text-emerald-700 dark:text-emerald-400 leading-relaxed">
              Your videos never leave your device. All slicing, metadata extraction, thumbnail rendering, and ZIP packaging are performed locally in your browser using WebAssembly (FFmpeg.wasm) and JSZip.
            </p>
          </div>

          {/* Cutting Engine Modes */}
          <div className="space-y-3">
            <h4 className="font-semibold text-neutral-900 dark:text-white text-sm flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-500" />
              Processing Modes Explained
            </h4>
            <div className="space-y-2">
              <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/40">
                <span className="font-semibold text-neutral-900 dark:text-white block mb-0.5">
                  Stream Copy (Default / Lossless)
                </span>
                <span>
                  Splits video directly by preserving original video and audio bitstreams without re-encoding. It runs almost instantaneously (often &lt; 0.5s per clip) with zero quality loss and negligible memory overhead.
                </span>
              </div>
              <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/40">
                <span className="font-semibold text-neutral-900 dark:text-white block mb-0.5">
                  Exact Re-encode & 9:16 Vertical Fit
                </span>
                <span>
                  Re-encodes video frames using H.264 ultrafast. Recommended if you want exact keyframe accuracy or when generating 9:16 vertical video padded for Reels and Shorts.
                </span>
              </div>
            </div>
          </div>

          {/* Social Media Recommendations */}
          <div className="space-y-3">
            <h4 className="font-semibold text-neutral-900 dark:text-white text-sm flex items-center gap-2">
              <Share2 className="w-4 h-4 text-indigo-500" />
              Social Media Length Guidelines
            </h4>
            <ul className="list-disc list-inside space-y-1 pl-1">
              <li><strong>Instagram Reels:</strong> 15s to 60s optimal for looping retention.</li>
              <li><strong>YouTube Shorts:</strong> Hard ceiling of 60 seconds. Clips longer than 60s cannot be uploaded as Shorts.</li>
              <li><strong>TikTok:</strong> 15s to 30s clips historically achieve highest completion rates.</li>
              <li><strong>Facebook Reels:</strong> Up to 60s clips shared seamlessly with Instagram.</li>
            </ul>
          </div>

          {/* Performance Notice */}
          <div className="p-3.5 rounded-xl bg-neutral-100 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/60 text-neutral-600 dark:text-neutral-400 flex items-start gap-2.5">
            <Cpu className="w-4 h-4 shrink-0 mt-0.5 text-neutral-500" />
            <div className="leading-relaxed">
              <strong>Sequential processing:</strong> To ensure high browser responsiveness and prevent memory leaks, videos and clips are processed sequentially with automatic memory cleanup.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:opacity-90 transition-opacity"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
