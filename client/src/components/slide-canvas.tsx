import { useState, useEffect, useRef } from 'react';
import type { Slide } from '@shared/schema';
import { COLOR_SCHEMES, type ColorScheme } from '@/lib/types';

interface SlideCanvasProps {
  slide: Slide;
  slideNumber: number;
  totalSlides: number;
  onUpdate?: (updates: Partial<Slide>) => void;
  className?: string;
}

export function SlideCanvas({ slide, slideNumber, totalSlides, onUpdate, className }: SlideCanvasProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ title: slide.title, content: slide.content });
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEditData({ title: slide.title, content: slide.content });
  }, [slide.title, slide.content]);

  const handleSave = () => {
    if (onUpdate) {
      onUpdate(editData);
    }
    setIsEditing(false);
  };

  const getGradientClasses = (colorScheme: string) => {
    const scheme = COLOR_SCHEMES[colorScheme as ColorScheme];
    return scheme ? `bg-gradient-to-br ${scheme.gradient}` : 'bg-gradient-to-br from-primary to-accent';
  };

  const getTemplateClasses = () => {
    switch (slide.template) {
      case 'minimal':
        return 'bg-card text-foreground border border-border';
      case 'bold':
        return 'bg-foreground text-background';
      case 'photo':
        return 'bg-gradient-to-r from-blue-400 to-purple-500 text-white';
      default:
        return `${getGradientClasses(slide.colorScheme || 'purple')} text-white`;
    }
  };

  return (
    <div 
      ref={canvasRef}
      className={`relative overflow-hidden cursor-pointer ${getTemplateClasses()} ${className}`}
      onClick={() => setIsEditing(true)}
      data-testid={`slide-canvas-${slideNumber}`}
    >
      {/* Slide number indicator */}
      <div className="absolute top-4 right-4 opacity-70 text-sm font-medium">
        {slideNumber}/{totalSlides}
      </div>

      {/* Main content */}
      <div className="p-8 h-full flex flex-col justify-center items-center text-center">
        {isEditing ? (
          <div className="w-full space-y-4">
            <input
              type="text"
              value={editData.title}
              onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full bg-transparent border-b border-current text-2xl lg:text-3xl font-bold text-center outline-none"
              onBlur={handleSave}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              autoFocus
              data-testid={`input-slide-title-${slideNumber}`}
            />
            <textarea
              value={editData.content}
              onChange={(e) => setEditData(prev => ({ ...prev, content: e.target.value }))}
              className="w-full bg-transparent text-lg text-center outline-none resize-none"
              rows={3}
              onBlur={handleSave}
              data-testid={`input-slide-content-${slideNumber}`}
            />
          </div>
        ) : (
          <>
            <h2 className="font-bold text-2xl lg:text-3xl mb-4">
              {slide.title}
            </h2>
            <p className="text-lg opacity-90">
              {slide.content}
            </p>
          </>
        )}
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-center">
        <div className="flex space-x-2">
          {Array.from({ length: totalSlides }).map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full ${
                index + 1 === slideNumber 
                  ? 'bg-current' 
                  : 'bg-current opacity-50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Edit overlay hint */}
      {!isEditing && (
        <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-10 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
          <div className="bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg text-sm">
            Click to edit
          </div>
        </div>
      )}
    </div>
  );
}
