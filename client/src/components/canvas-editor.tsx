import { Button } from '@/components/ui/button';
import { SlideCanvas } from './slide-canvas';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Plus } from 'lucide-react';
import type { Carousel, Slide } from '@shared/schema';

interface CanvasEditorProps {
  carousel: Carousel | undefined;
  slides: Slide[];
  currentSlide: number;
  onSlideChange: (index: number) => void;
  onNextSlide: () => void;
  onPreviousSlide: () => void;
  onUpdateSlide: (slideId: string, updates: Partial<Slide>) => void;
  onAddSlide: () => void;
}

export function CanvasEditor({
  carousel,
  slides,
  currentSlide,
  onSlideChange,
  onNextSlide,
  onPreviousSlide,
  onUpdateSlide,
  onAddSlide,
}: CanvasEditorProps) {
  const currentSlideData = slides[currentSlide];

  if (!carousel || slides.length === 0) {
    return (
      <div className="flex-1 flex flex-col bg-muted">
        <div className="flex-1 flex items-center justify-center p-8 canvas-grid">
          <div className="text-center">
            <div className="w-16 h-16 bg-muted-foreground/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No Carousel Yet</h3>
            <p className="text-muted-foreground">
              Generate a carousel to start editing slides
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-muted" data-testid="canvas-editor">
      {/* Canvas Toolbar */}
      <div className="bg-card border-b border-border px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-foreground" data-testid="slide-counter">
              Slide {currentSlide + 1} of {slides.length}
            </span>
            <div className="flex items-center space-x-1">
              <Button
                variant="secondary"
                size="sm"
                className="w-8 h-8 p-0"
                onClick={onPreviousSlide}
                disabled={currentSlide === 0}
                data-testid="button-previous-slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="w-8 h-8 p-0"
                onClick={onNextSlide}
                disabled={currentSlide === slides.length - 1}
                data-testid="button-next-slide"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" data-testid="button-zoom-out">
              <ZoomOut className="w-4 h-4" />
            </Button>
            <span className="text-sm text-muted-foreground">100%</span>
            <Button variant="ghost" size="sm" data-testid="button-zoom-in">
              <ZoomIn className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex items-center justify-center p-8 canvas-grid">
        <SlideCanvas
          slide={currentSlideData}
          slideNumber={currentSlide + 1}
          totalSlides={slides.length}
          onUpdate={(updates) => onUpdateSlide(currentSlideData.id, updates)}
          className="w-[400px] h-[400px] md:w-[500px] md:h-[500px] rounded-xl shadow-xl border border-border"
        />
      </div>

      {/* Slide Navigation */}
      <div className="bg-card border-t border-border px-6 py-4">
        <div className="flex items-center justify-center space-x-3 overflow-x-auto">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              className={`w-12 h-12 rounded-lg flex items-center justify-center text-xs font-bold cursor-pointer transition-all ${
                index === currentSlide
                  ? 'bg-gradient-to-br from-primary to-accent text-primary-foreground border-2 border-primary'
                  : 'bg-muted text-muted-foreground hover:bg-secondary'
              }`}
              onClick={() => onSlideChange(index)}
              data-testid={`slide-nav-${index}`}
            >
              {index + 1}
            </div>
          ))}
          <Button
            variant="secondary"
            className="w-12 h-12 border-2 border-dashed border-border hover:border-primary hover:text-primary"
            onClick={onAddSlide}
            data-testid="button-add-slide"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
