import { 
  type User, type InsertUser, 
  type Design, type InsertDesign,
  type SharedLink, type InsertSharedLink,
  users, designs, sharedLinks 
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Designs
  getAllDesigns(): Promise<Design[]>;
  getDesign(id: string): Promise<Design | undefined>;
  createDesign(design: InsertDesign): Promise<Design>;
  updateDesign(id: string, design: Partial<InsertDesign>): Promise<Design | undefined>;
  deleteDesign(id: string): Promise<boolean>;
  
  // Shared Links
  getSharedLinkByCode(shortCode: string): Promise<SharedLink | undefined>;
  createSharedLink(link: InsertSharedLink): Promise<SharedLink>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllDesigns(): Promise<Design[]> {
    const { desc } = await import("drizzle-orm");
    return db.select().from(designs).orderBy(desc(designs.updatedAt));
  }

  async getDesign(id: string): Promise<Design | undefined> {
    const [design] = await db.select().from(designs).where(eq(designs.id, id));
    return design;
  }

  async createDesign(design: InsertDesign): Promise<Design> {
    const [created] = await db.insert(designs).values(design).returning();
    return created;
  }

  async updateDesign(id: string, design: Partial<InsertDesign>): Promise<Design | undefined> {
    const filteredDesign: Record<string, any> = {};
    for (const [key, value] of Object.entries(design)) {
      if (value !== undefined) {
        filteredDesign[key] = value;
      }
    }
    filteredDesign.updatedAt = new Date();
    
    const [updated] = await db
      .update(designs)
      .set(filteredDesign)
      .where(eq(designs.id, id))
      .returning();
    return updated;
  }

  async deleteDesign(id: string): Promise<boolean> {
    const result = await db.delete(designs).where(eq(designs.id, id)).returning();
    return result.length > 0;
  }

  async getSharedLinkByCode(shortCode: string): Promise<SharedLink | undefined> {
    const [link] = await db.select().from(sharedLinks).where(eq(sharedLinks.shortCode, shortCode));
    return link;
  }

  async createSharedLink(link: InsertSharedLink): Promise<SharedLink> {
    const shortCode = link.shortCode || nanoid(10);
    const [created] = await db
      .insert(sharedLinks)
      .values({ ...link, shortCode })
      .returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
