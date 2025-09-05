import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phoneNumber: varchar("phone_number").notNull().unique(),
  name: text("name"),
  language: varchar("language", { length: 2 }).notNull().default('en'),
  location: text("location"),
  farmSize: text("farm_size"),
  primaryCrops: jsonb("primary_crops").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const advisories = pgTable("advisories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  type: varchar("type").notNull(), // 'disease', 'irrigation', 'fertilizer', 'weather', 'market'
  title: text("title").notNull(),
  content: text("content").notNull(),
  language: varchar("language", { length: 2 }).notNull(),
  imageUrl: text("image_url"),
  confidence: integer("confidence"), // 0-100 for AI confidence
  isRead: boolean("is_read").default(false),
  rating: integer("rating"), // 1-5 farmer rating
  createdAt: timestamp("created_at").defaultNow(),
});

export const soilHealthData = pgTable("soil_health_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  phLevel: text("ph_level"),
  organicCarbon: text("organic_carbon"),
  nitrogen: text("nitrogen"),
  phosphorus: text("phosphorus"),
  potassium: text("potassium"),
  recommendations: text("recommendations"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export const cropScans = pgTable("crop_scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  imageUrl: text("image_url").notNull(),
  diseaseDetected: text("disease_detected"),
  confidence: integer("confidence"), // 0-100
  recommendations: text("recommendations"),
  language: varchar("language", { length: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const voiceQueries = pgTable("voice_queries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  query: text("query").notNull(),
  response: text("response").notNull(),
  language: varchar("language", { length: 2 }).notNull(),
  audioUrl: text("audio_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAdvisorySchema = createInsertSchema(advisories).omit({
  id: true,
  createdAt: true,
});

export const insertSoilHealthDataSchema = createInsertSchema(soilHealthData).omit({
  id: true,
  lastUpdated: true,
});

export const insertCropScanSchema = createInsertSchema(cropScans).omit({
  id: true,
  createdAt: true,
});

export const insertVoiceQuerySchema = createInsertSchema(voiceQueries).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Advisory = typeof advisories.$inferSelect;
export type InsertAdvisory = z.infer<typeof insertAdvisorySchema>;
export type SoilHealthData = typeof soilHealthData.$inferSelect;
export type InsertSoilHealthData = z.infer<typeof insertSoilHealthDataSchema>;
export type CropScan = typeof cropScans.$inferSelect;
export type InsertCropScan = z.infer<typeof insertCropScanSchema>;
export type VoiceQuery = typeof voiceQueries.$inferSelect;
export type InsertVoiceQuery = z.infer<typeof insertVoiceQuerySchema>;
