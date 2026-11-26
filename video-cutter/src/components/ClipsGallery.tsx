import React from 'react';
import {
  Download,
  CheckSquare,
  Square,
  Play,
  Trash2,
  FolderArchive,
  Film,
  Loader2,
} from 'lucide-react';
import { ClipItem, ZipExportProgress } from '../types';
import { formatBytes } from '../utils/formatters';

interface ClipsGalleryProps {
  clips: ClipItem[];
  onToggleSelectClip: (id: string) => void;
  onSelectAll: (select: boolean) => void;
  onPreviewClip: (clip: ClipItem) => void;
  onDownloadSingleClip: (clip: ClipItem) => void;
  onRemoveClip: (id: string) => void;
  onClearAllClips: () => void;
  onDownloadZip: () => void;
  zipProgress: ZipExportProgress;
  disabled?: boolean;
}

export const ClipsGallery: React.FC<ClipsGalleryProps> = ({
  clips,
  onToggleSelectClip,
  onSelectAll,
  onPreviewClip,
  onDownloadSingleClip,
  onRemoveClip,
  onClearAllClips,
  onDownloadZip,
  zipProgress,
  disabled = false,
}) => {
  if (clips.length === 0) return null;

  const selectedClips = clips.filter((c) => c.selected);
  const allSelected = clips.length > 0 && selectedClips.length === clips.length;
  const totalSelectedSize = selectedClips.reduce((acc, c) => acc + c.size, 0);

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 shadow-xs space-y-5 animate-fadeIn">
      {/* Gallery Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              <Film className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Generated Clips Gallery
            </h2>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
              {clips.length} {clips.length === 1 ? 'clip' : 'clips'}
            </span>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Preview, select, and download individual clips or export all as an organized ZIP archive.
          </p>
        </div>

        {/* Batch selection & Clear */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onSelectAll(!allSelected)}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 transition-colors"
          >
            {allSelected ? (
              <>
                <Square className="w-3.5 h-3.5" />
                Deselect All
              </>
            ) : (
              <>
                <CheckSquare className="w-3.5 h-3.5" />
                Select All
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClearAllClips}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200/50 dark:border-rose-900/40 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Clips
          </button>
        </div>
      </div>

      {/* Primary ZIP Download Action Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-gradient-to-r from-indigo-50/70 via-indigo-50/30 to-purple-50/50 dark:from-indigo-950/40 dark:via-neutral-900 dark:to-purple-950/30 border border-indigo-100 dark:border-indigo-900/50">
        <div>
          <div className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
            <FolderArchive className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>
              {selectedClips.length} of {clips.length} clips selected
            </span>
            {totalSelectedSize > 0 && (
              <span className="text-xs font-normal text-neutral-500 dark:text-neutral-400 font-mono">
                (~{formatBytes(totalSelectedSize)})
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Bundles selected clips into structured subfolders grouped by source video.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={selectedClips.length === 0 || zipProgress.isZipping || disabled}
          className={`shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-sm ${
            selectedClips.length === 0 || zipProgress.isZipping
              ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 active:scale-95'
          }`}
        >
          {zipProgress.isZipping ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Zipping ({zipProgress.percent}%)...</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Download Selected Clips (ZIP)</span>
            </>
          )}
        </button>
      </div>

      {/* Grid of Generated Clips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {clips.map((clip) => {
          return (
            <div
              key={clip.id}
              className={`group relative rounded-xl border transition-all overflow-hidden bg-white dark:bg-neutral-900 flex flex-col ${
                clip.selected
                  ? 'border-indigo-500/80 ring-1 ring-indigo-500/50 shadow-xs'
                  : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
              }`}
            >
              {/* Thumbnail Container & Play Overlay */}
              <div
                className="relative aspect-video w-full bg-neutral-950 overflow-hidden cursor-pointer"
                onClick={() => onPreviewClip(clip)}
              >
                {clip.thumbnailUrl ? (
                  <img
                    src={clip.thumbnailUrl}
                    alt={clip.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-600">
                    <Film className="w-8 h-8" />
                  </div>
                )}

                {/* Duration Badge */}
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 text-[11px] font-mono font-medium rounded-md bg-black/85 text-white backdrop-blur-xs">
                  {clip.formattedDuration}
                </span>

                {/* Range Badge */}
                <span className="absolute bottom-2 left-2 px-1.5 py-0.5 text-[10px] font-mono font-medium rounded-md bg-black/85 text-neutral-300 backdrop-blur-xs">
                  {clip.formattedRange}
                </span>

                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-white/90 dark:bg-neutral-900/90 text-neutral-900 dark:text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>

                {/* Top Selection Checkbox */}
                <div
                  className="absolute top-2 left-2 z-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSelectClip(clip.id);
                  }}
                >
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-colors backdrop-blur-xs ${
                      clip.selected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-black/60 text-white hover:bg-black/80'
                    }`}
                  >
                    {clip.selected ? (
                      <CheckSquare className="w-4 h-4" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </div>
                </div>
              </div>

              {/* Clip Metadata & Actions */}
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4
                      className="text-xs font-semibold text-neutral-900 dark:text-white truncate"
                      title={clip.name}
                    >
                      {clip.name}
                    </h4>
                  </div>
                  <p
                    className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5"
                    title={clip.originalVideoName}
                  >
                    Source: {clip.originalVideoName}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap text-[11px] font-mono text-neutral-400 dark:text-neutral-500">
                    <span>{formatBytes(clip.size)}</span>
                    {clip.audioTrackLabel && (
                      <>
                        <span>•</span>
                        <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-sans font-medium bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded border border-indigo-200/60 dark:border-indigo-800/60">
                          {clip.audioTrackLabel}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
                  <button
                    type="button"
                    onClick={() => onPreviewClip(clip)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Preview
                  </button>

                  <button
                    type="button"
                    onClick={() => onDownloadSingleClip(clip)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveClip(clip.id)}
                    className="p-1.5 text-neutral-400 hover:text-rose-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
                    title="Remove clip"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
