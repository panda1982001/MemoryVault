import { notes, tables, type Note, type InsertNote, type Table, type InsertTable } from "@shared/schema";
import { db } from "./db";
import { eq, or, ilike, desc } from "drizzle-orm";

export interface IStorage {
  // Table operations
  getTable(id: string): Promise<Table | undefined>;
  getAllTables(): Promise<Table[]>;
  createTable(table: InsertTable): Promise<Table>;
  updateTable(id: string, table: Partial<InsertTable>): Promise<Table | undefined>;
  deleteTable(id: string): Promise<boolean>;
  
  // Note operations
  getNote(id: string): Promise<Note | undefined>;
  getAllNotes(): Promise<Note[]>;
  getNotesByTable(tableId: string): Promise<Note[]>;
  createNote(note: InsertNote): Promise<Note>;
  updateNote(id: string, note: Partial<InsertNote>): Promise<Note | undefined>;
  deleteNote(id: string): Promise<boolean>;
  searchNotes(query: string): Promise<Note[]>;
}

export class DatabaseStorage implements IStorage {
  // Table operations
  async getTable(id: string): Promise<Table | undefined> {
    const [table] = await db.select().from(tables).where(eq(tables.id, id));
    return table || undefined;
  }

  async getAllTables(): Promise<Table[]> {
    return await db.select().from(tables).orderBy(desc(tables.createdAt));
  }

  async createTable(insertTable: InsertTable): Promise<Table> {
    const [table] = await db
      .insert(tables)
      .values(insertTable)
      .returning();
    return table;
  }

  async updateTable(id: string, updateData: Partial<InsertTable>): Promise<Table | undefined> {
    const [table] = await db
      .update(tables)
      .set(updateData)
      .where(eq(tables.id, id))
      .returning();
    return table || undefined;
  }

  async deleteTable(id: string): Promise<boolean> {
    const result = await db.delete(tables).where(eq(tables.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Note operations
  async getNote(id: string): Promise<Note | undefined> {
    const [note] = await db.select().from(notes).where(eq(notes.id, id));
    return note || undefined;
  }

  async getAllNotes(): Promise<Note[]> {
    return await db.select().from(notes).orderBy(desc(notes.date));
  }

  async getNotesByTable(tableId: string): Promise<Note[]> {
    return await db.select().from(notes).where(eq(notes.tableId, tableId)).orderBy(desc(notes.date));
  }

  async createNote(insertNote: InsertNote): Promise<Note> {
    const [note] = await db
      .insert(notes)
      .values({
        ...insertNote,
        hasReminder: insertNote.hasReminder ?? false,
      })
      .returning();
    return note;
  }

  async updateNote(id: string, updateData: Partial<InsertNote>): Promise<Note | undefined> {
    const [note] = await db
      .update(notes)
      .set(updateData)
      .where(eq(notes.id, id))
      .returning();
    return note || undefined;
  }

  async deleteNote(id: string): Promise<boolean> {
    const result = await db.delete(notes).where(eq(notes.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async searchNotes(query: string): Promise<Note[]> {
    return await db
      .select()
      .from(notes)
      .where(
        or(
          ilike(notes.name, `%${query}%`),
          ilike(notes.context, `%${query}%`)
        )
      )
      .orderBy(desc(notes.date));
  }
}

export const storage = new DatabaseStorage();
