export type ThemeMode = 'light' | 'dark' | 'system';

export type TemplateStyle = 'blur' | 'pad' | 'crop' | 'header';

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
  bgm: BgmSettings;
  rangeMode: 'all' | 'custom';
  rangeStart: number;
  rangeEnd?: number;
  maxClipsLimit?: number;
  customStartPartIndex?: number;
}

export interface ZipExportProgress {
  isZipping: boolean;
  currentFile: string;
  percent: number;
}
