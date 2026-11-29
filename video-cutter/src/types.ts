export type ThemeMode = 'light' | 'dark' | 'system';

export type TemplateStyle = 'blur' | 'pad' | 'crop' | 'header' | 'image';

export interface BgmTrack {
  id: string;
  name: string;
  tag: string;
  url: string;
  durationFormatted: string;
}

export interface BgmSettings {
  enabled: boolean;
  selectedTrackId: string;
  customFile?: File;
  customUrl?: string;
  bgmVolume: number;           // 0.0 to 1.0 (e.g. 0.25)
  originalAudioVolume: number; // 0.0 to 1.0 (e.g. 1.0, 0 = mute)
  loop: boolean;
}

export interface BgImagePreset {
  id: string;
  name: string;
  tag: string;
  url: string;
}

export interface BgImageSettings {
  enabled: boolean;
  selectedPresetId: string; // 'custom' | preset id
  customFile?: File;
  customUrl?: string;
  scale: number; // 0.5 to 0.95 (e.g. 0.8 for 80% video frame size)
  aspectRatio: 'original' | '9:16' | '16:9' | '1:1';
  borderWidth: number; // in pixels, e.g. 0, 4, 8 (default 8)
  borderColor: string; // hex, e.g. '#22c55e' (green from diagram)
  borderRadius: number; // 0 to 24px
  showFrame: boolean;
}

export interface AudioTrackInfo {
  index: number;         // 0, 1, 2... relative audio index (-map 0:a:X)
  streamIndex?: number;  // 1, 2... full container stream index (#0:X)
  language?: string;     // e.g. "jpn", "eng", "hin"
  label: string;         // e.g. "Japanese (jpn)", "English Dub"
  title?: string;        // stream title metadata
  codec?: string;        // "aac", "ac3", "eac3", "opus"
}

export interface VideoFile {
  id: string;
  file: File;
  name: string;
  size: number;
  duration: number;
  formattedDuration: string;
  width: number;
  height: number;
  format: string;
  codec?: string;
  thumbnailUrl: string;
  objectUrl: string;
  audioTracks?: AudioTrackInfo[];
  selectedAudioTrackIndex?: number;
}

export interface ClipItem {
  id: string;
  videoId: string;
  originalVideoName: string;
  clipIndex: number;
  totalClips: number;
  name: string;
  startTime: number;
  endTime: number;
  duration: number;
  formattedRange: string;
  formattedDuration: string;
  blob: Blob;
  objectUrl: string;
  size: number;
  thumbnailUrl: string;
  selected: boolean;
  audioTrackLabel?: string;
}

export interface SocialPreset {
  id: 'instagram' | 'youtube' | 'tiktok' | 'facebook' | 'custom';
  name: string;
  badge: string;
  recommendedDuration: number;
  maxRecommendedDuration: number;
  aspectRatioNote: string;
  description: string;
}

export interface ProcessingState {
  isProcessing: boolean;
  currentVideoIndex: number;
  totalVideos: number;
  currentVideoName: string;
  currentClipIndex: number;
  totalClipsForCurrentVideo: number;
  overallProgress: number; // 0 - 100
  clipProgress: number;    // 0 - 100
  statusMessage: string;
  error: string | null;
  cancelled: boolean;
}

export interface ProcessingSettings {
  clipDuration: number;
  socialPresetId: string;
  cropAspect: 'original' | '9:16';
  templateStyle: TemplateStyle;
  headerText: string;
  mode: 'fast' | 'exact'; // 'fast' = -c copy (blazing fast), 'exact' = re-encode (frame accurate)
  quality?: '720p' | '1080p' | '540p'; // '720p' (fast social standard), '1080p' (FHD), '540p' (ultra fast)
  bgm: BgmSettings;
  bgImage: BgImageSettings;
  rangeMode: 'all' | 'custom';
  rangeStart: number;
  rangeEnd?: number;
  maxClipsLimit?: number;
  customStartPartIndex?: number;
  selectedAudioTrackIndex?: number;
}

export interface ZipExportProgress {
  isZipping: boolean;
  currentFile: string;
  percent: number;
}
