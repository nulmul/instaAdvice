import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const carousels = pgTable("carousels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  topic: text("topic").notNull(),
  keyPoints: text("key_points").array().notNull(),
  carouselType: text("carousel_type").notNull(),
  slideCount: integer("slide_count").default(5),
  createdAt: timestamp("created_at").defaultNow(),
});

export const slides = pgTable("slides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carouselId: varchar("carousel_id").references(() => carousels.id).notNull(),
  slideNumber: integer("slide_number").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  template: text("template").default("gradient"),
  colorScheme: text("color_scheme").default("purple"),
  backgroundColor: text("background_color"),
  textColor: text("text_color"),
  isGenerated: boolean("is_generated").default(false),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertCarouselSchema = createInsertSchema(carousels).pick({
  topic: true,
  keyPoints: true,
  carouselType: true,
  slideCount: true,
});

export const insertSlideSchema = createInsertSchema(slides).pick({
  carouselId: true,
  slideNumber: true,
  title: true,
  content: true,
  template: true,
  colorScheme: true,
  backgroundColor: true,
  textColor: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCarousel = z.infer<typeof insertCarouselSchema>;
export type Carousel = typeof carousels.$inferSelect;

export type InsertSlide = z.infer<typeof insertSlideSchema>;
export type Slide = typeof slides.$inferSelect;
