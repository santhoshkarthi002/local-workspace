import React, { useRef, useState } from 'react';
import {
  Music,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Repeat,
  Check,
} from 'lucide-react';
import { BgmSettings } from '../types';
import { BGM_TRACKS } from '../constants/presets';

interface BgmControlsProps {
  settings: BgmSettings;
  onChange: (updates: Partial<BgmSettings>) => void;
  disabled?: boolean;
}

export const BgmControls: React.FC<BgmControlsProps> = ({
  settings,
  onChange,
  disabled = false,
}) => {
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Play/pause preview of a track
  const togglePlayTrack = (trackId: string, trackUrl: string) => {
    if (playingTrackId === trackId) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlayingTrackId(null);
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.onended = () => setPlayingTrackId(null);
    }

    audioRef.current.pause();
    audioRef.current.src = trackUrl;
    audioRef.current.volume = settings.bgmVolume;
    audioRef.current
      .play()
      .then(() => {
        setPlayingTrackId(trackId);
      })
      .catch((err) => {
        console.warn('Audio playback error:', err);
        setPlayingTrackId(null);
      });
  };

  const handleCustomAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      onChange({
        customFile: file,
        customUrl: url,
        selectedTrackId: 'custom',
      });
      // Test play newly uploaded file
      togglePlayTrack('custom', url);
    }
  };

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 shadow-xs space-y-4">
      {/* Hidden file input for custom BGM */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.aac,.m4a,.ogg"
        onChange={handleCustomAudioUpload}
        className="hidden"
        disabled={disabled}
      />

      {/* Top Toggle Switch */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/40">
            <Music className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                Background Music (BGM)
              </h3>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                Optional
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Add royalty-free background music or upload your own audio track to blend into the clips.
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
          <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-hidden rounded-full peer dark:bg-neutral-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-neutral-700 peer-checked:bg-indigo-600" />
        </label>
      </div>

      {/* Expanded Controls when BGM is enabled */}
      {settings.enabled && (
        <div className="pt-3 border-t border-neutral-200/80 dark:border-neutral-800/80 space-y-4 animate-fadeIn">
          {/* Tracks Selection Grid */}
          <div>
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-2 block">
              Select Background Music Track:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {BGM_TRACKS.map((track) => {
                const isSelected = settings.selectedTrackId === track.id;
                const isPlaying = playingTrackId === track.id;

                return (
                  <div
                    key={track.id}
                    onClick={() => onChange({ selectedTrackId: track.id })}
                    className={`cursor-pointer p-3 rounded-xl border transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40 ring-1 ring-indigo-500/50'
                        : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30 hover:border-neutral-300 dark:hover:border-neutral-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                          {track.name}
                        </span>
                        {isSelected && (
                          <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        )}
                      </div>
                      <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate">
                        {track.tag}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-neutral-200/60 dark:border-neutral-800/60">
                      <span className="text-[10px] font-mono text-neutral-400">
                        {track.durationFormatted}
                      </span>

                      {/* Preview Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePlayTrack(track.id, track.url);
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                          isPlaying
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700'
                        }`}
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-3 h-3" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 fill-current" />
                            <span>Preview</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Custom Audio Upload Card */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`cursor-pointer p-3 rounded-xl border border-dashed transition-all flex flex-col justify-between ${
                  settings.selectedTrackId === 'custom'
                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40 ring-1 ring-indigo-500/50'
                    : 'border-neutral-300 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/20 hover:border-neutral-400'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                      {settings.customFile ? settings.customFile.name : 'Upload Your Audio'}
                    </span>
                    {settings.selectedTrackId === 'custom' && (
                      <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
                    MP3, WAV, AAC, M4A
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-neutral-200/60 dark:border-neutral-800/60">
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                    {settings.customFile ? 'Change file' : 'Browse file'}
                  </span>
                  {settings.customUrl && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePlayTrack('custom', settings.customUrl!);
                      }}
                      className="p-1 rounded bg-indigo-600 text-white"
                      title="Preview custom audio"
                    >
                      {playingTrackId === 'custom' ? (
                        <Pause className="w-3 h-3" />
                      ) : (
                        <Play className="w-3 h-3 fill-current" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Audio Mixing & Volume Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-neutral-50/70 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800">
            {/* BGM Volume */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 text-indigo-500" />
                  BGM Volume Level
                </span>
                <span className="font-mono text-neutral-500">
                  {Math.round(settings.bgmVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.bgmVolume}
                onChange={(e) => {
                  const vol = parseFloat(e.target.value);
                  onChange({ bgmVolume: vol });
                  if (audioRef.current) audioRef.current.volume = vol;
                }}
                disabled={disabled}
                className="w-full h-1.5 rounded-lg bg-neutral-200 dark:bg-neutral-700 appearance-none accent-indigo-500 cursor-pointer"
              />
              <p className="text-[10px] text-neutral-400 mt-1">
                Subtle ~20-30% keeps original speech clearly audible.
              </p>
            </div>

            {/* Video Original Audio Volume */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
                  {settings.originalAudioVolume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5 text-rose-500" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
                  )}
                  Original Video Audio
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-neutral-500">
                    {Math.round(settings.originalAudioVolume * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        originalAudioVolume: settings.originalAudioVolume === 0 ? 1 : 0,
                      })
                    }
                    className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    {settings.originalAudioVolume === 0 ? 'Restore' : 'Mute Video'}
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.originalAudioVolume}
                onChange={(e) =>
                  onChange({ originalAudioVolume: parseFloat(e.target.value) })
                }
                disabled={disabled}
                className="w-full h-1.5 rounded-lg bg-neutral-200 dark:bg-neutral-700 appearance-none accent-indigo-500 cursor-pointer"
              />
              <p className="text-[10px] text-neutral-400 mt-1">
                Set to 0% to completely mute original video sound.
              </p>
            </div>
          </div>

          {/* Loop Option */}
          <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
            <input
              type="checkbox"
              id="bgm-loop"
              checked={settings.loop}
              onChange={(e) => onChange({ loop: e.target.checked })}
              className="rounded border-neutral-300 dark:border-neutral-700 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="bgm-loop" className="flex items-center gap-1 cursor-pointer">
              <Repeat className="w-3 h-3 text-neutral-400" />
              <span>Seamlessly loop music if clip duration exceeds track length</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
