import { type User, type InsertUser, type Carousel, type InsertCarousel, type Slide, type InsertSlide } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createCarousel(carousel: InsertCarousel): Promise<Carousel>;
  getCarousel(id: string): Promise<Carousel | undefined>;
  getCarouselsByUser(userId: string): Promise<Carousel[]>;
  updateCarousel(id: string, updates: Partial<Carousel>): Promise<Carousel | undefined>;
  
  createSlide(slide: InsertSlide): Promise<Slide>;
  getSlidesByCarousel(carouselId: string): Promise<Slide[]>;
  getSlide(id: string): Promise<Slide | undefined>;
  updateSlide(id: string, updates: Partial<Slide>): Promise<Slide | undefined>;
  deleteSlide(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private carousels: Map<string, Carousel>;
  private slides: Map<string, Slide>;

  constructor() {
    this.users = new Map();
    this.carousels = new Map();
    this.slides = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createCarousel(insertCarousel: InsertCarousel): Promise<Carousel> {
    const id = randomUUID();
    const carousel: Carousel = {
      ...insertCarousel,
      id,
      userId: null,
      slideCount: insertCarousel.slideCount || 5,
      createdAt: new Date(),
    };
    this.carousels.set(id, carousel);
    return carousel;
  }

  async getCarousel(id: string): Promise<Carousel | undefined> {
    return this.carousels.get(id);
  }

  async getCarouselsByUser(userId: string): Promise<Carousel[]> {
    return Array.from(this.carousels.values()).filter(
      (carousel) => carousel.userId === userId
    );
  }

  async updateCarousel(id: string, updates: Partial<Carousel>): Promise<Carousel | undefined> {
    const carousel = this.carousels.get(id);
    if (!carousel) return undefined;
    
    const updated = { ...carousel, ...updates };
    this.carousels.set(id, updated);
    return updated;
  }

  async createSlide(insertSlide: InsertSlide): Promise<Slide> {
    const id = randomUUID();
    const slide: Slide = {
      ...insertSlide,
      id,
      template: insertSlide.template || "gradient",
      colorScheme: insertSlide.colorScheme || "purple",
      backgroundColor: insertSlide.backgroundColor || null,
      textColor: insertSlide.textColor || null,
      isGenerated: false,
    };
    this.slides.set(id, slide);
    return slide;
  }

  async getSlidesByCarousel(carouselId: string): Promise<Slide[]> {
    return Array.from(this.slides.values())
      .filter((slide) => slide.carouselId === carouselId)
      .sort((a, b) => a.slideNumber - b.slideNumber);
  }

  async getSlide(id: string): Promise<Slide | undefined> {
    return this.slides.get(id);
  }

  async updateSlide(id: string, updates: Partial<Slide>): Promise<Slide | undefined> {
    const slide = this.slides.get(id);
    if (!slide) return undefined;
    
    const updated = { ...slide, ...updates };
    this.slides.set(id, updated);
    return updated;
  }

  async deleteSlide(id: string): Promise<boolean> {
    return this.slides.delete(id);
  }
}

export const storage = new MemStorage();
