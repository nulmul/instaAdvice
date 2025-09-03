import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, FileImage, Copy, Instagram, Sparkles } from 'lucide-react';
import { TEMPLATES, COLOR_SCHEMES, type Template, type ColorScheme } from '@/lib/types';
import type { Slide } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';

interface CustomizationPanelProps {
  currentSlide?: Slide;
  onUpdateSlide: (slideId: string, updates: Partial<Slide>) => void;
  onEnhanceSlide: (slideId: string) => void;
  isEnhancing: boolean;
}

export function CustomizationPanel({ 
  currentSlide, 
  onUpdateSlide, 
  onEnhanceSlide, 
  isEnhancing 
}: CustomizationPanelProps) {
  const [activeTab, setActiveTab] = useState('templates');
  const { toast } = useToast();

  const handleTemplateSelect = (template: Template) => {
    if (currentSlide) {
      onUpdateSlide(currentSlide.id, { template });
    }
  };

  const handleColorSchemeSelect = (colorScheme: ColorScheme) => {
    if (currentSlide) {
      onUpdateSlide(currentSlide.id, { colorScheme });
    }
  };

  const handleExport = (format: 'individual' | 'combined') => {
    // TODO: Implement actual export functionality
    toast({
      title: "Export Started",
      description: `Preparing ${format} download...`
    });
  };

  const handleCopyToClipboard = () => {
    // TODO: Implement clipboard functionality
    toast({
      title: "Copied to Clipboard",
      description: "Slide content copied successfully"
    });
  };

  return (
    <div className="w-80 bg-card border-l border-border overflow-y-auto" data-testid="customization-panel">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 border-b border-border rounded-none h-auto">
          <TabsTrigger 
            value="templates" 
            className="data-[state=active]:bg-secondary data-[state=active]:border-b-2 data-[state=active]:border-primary"
            data-testid="tab-templates"
          >
            Templates
          </TabsTrigger>
          <TabsTrigger 
            value="colors"
            className="data-[state=active]:bg-secondary data-[state=active]:border-b-2 data-[state=active]:border-primary"
            data-testid="tab-colors"
          >
            Colors
          </TabsTrigger>
          <TabsTrigger 
            value="export"
            className="data-[state=active]:bg-secondary data-[state=active]:border-b-2 data-[state=active]:border-primary"
            data-testid="tab-export"
          >
            Export
          </TabsTrigger>
        </TabsList>

        <div className="p-6">
          <TabsContent value="templates" className="mt-0">
            <h3 className="font-semibold text-lg text-foreground mb-4">Choose Template</h3>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {Object.entries(TEMPLATES).map(([key, template]) => (
                <Card
                  key={key}
                  className={`group cursor-pointer transition-transform hover:scale-105 ${
                    currentSlide?.template === key 
                      ? 'border-2 border-primary' 
                      : 'border border-border'
                  }`}
                  onClick={() => handleTemplateSelect(key as Template)}
                  data-testid={`template-${key}`}
                >
                  <div className={`aspect-square rounded-t-lg p-3 ${
                    key === 'gradient' ? 'bg-gradient-to-br from-primary to-accent text-white' :
                    key === 'minimal' ? 'bg-card border border-border text-foreground' :
                    key === 'bold' ? 'bg-foreground text-background' :
                    'bg-gradient-to-r from-blue-400 to-purple-500 text-white'
                  }`}>
                    <div className="text-xs font-bold">01</div>
                    <div className="mt-2">
                      <div className="w-8 h-1 bg-current rounded mb-1"></div>
                      <div className="w-12 h-1 bg-current rounded opacity-70"></div>
                    </div>
                  </div>
                  <div className="text-xs text-center p-2 font-medium">{template.name}</div>
                </Card>
              ))}
            </div>

            {/* AI Enhancement */}
            {currentSlide && (
              <div className="space-y-3">
                <h4 className="font-medium text-foreground">AI Enhancement</h4>
                <Button
                  onClick={() => onEnhanceSlide(currentSlide.id)}
                  disabled={isEnhancing}
                  className="w-full"
                  variant="outline"
                  data-testid="button-enhance-slide"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {isEnhancing ? 'Enhancing...' : 'Enhance Content'}
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="colors" className="mt-0">
            <h3 className="font-semibold text-lg text-foreground mb-4">Color Schemes</h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(COLOR_SCHEMES).map(([key, scheme]) => (
                <Card
                  key={key}
                  className={`aspect-square cursor-pointer transition-transform hover:scale-105 ${
                    currentSlide?.colorScheme === key 
                      ? 'border-2 border-primary' 
                      : 'border border-border'
                  }`}
                  onClick={() => handleColorSchemeSelect(key as ColorScheme)}
                  data-testid={`color-scheme-${key}`}
                >
                  <div className={`w-full h-full rounded-lg bg-gradient-to-r ${scheme.gradient}`}></div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="export" className="mt-0">
            <h3 className="font-semibold text-lg text-foreground mb-4">Export Options</h3>
            <div className="space-y-3">
              <Button
                onClick={() => handleExport('individual')}
                className="w-full bg-primary text-primary-foreground"
                data-testid="button-download-individual"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Individual (PNG)
              </Button>
              <Button
                onClick={() => handleExport('combined')}
                className="w-full bg-accent text-accent-foreground"
                data-testid="button-download-combined"
              >
                <FileImage className="w-4 h-4 mr-2" />
                Download Combined
              </Button>
              <Button
                onClick={handleCopyToClipboard}
                variant="outline"
                className="w-full"
                data-testid="button-copy-clipboard"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy to Clipboard
              </Button>
            </div>

            {/* Instagram Preview */}
            <Card className="mt-6 p-4 bg-secondary">
              <h4 className="font-medium text-foreground mb-2">Instagram Preview</h4>
              <p className="text-sm text-muted-foreground mb-3">See how your carousel will look</p>
              <Button
                className="w-full bg-gradient-to-r from-pink-500 to-rose-400 text-white"
                data-testid="button-preview-instagram"
              >
                <Instagram className="w-4 h-4 mr-2" />
                Preview on Instagram
              </Button>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
