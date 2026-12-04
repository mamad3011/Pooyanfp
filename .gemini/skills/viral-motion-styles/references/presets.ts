/**
 * Viral Motion Styles — 6-Archetype Theme & Timing Presets for Remotion
 * Derived from audited Pinterest motion graphics benchmarks.
 */

export type StylePresetId =
  | 'HUD-120'
  | 'SWISS-CRIMSON'
  | 'AGENCY-VIOLET'
  | 'SAAS-BENTO'
  | 'GLASS-STUDIO'
  | 'MUSEUM-25D';

export interface MotionPreset {
  id: StylePresetId;
  label: string;
  colors: {
    bgPrimary: string;
    bgSecondary: string;
    surface: string;
    textPrimary: string;
    textMuted: string;
    accent: string;
    accentSecondary?: string;
    gridLine?: string;
  };
  typography: {
    displayFont: string;
    counterpointFont: string;
    monoFont?: string;
    displayTracking: string;
  };
  timing: {
    bpm?: number;
    chapterSeconds: number;
    entranceFrames: number;
    exitFrames: number;
    staggerFrames: number;
    easing: [number, number, number, number];
    spring: { damping: number; stiffness: number; mass: number };
  };
  texture: {
    vignetteStrength: number;
    dropShadow: string;
    borderRule?: string;
  };
}

export const VIRAL_MOTION_PRESETS: Record<StylePresetId, MotionPreset> = {
  'HUD-120': {
    id: 'HUD-120',
    label: 'Brutalist Code-HUD Showreel (120 BPM)',
    colors: {
      bgPrimary: '#111111',
      bgSecondary: '#2A120B',
      surface: '#ECEAE4',
      textPrimary: '#ECEAE4',
      textMuted: '#7A7A7A',
      accent: '#F2481D',
      accentSecondary: '#0D0D0D',
      gridLine: '#4A4A4A',
    },
    typography: {
      displayFont: '"Syne", "Space Grotesk", "Vazirmatn", sans-serif',
      counterpointFont: '"Instrument Serif", "Playfair Display", serif',
      monoFont: '"JetBrains Mono", "IBM Plex Mono", monospace',
      displayTracking: '-0.025em',
    },
    timing: {
      bpm: 120,
      chapterSeconds: 2.0,
      entranceFrames: 12,
      exitFrames: 8,
      staggerFrames: 3,
      easing: [0.16, 1, 0.3, 1],
      spring: { damping: 20, stiffness: 260, mass: 0.8 },
    },
    texture: {
      vignetteStrength: 0.45,
      dropShadow: 'none',
      borderRule: '1px solid rgba(236, 234, 228, 0.25)',
    },
  },

  'SWISS-CRIMSON': {
    id: 'SWISS-CRIMSON',
    label: 'Swiss Poster Collage & Monochrome-Crimson Cuts',
    colors: {
      bgPrimary: '#C8C8C8',
      bgSecondary: '#000000',
      surface: '#D8D8D8',
      textPrimary: '#0B0B0B',
      textMuted: '#9E9E9E',
      accent: '#D40000',
      accentSecondary: '#FFFFFF',
      gridLine: 'rgba(11, 11, 11, 0.28)',
    },
    typography: {
      displayFont: '"Inter Tight", "Helvetica Neue", "Vazirmatn", sans-serif',
      counterpointFont: '"Inter", "Vazirmatn", sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      displayTracking: '-0.04em',
    },
    timing: {
      chapterSeconds: 1.8,
      entranceFrames: 10,
      exitFrames: 6,
      staggerFrames: 2,
      easing: [0.16, 1, 0.3, 1],
      spring: { damping: 24, stiffness: 300, mass: 0.75 },
    },
    texture: {
      vignetteStrength: 0.35,
      dropShadow: '0 24px 50px rgba(0, 0, 0, 0.38)',
      borderRule: '1px solid rgba(255, 255, 255, 0.22)',
    },
  },

  'AGENCY-VIOLET': {
    id: 'AGENCY-VIOLET',
    label: 'Editorial Serif Italic & 3D Collage on Blueprint Grid',
    colors: {
      bgPrimary: '#FFFFFF',
      bgSecondary: '#6E1FB8',
      surface: '#07071A',
      textPrimary: '#1E1E1E',
      textMuted: '#7E7E7E',
      accent: '#6E1FB8',
      accentSecondary: '#00D8FF',
      gridLine: '#E5E5E5',
    },
    typography: {
      displayFont: '"Instrument Serif", "Playfair Display", Georgia, serif',
      counterpointFont: '"Plus Jakarta Sans", "Vazirmatn", sans-serif',
      displayTracking: '-0.02em',
    },
    timing: {
      chapterSeconds: 3.0,
      entranceFrames: 16,
      exitFrames: 10,
      staggerFrames: 4,
      easing: [0.19, 1, 0.22, 1],
      spring: { damping: 18, stiffness: 210, mass: 0.9 },
    },
    texture: {
      vignetteStrength: 0.15,
      dropShadow: '0 28px 64px rgba(15, 15, 35, 0.24)',
      borderRule: '1px dashed #E5E5E5',
    },
  },

  'SAAS-BENTO': {
    id: 'SAAS-BENTO',
    label: 'Story Explainer -> Dark-Navy Browser Bento & CTA Pill',
    colors: {
      bgPrimary: '#0F1726',
      bgSecondary: '#1D2B44',
      surface: '#FFFFFF',
      textPrimary: '#FFFFFF',
      textMuted: '#94A3B8',
      accent: '#F5B841',
      accentSecondary: '#E85A34',
      gridLine: '#E6E9EE',
    },
    typography: {
      displayFont: '"Poppins", "Montserrat", "Vazirmatn", sans-serif',
      counterpointFont: '"Inter", "Vazirmatn", sans-serif',
      displayTracking: '-0.02em',
    },
    timing: {
      chapterSeconds: 5.0,
      entranceFrames: 18,
      exitFrames: 10,
      staggerFrames: 4,
      easing: [0.22, 1, 0.36, 1],
      spring: { damping: 16, stiffness: 200, mass: 0.9 },
    },
    texture: {
      vignetteStrength: 0.28,
      dropShadow: '0 30px 70px rgba(0, 0, 0, 0.55)',
      borderRule: '2px solid #0A0F1A',
    },
  },

  'GLASS-STUDIO': {
    id: 'GLASS-STUDIO',
    label: 'High-Key Studio Metaphor -> Dark 3D Frameless Glass UI',
    colors: {
      bgPrimary: '#F7F7F7',
      bgSecondary: '#030305',
      surface: 'rgba(20, 20, 24, 0.78)',
      textPrimary: '#FFFFFF',
      textMuted: '#8E8E93',
      accent: '#6BFF1A',
      accentSecondary: '#D6C926',
      gridLine: 'rgba(255, 255, 255, 0.28)',
    },
    typography: {
      displayFont: '"SF Pro Display", "Inter", "Vazirmatn", sans-serif',
      counterpointFont: '"Inter", sans-serif',
      displayTracking: '-0.02em',
    },
    timing: {
      chapterSeconds: 4.5,
      entranceFrames: 20,
      exitFrames: 10,
      staggerFrames: 5,
      easing: [0.25, 1, 0.5, 1],
      spring: { damping: 20, stiffness: 170, mass: 1.0 },
    },
    texture: {
      vignetteStrength: 0.4,
      dropShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
      borderRule: '1px solid rgba(255, 255, 255, 0.28)',
    },
  },

  'MUSEUM-25D': {
    id: 'MUSEUM-25D',
    label: 'Chiaroscuro 2.5D Tactile Museum & Art-History Documentary',
    colors: {
      bgPrimary: '#2A1B12',
      bgSecondary: '#101A21',
      surface: '#E6E9EC',
      textPrimary: '#E6DDD0',
      textMuted: '#8F959B',
      accent: '#D91E18',
      accentSecondary: '#F5A242',
      gridLine: 'rgba(230, 221, 208, 0.14)',
    },
    typography: {
      displayFont: '"Playfair Display", "Instrument Serif", Georgia, serif',
      counterpointFont: '"Montserrat", "Vazirmatn", sans-serif',
      displayTracking: '-0.015em',
    },
    timing: {
      chapterSeconds: 6.5,
      entranceFrames: 22,
      exitFrames: 12,
      staggerFrames: 5,
      easing: [0.22, 1, 0.36, 1],
      spring: { damping: 18, stiffness: 140, mass: 1.1 },
    },
    texture: {
      vignetteStrength: 0.55,
      dropShadow: '0 22px 48px rgba(0, 0, 0, 0.65)',
      borderRule: '6px solid #B5893A',
    },
  },
};
