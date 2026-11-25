import { SocialPreset, BgmTrack, TemplateStyle } from '../types';

export const DURATION_PRESETS = [
  { label: '15 sec', value: 15 },
  { label: '30 sec', value: 30 },
  { label: '45 sec', value: 45 },
  { label: '60 sec', value: 60 },
  { label: '90 sec', value: 90 },
] as const;

export const SOCIAL_PRESETS: SocialPreset[] = [
  {
    id: 'instagram',
    name: 'Instagram Reels',
    badge: 'IG Reels',
    recommendedDuration: 30,
    maxRecommendedDuration: 90,
    aspectRatioNote: 'Best for 9:16 vertical feeds',
    description: 'Optimized for high engagement in Reels feed and Explore page.',
  },
  {
    id: 'youtube',
    name: 'YouTube Shorts',
    badge: 'Shorts',
    recommendedDuration: 60,
    maxRecommendedDuration: 60,
    aspectRatioNote: 'Max 60 seconds allowed',
    description: 'Strict under-60-second clips for the Shorts shelf.',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    badge: 'TikTok',
    recommendedDuration: 30,
    maxRecommendedDuration: 60,
    aspectRatioNote: 'Optimal retention at 15–30s',
    description: 'Snappy clips designed to boost completion rate and looping.',
  },
  {
    id: 'facebook',
    name: 'Facebook Reels',
    badge: 'FB Reels',
    recommendedDuration: 30,
    maxRecommendedDuration: 60,
    aspectRatioNote: 'Cross-sharing compatible',
    description: 'Balanced clip pacing for Facebook and Instagram synchrony.',
  },
  {
    id: 'custom',
    name: 'Custom Preset',
    badge: 'Custom',
    recommendedDuration: 30,
    maxRecommendedDuration: 3600,
    aspectRatioNote: 'Freeform settings',
    description: 'Custom duration and original aspect ratio without restrictions.',
  },
];

export interface TemplateDefinition {
  id: TemplateStyle;
  name: string;
  badge: string;
  description: string;
  previewClass: string;
}

export const TEMPLATE_DEFINITIONS: TemplateDefinition[] = [
  {
    id: 'blur',
    name: 'Blurred Background',
    badge: 'Most Popular',
    description: 'Sharp video centered with an enlarged, blurred background filling 9:16.',
    previewClass: 'blur',
  },
  {
    id: 'pad',
    name: 'Clean Letterbox',
    badge: 'Classic',
    description: '100% full view with sleek matte black top and bottom padding.',
    previewClass: 'pad',
  },
  {
    id: 'crop',
    name: 'Center Full Crop',
    badge: 'Edge-to-Edge',
    description: 'Zooms in to fill the entire vertical screen without any borders.',
    previewClass: 'crop',
  },
  {
    id: 'header',
    name: 'Headline Banner',
    badge: 'Viral Hook',
    description: 'Centered video with bold top headline banner to hook viewers.',
    previewClass: 'header',
  },
];

export const BGM_TRACKS: BgmTrack[] = [
  {
    id: 'lofi',
    name: 'Lo-Fi Chill Beat',
    tag: 'Warm Chords • Mellow',
    url: '/audio/lofi-chill.wav',
    durationFormatted: '0:15 loop',
  },
  {
    id: 'upbeat',
    name: 'Upbeat Funky Groove',
    tag: 'Energetic • High Tempo',
    url: '/audio/upbeat-groove.wav',
    durationFormatted: '0:12 loop',
  },
  {
    id: 'cinematic',
    name: 'Cinematic Ambient',
    tag: 'Inspirational • Dramatic',
    url: '/audio/cinematic-ambient.wav',
    durationFormatted: '0:15 loop',
  },
];
