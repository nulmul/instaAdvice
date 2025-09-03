import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Card } from '@/components/ui/card';
import { Lightbulb, List, Palette, Wand2, Minus, Plus, TrendingUp } from 'lucide-react';
import { CAROUSEL_TYPES, type CarouselType, type CarouselForm } from '@/lib/types';

interface InputPanelProps {
  onGenerate: (data: CarouselForm) => void;
  isGenerating: boolean;
  onGenerateTrending?: () => void;
  isGeneratingTrending?: boolean;
  onFormUpdate?: (data: CarouselForm) => void;
  trendingData?: any;
}

export function InputPanel({ 
  onGenerate, 
  isGenerating, 
  onGenerateTrending, 
  isGeneratingTrending,
  onFormUpdate,
  trendingData 
}: InputPanelProps) {
  const [formData, setFormData] = useState<CarouselForm>({
    topic: '',
    keyPoints: [],
    carouselType: 'step-guide',
    slideCount: 5,
  });


  // Update form when trending data is received
  useEffect(() => {
    if (trendingData) {
      const newData = {
        topic: trendingData.topic,
        keyPoints: trendingData.keyPoints,
        carouselType: trendingData.carouselType as CarouselType,
        slideCount: trendingData.slideCount,
      };
      setFormData(newData);
      if (onFormUpdate) {
        onFormUpdate(newData);
      }
    }
  }, [trendingData, onFormUpdate]);

  const handleSubmit = () => {
    if (!formData.topic.trim()) return;
    
    const keyPoints = formData.keyPoints.length > 0 
      ? formData.keyPoints 
      : formData.topic.split('\n').filter(point => point.trim());
      
    onGenerate({
      ...formData,
      keyPoints,
    });
  };

  const handleKeyPointsChange = (value: string) => {
    const points = value.split('\n').filter(point => point.trim());
    const newData = { ...formData, keyPoints: points };
    setFormData(newData);
    if (onFormUpdate) {
      onFormUpdate(newData);
    }
  };

  const handleFieldChange = (field: string, value: any) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    if (onFormUpdate) {
      onFormUpdate(newData);
    }
  };

  return (
    <div className="w-80 bg-card border-r border-border p-6 overflow-y-auto" data-testid="input-panel">
      <div className="space-y-6">
        {/* Trending Topic Generator */}
        <div>
          <Button
            onClick={onGenerateTrending}
            disabled={isGeneratingTrending}
            variant="outline"
            className="w-full border-2 border-dashed border-primary/30 hover:border-primary bg-gradient-to-r from-primary/5 to-accent/5 hover:from-primary/10 hover:to-accent/10"
            data-testid="button-trending-topic"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            {isGeneratingTrending ? 'Finding Trending...' : '✨ Generate Trending Topic'}
          </Button>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            AI will fill all fields with a trending topic idea
          </p>
        </div>

        {/* Topic Input */}
        <div>
          <Label className="flex items-center text-sm font-medium text-foreground mb-2">
            <Lightbulb className="w-4 h-4 text-accent mr-2" />
            Topic
          </Label>
          <Input 
            type="text" 
            placeholder="e.g., 5 Morning Productivity Tips"
            value={formData.topic}
            onChange={(e) => handleFieldChange('topic', e.target.value)}
            className="text-sm"
            data-testid="input-topic"
          />
        </div>

        {/* Key Points */}
        <div>
          <Label className="flex items-center text-sm font-medium text-foreground mb-2">
            <List className="w-4 h-4 text-primary mr-2" />
            Key Points
          </Label>
          <Textarea 
            placeholder="Enter your key points (one per line or comma-separated)"
            rows={6}
            value={formData.keyPoints.join('\n')}
            onChange={(e) => handleKeyPointsChange(e.target.value)}
            className="text-sm resize-none"
            data-testid="input-keypoints"
          />
        </div>

        {/* Carousel Type */}
        <div>
          <Label className="flex items-center text-sm font-medium text-foreground mb-3">
            <Palette className="w-4 h-4 text-accent mr-2" />
            Carousel Type
          </Label>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(CAROUSEL_TYPES).map(([key, type]) => (
              <Card
                key={key}
                className={`p-3 cursor-pointer transition-colors ${
                  formData.carouselType === key 
                    ? 'border-primary bg-secondary' 
                    : 'border-border hover:border-primary hover:bg-secondary'
                }`}
                onClick={() => handleFieldChange('carouselType', key as CarouselType)}
                data-testid={`carousel-type-${key}`}
              >
                <div className="font-medium text-sm">{type.name}</div>
                <div className="text-xs text-muted-foreground">{type.description}</div>
              </Card>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <Button 
          onClick={handleSubmit}
          disabled={!formData.topic.trim() || isGenerating}
          className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground py-3 font-semibold"
          data-testid="button-generate"
        >
          <Wand2 className="w-4 h-4 mr-2" />
          {isGenerating ? 'Generating...' : 'Generate Carousel'}
        </Button>

        {/* Manual Creation Button */}
        <Button 
          onClick={() => {
            if (!formData.topic.trim()) return;
            const keyPoints = formData.keyPoints.length > 0 
              ? formData.keyPoints 
              : formData.topic.split('\n').filter(point => point.trim());
            
            // Create manual carousel data
            const manualCarousel = {
              topic: formData.topic,
              keyPoints,
              carouselType: formData.carouselType,
              slideCount: formData.slideCount,
            };
            
            // Call onGenerate with manual flag to bypass AI
            onGenerate({...manualCarousel, manual: true} as any);
          }}
          disabled={!formData.topic.trim()}
          variant="outline"
          className="w-full"
          data-testid="button-manual-create"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Manual Carousel
        </Button>

        {/* Slide Count */}
        <div>
          <Label className="block text-sm font-medium text-foreground mb-2">
            Slides Generated: {formData.slideCount}
          </Label>
          <div className="flex items-center space-x-2">
            <Button
              variant="secondary"
              size="sm"
              className="w-8 h-8 p-0"
              onClick={() => setFormData(prev => ({ 
                ...prev, 
                slideCount: Math.max(3, prev.slideCount - 1) 
              }))}
              data-testid="button-decrease-slides"
            >
              <Minus className="w-3 h-3" />
            </Button>
            <div className="flex-1">
              <Slider
                value={[formData.slideCount]}
                onValueChange={([value]) => setFormData(prev => ({ ...prev, slideCount: value }))}
                min={3}
                max={10}
                step={1}
                className="flex-1"
                data-testid="slider-slidecount"
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="w-8 h-8 p-0"
              onClick={() => setFormData(prev => ({ 
                ...prev, 
                slideCount: Math.min(10, prev.slideCount + 1) 
              }))}
              data-testid="button-increase-slides"
            >
              <Plus className="w-3 h-3" />
            </Button>
          </div>
          <div className="text-xs text-muted-foreground mt-1">3-10 slides</div>
        </div>
      </div>
    </div>
  );
}
