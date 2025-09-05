import {
  users,
  advisories,
  soilHealthData,
  cropScans,
  voiceQueries,
  type User,
  type InsertUser,
  type Advisory,
  type InsertAdvisory,
  type SoilHealthData,
  type InsertSoilHealthData,
  type CropScan,
  type InsertCropScan,
  type VoiceQuery,
  type InsertVoiceQuery,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phoneNumber: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User>;

  // Advisory operations
  createAdvisory(advisory: InsertAdvisory): Promise<Advisory>;
  getAdvisoriesByUser(userId: string, limit?: number): Promise<Advisory[]>;
  updateAdvisoryRating(id: string, rating: number): Promise<Advisory>;
  markAdvisoryAsRead(id: string): Promise<void>;

  // Soil health operations
  getSoilHealthData(userId: string): Promise<SoilHealthData | undefined>;
  upsertSoilHealthData(data: InsertSoilHealthData): Promise<SoilHealthData>;

  // Crop scan operations
  createCropScan(scan: InsertCropScan): Promise<CropScan>;
  getCropScansByUser(userId: string, limit?: number): Promise<CropScan[]>;

  // Voice query operations
  createVoiceQuery(query: InsertVoiceQuery): Promise<VoiceQuery>;
  getVoiceQueriesByUser(userId: string, limit?: number): Promise<VoiceQuery[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByPhone(phoneNumber: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phoneNumber, phoneNumber));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values([userData]).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const updateData: any = { ...updates };
    updateData.updatedAt = new Date();
    
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async createAdvisory(advisoryData: InsertAdvisory): Promise<Advisory> {
    const [advisory] = await db.insert(advisories).values(advisoryData).returning();
    return advisory;
  }

  async getAdvisoriesByUser(userId: string, limit = 10): Promise<Advisory[]> {
    return await db
      .select()
      .from(advisories)
      .where(eq(advisories.userId, userId))
      .orderBy(desc(advisories.createdAt))
      .limit(limit);
  }

  async updateAdvisoryRating(id: string, rating: number): Promise<Advisory> {
    const [advisory] = await db
      .update(advisories)
      .set({ rating })
      .where(eq(advisories.id, id))
      .returning();
    return advisory;
  }

  async markAdvisoryAsRead(id: string): Promise<void> {
    await db.update(advisories).set({ isRead: true }).where(eq(advisories.id, id));
  }

  async getSoilHealthData(userId: string): Promise<SoilHealthData | undefined> {
    const [data] = await db
      .select()
      .from(soilHealthData)
      .where(eq(soilHealthData.userId, userId))
      .orderBy(desc(soilHealthData.lastUpdated))
      .limit(1);
    return data;
  }

  async upsertSoilHealthData(data: InsertSoilHealthData): Promise<SoilHealthData> {
    // Try to insert first, if fails update existing
    try {
      const [result] = await db.insert(soilHealthData).values(data).returning();
      return result;
    } catch (error: any) {
      // If insert failed, update existing record
      const [result] = await db
        .update(soilHealthData)
        .set({ ...data, lastUpdated: new Date() })
        .where(eq(soilHealthData.userId, data.userId))
        .returning();
      return result;
    }
  }

  async createCropScan(scanData: InsertCropScan): Promise<CropScan> {
    const [scan] = await db.insert(cropScans).values(scanData).returning();
    return scan;
  }

  async getCropScansByUser(userId: string, limit = 10): Promise<CropScan[]> {
    return await db
      .select()
      .from(cropScans)
      .where(eq(cropScans.userId, userId))
      .orderBy(desc(cropScans.createdAt))
      .limit(limit);
  }

  async createVoiceQuery(queryData: InsertVoiceQuery): Promise<VoiceQuery> {
    const [query] = await db.insert(voiceQueries).values(queryData).returning();
    return query;
  }

  async getVoiceQueriesByUser(userId: string, limit = 10): Promise<VoiceQuery[]> {
    return await db
      .select()
      .from(voiceQueries)
      .where(eq(voiceQueries.userId, userId))
      .orderBy(desc(voiceQueries.createdAt))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
