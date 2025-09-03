import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, HelpCircle } from 'lucide-react';
import { InputPanel } from '@/components/input-panel';
import { CanvasEditor } from '@/components/canvas-editor';
import { CustomizationPanel } from '@/components/customization-panel';
import { useCarousel } from '@/hooks/use-carousel';
import { useToast } from '@/hooks/use-toast';
import type { CarouselForm } from '@/lib/types';

export default function CarouselGenerator() {
  const {
    carousel,
    slides,
    currentSlide,
    currentSlideData,
    generateCarousel,
    updateSlide,
    enhanceSlide,
    addSlide,
    nextSlide,
    previousSlide,
    goToSlide,
    generateTrendingTopic,
    isGenerating,
    isUpdating,
    isEnhancing,
    isGeneratingTrending,
    generateError,
    trendingError,
    trendingTopicData,
  } = useCarousel();

  const { toast } = useToast();

  useEffect(() => {
    if (generateError) {
      toast({
        title: "Generation Failed",
        description: generateError.message,
        variant: "destructive"
      });
    }
  }, [generateError, toast]);

  useEffect(() => {
    if (trendingError) {
      toast({
        title: "Trending Topic Failed",
        description: trendingError.message,
        variant: "destructive"
      });
    }
  }, [trendingError, toast]);

  useEffect(() => {
    if (trendingTopicData) {
      toast({
        title: "Trending Topic Generated!",
        description: `Generated: ${trendingTopicData.topic}`,
      });
    }
  }, [trendingTopicData, toast]);

  const handleGenerate = (data: CarouselForm) => {
    generateCarousel(data);
  };

  const handleUpdateSlide = (slideId: string, updates: any) => {
    updateSlide({ slideId, updates });
  };

  const handleAddSlide = () => {
    if (!carousel) return;
    
    const newSlideNumber = slides.length + 1;
    addSlide({
      carouselId: carousel.id,
      slideNumber: newSlideNumber,
      title: `Slide ${newSlideNumber}`,
      content: "Add your content here...",
      template: "gradient",
      colorScheme: "purple",
      backgroundColor: null,
      textColor: null,
    });
  };

  const handleExportAll = () => {
    // TODO: Implement export all functionality
    toast({
      title: "Export Started",
      description: "Preparing all slides for download..."
    });
  };

  return (
    <div className="h-screen flex flex-col" data-testid="carousel-generator">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 lg:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-primary to-accent rounded-xl flex items-center justify-center">
            <div className="text-primary-foreground text-lg">🎨</div>
          </div>
          <div>
            <h1 className="font-bold text-xl text-foreground">CarouselAI</h1>
            <p className="text-muted-foreground text-sm">Instagram Carousel Generator</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-help"
          >
            <HelpCircle className="w-5 h-5" />
          </Button>
          <Button
            onClick={handleExportAll}
            disabled={slides.length === 0}
            className="bg-primary text-primary-foreground hover:opacity-90"
            data-testid="button-export-all"
          >
            <Download className="w-4 h-4 mr-2" />
            Export All
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Input Controls */}
        <InputPanel 
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          onGenerateTrending={generateTrendingTopic}
          isGeneratingTrending={isGeneratingTrending}
          trendingData={trendingTopicData}
        />

        {/* Center - Canvas Editor */}
        <CanvasEditor
          carousel={carousel}
          slides={slides}
          currentSlide={currentSlide}
          onSlideChange={goToSlide}
          onNextSlide={nextSlide}
          onPreviousSlide={previousSlide}
          onUpdateSlide={handleUpdateSlide}
          onAddSlide={handleAddSlide}
        />

        {/* Right Sidebar - Templates & Customization */}
        <CustomizationPanel
          currentSlide={currentSlideData}
          onUpdateSlide={handleUpdateSlide}
          onEnhanceSlide={enhanceSlide}
          isEnhancing={isEnhancing}
        />
      </div>

      {/* Loading Overlay */}
      {isGenerating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-xl p-8 text-center max-w-sm mx-4">
            <div className="w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="text-primary-foreground text-xl animate-pulse">✨</div>
            </div>
            <h3 className="font-bold text-lg text-foreground mb-2">Generating Your Carousel</h3>
            <p className="text-muted-foreground text-sm mb-4">AI is creating amazing slides for you...</p>
            <div className="w-full bg-secondary rounded-full h-2">
              <div className="bg-gradient-to-r from-primary to-accent h-2 rounded-full transition-all duration-1000 w-3/5"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
