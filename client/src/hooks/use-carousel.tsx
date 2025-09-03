import { useState, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import type { Carousel, Slide } from '@shared/schema';
import type { CarouselForm } from '@/lib/types';

interface TrendingTopicSuggestion {
  topic: string;
  keyPoints: string[];
  carouselType: string;
  slideCount: number;
  category: string;
}

interface CarouselResponse {
  carousel: Carousel;
  slides: Slide[];
}

export function useCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentCarouselId, setCurrentCarouselId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Generate carousel mutation
  const generateCarouselMutation = useMutation({
    mutationFn: async (data: CarouselForm): Promise<CarouselResponse> => {
      const response = await apiRequest('POST', '/api/carousels/generate', data);
      return response.json();
    },
    onSuccess: (data) => {
      setCurrentCarouselId(data.carousel.id);
      setCurrentSlide(0);
      queryClient.setQueryData(['carousel', data.carousel.id], data);
    },
  });

  // Fetch carousel query
  const carouselQuery = useQuery({
    queryKey: ['carousel', currentCarouselId],
    enabled: !!currentCarouselId,
    queryFn: async () => {
      if (!currentCarouselId) return null;
      const response = await fetch(`/api/carousels/${currentCarouselId}`);
      if (!response.ok) throw new Error('Failed to fetch carousel');
      return response.json();
    },
  });

  // Update slide mutation
  const updateSlideMutation = useMutation({
    mutationFn: async ({ slideId, updates }: { slideId: string; updates: Partial<Slide> }) => {
      const response = await apiRequest('PATCH', `/api/slides/${slideId}`, updates);
      return response.json();
    },
    onSuccess: () => {
      if (currentCarouselId) {
        queryClient.invalidateQueries({ queryKey: ['carousel', currentCarouselId] });
      }
    },
  });

  // Enhance slide mutation
  const enhanceSlideMutation = useMutation({
    mutationFn: async (slideId: string) => {
      const response = await apiRequest('POST', `/api/slides/${slideId}/enhance`);
      return response.json();
    },
    onSuccess: () => {
      if (currentCarouselId) {
        queryClient.invalidateQueries({ queryKey: ['carousel', currentCarouselId] });
      }
    },
  });

  // Add slide mutation
  const addSlideMutation = useMutation({
    mutationFn: async (slideData: Omit<Slide, 'id' | 'isGenerated'>) => {
      const response = await apiRequest('POST', '/api/slides', slideData);
      return response.json();
    },
    onSuccess: () => {
      if (currentCarouselId) {
        queryClient.invalidateQueries({ queryKey: ['carousel', currentCarouselId] });
      }
    },
  });

  // Delete slide mutation
  const deleteSlideMutation = useMutation({
    mutationFn: async (slideId: string) => {
      await apiRequest('DELETE', `/api/slides/${slideId}`);
    },
    onSuccess: () => {
      if (currentCarouselId) {
        queryClient.invalidateQueries({ queryKey: ['carousel', currentCarouselId] });
      }
    },
  });

  // Generate trending topic mutation
  const generateTrendingTopicMutation = useMutation({
    mutationFn: async (): Promise<TrendingTopicSuggestion> => {
      const response = await apiRequest('POST', '/api/trending-topic');
      return response.json();
    },
  });

  const carousel = carouselQuery.data?.carousel;
  const slides = carouselQuery.data?.slides || [];
  const currentSlideData = slides[currentSlide];

  const nextSlide = useCallback(() => {
    setCurrentSlide(prev => Math.min(prev + 1, slides.length - 1));
  }, [slides.length]);

  const previousSlide = useCallback(() => {
    setCurrentSlide(prev => Math.max(prev - 1, 0));
  }, []);

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(Math.max(0, Math.min(index, slides.length - 1)));
  }, [slides.length]);

  return {
    // State
    carousel,
    slides,
    currentSlide,
    currentSlideData,
    currentCarouselId,

    // Actions
    generateCarousel: generateCarouselMutation.mutate,
    updateSlide: updateSlideMutation.mutate,
    enhanceSlide: enhanceSlideMutation.mutate,
    addSlide: addSlideMutation.mutate,
    deleteSlide: deleteSlideMutation.mutate,
    generateTrendingTopic: generateTrendingTopicMutation.mutate,

    // Navigation
    nextSlide,
    previousSlide,
    goToSlide,

    // Loading states
    isGenerating: generateCarouselMutation.isPending,
    isLoading: carouselQuery.isLoading,
    isUpdating: updateSlideMutation.isPending,
    isEnhancing: enhanceSlideMutation.isPending,
    isGeneratingTrending: generateTrendingTopicMutation.isPending,

    // Error states
    generateError: generateCarouselMutation.error,
    error: carouselQuery.error,
    trendingError: generateTrendingTopicMutation.error,

    // Data
    trendingTopicData: generateTrendingTopicMutation.data,
  };
}
