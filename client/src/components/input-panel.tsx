import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Card } from '@/components/ui/card';
import { Lightbulb, List, Palette, Wand2, Minus, Plus } from 'lucide-react';
import { CAROUSEL_TYPES, type CarouselType, type CarouselForm } from '@/lib/types';

interface InputPanelProps {
  onGenerate: (data: CarouselForm) => void;
  isGenerating: boolean;
}

export function InputPanel({ onGenerate, isGenerating }: InputPanelProps) {
  const [formData, setFormData] = useState<CarouselForm>({
    topic: '',
    keyPoints: [],
    carouselType: 'step-guide',
    slideCount: 5,
  });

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
    setFormData(prev => ({ ...prev, keyPoints: points }));
  };

  return (
    <div className="w-80 bg-card border-r border-border p-6 overflow-y-auto" data-testid="input-panel">
      <div className="space-y-6">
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
            onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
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
                onClick={() => setFormData(prev => ({ ...prev, carouselType: key as CarouselType }))}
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
