export type CarouselType = 'tips' | 'step-guide' | 'before-after' | 'myths';
export type Template = 'gradient' | 'minimal' | 'bold' | 'photo';
export type ColorScheme = 'purple' | 'blue' | 'green' | 'orange';

export interface CarouselForm {
  topic: string;
  keyPoints: string[];
  carouselType: CarouselType;
  slideCount: number;
}

export interface SlideCustomization {
  template: Template;
  colorScheme: ColorScheme;
  backgroundColor?: string;
  textColor?: string;
}

export const CAROUSEL_TYPES = {
  'tips': { name: 'Tips List', description: 'Simple tips format' },
  'step-guide': { name: 'Step Guide', description: 'Process walkthrough' },
  'before-after': { name: 'Before/After', description: 'Transformation story' },
  'myths': { name: 'Myth vs Fact', description: 'Educational format' }
} as const;

export const TEMPLATES = {
  'gradient': { name: 'Gradient', colors: ['from-purple-500', 'to-pink-500'] },
  'minimal': { name: 'Minimal', colors: ['bg-white', 'text-black'] },
  'bold': { name: 'Bold', colors: ['bg-black', 'text-white'] },
  'photo': { name: 'Photo', colors: ['bg-blue-400', 'bg-purple-500'] }
} as const;

export const COLOR_SCHEMES = {
  'purple': { name: 'Purple', gradient: 'from-purple-500 to-pink-500' },
  'blue': { name: 'Blue', gradient: 'from-blue-500 to-cyan-400' },
  'green': { name: 'Green', gradient: 'from-green-400 to-emerald-500' },
  'orange': { name: 'Orange', gradient: 'from-orange-400 to-red-500' }
} as const;
