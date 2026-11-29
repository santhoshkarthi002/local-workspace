import { SocialPreset, BgmTrack, TemplateStyle, BgImagePreset } from '../types';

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
  {
    id: 'image',
    name: 'Custom BG Image',
    badge: 'Framed Video',
    description: 'Frame video over an uploaded or preset background image with stylish border.',
    previewClass: 'image',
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

export const BG_IMAGE_PRESETS: BgImagePreset[] = [
  {
    id: 'emerald',
    name: 'Emerald Frame',
    tag: 'Vibrant Green • Sleek',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23022c22"/><stop offset="50%" stop-color="%23064e3b"/><stop offset="100%" stop-color="%230f172a"/></linearGradient><radialGradient id="r" cx="20%" cy="30%" r="60%"><stop offset="0%" stop-color="%2310b981" stop-opacity="0.3"/><stop offset="100%" stop-color="%23064e3b" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(%23g)"/><rect width="1920" height="1080" fill="url(%23r)"/><rect x="20" y="20" width="1880" height="1040" rx="16" fill="none" stroke="%2334d399" stroke-width="4" stroke-opacity="0.25"/></svg>',
  },
  {
    id: 'cyber',
    name: 'Cyberpunk Neon',
    tag: 'Deep Indigo • Cyan Glow',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%230f172a"/><stop offset="50%" stop-color="%231e1b4b"/><stop offset="100%" stop-color="%230369a1"/></linearGradient><radialGradient id="r" cx="80%" cy="20%" r="60%"><stop offset="0%" stop-color="%2306b6d4" stop-opacity="0.35"/><stop offset="100%" stop-color="%2306b6d4" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(%23g)"/><rect width="1920" height="1080" fill="url(%23r)"/></svg>',
  },
  {
    id: 'studio',
    name: 'Dark Studio',
    tag: 'Charcoal • Minimalist',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%2309090b"/><stop offset="50%" stop-color="%2318181b"/><stop offset="100%" stop-color="%2327272a"/></linearGradient><radialGradient id="r" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="%2352525b" stop-opacity="0.25"/><stop offset="100%" stop-color="%2309090b" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(%23g)"/><rect width="1920" height="1080" fill="url(%23r)"/></svg>',
  },
  {
    id: 'sunset',
    name: 'Sunset Radiance',
    tag: 'Warm Amber • Magenta',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%234c0519"/><stop offset="50%" stop-color="%23831843"/><stop offset="100%" stop-color="%23ea580c"/></linearGradient><radialGradient id="r" cx="70%" cy="80%" r="65%"><stop offset="0%" stop-color="%23fbbf24" stop-opacity="0.3"/><stop offset="100%" stop-color="%23fbbf24" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(%23g)"/><rect width="1920" height="1080" fill="url(%23r)"/></svg>',
  },
  {
    id: 'aurora',
    name: 'Aurora Glow',
    tag: 'Purple Velvet • Teal',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%231e1b4b"/><stop offset="50%" stop-color="%233b0764"/><stop offset="100%" stop-color="%23065f46"/></linearGradient><radialGradient id="r" cx="30%" cy="40%" r="60%"><stop offset="0%" stop-color="%23a855f7" stop-opacity="0.3"/><stop offset="100%" stop-color="%23a855f7" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(%23g)"/><rect width="1920" height="1080" fill="url(%23r)"/></svg>',
  },
];
