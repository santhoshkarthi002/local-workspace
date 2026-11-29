import React from 'react';
import { Loader2, XCircle, AlertTriangle } from 'lucide-react';
import { ProcessingState } from '../types';

interface ProcessingBarProps {
  state: ProcessingState;
  onCancel: () => void;
}

export const ProcessingBar: React.FC<ProcessingBarProps> = ({ state, onCancel }) => {
  if (!state.isProcessing && !state.error) return null;

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 shadow-sm space-y-4 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {state.isProcessing ? (
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/40">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : (
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-100 dark:border-rose-900/40">
              <AlertTriangle className="w-5 h-5" />
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
              {state.isProcessing ? 'Processing Videos Locally...' : 'Processing Error'}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {state.statusMessage}
            </p>
          </div>
        </div>

        {state.isProcessing && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 transition-colors"
          >
            <XCircle className="w-3.5 h-3.5" />
            Cancel
          </button>
        )}
      </div>

      {/* Progress Bars */}
      {state.isProcessing && (
        <div className="space-y-3">
          {/* Main overall progress bar */}
          <div>
            <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 mb-1">
              <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                Overall Batch Progress ({state.currentClipIndex || 1} of {state.totalClipsForCurrentVideo || 1} clips)
              </span>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                {Math.round(state.overallProgress)}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-200 rounded-full"
                style={{ width: `${Math.max(2, state.overallProgress)}%` }}
              />
            </div>
          </div>

          {/* Current Clip Progress Bar */}
          {state.clipProgress !== undefined && state.clipProgress > 0 && (
            <div className="pt-0.5">
              <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                <span>Current Clip Encoding:</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {Math.round(state.clipProgress)}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden relative">
                <div
                  className="h-full bg-emerald-500 transition-all duration-150 rounded-full"
                  style={{ width: `${Math.max(2, state.clipProgress)}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 pt-0.5">
            <span className="font-medium text-neutral-700 dark:text-neutral-300 truncate max-w-sm">
              Video {state.currentVideoIndex} of {state.totalVideos}: {state.currentVideoName}
            </span>
            <span className="text-[11px] text-neutral-400">
              100% private in browser • Zero uploads
            </span>
          </div>
        </div>
      )}

      {/* Error message */}
      {state.error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block mb-0.5">Processing Alert:</span>
            {state.error}
          </div>
        </div>
      )}
    </div>
  );
};
