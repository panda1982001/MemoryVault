import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertNoteSchema, insertTableSchema, type Note, type Table } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all tables
  app.get("/api/tables", async (req, res) => {
    try {
      const tables = await storage.getAllTables();
      res.json(tables);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar tabelas" });
    }
  });

  // Get a single table
  app.get("/api/tables/:id", async (req, res) => {
    try {
      const table = await storage.getTable(req.params.id);
      if (!table) {
        return res.status(404).json({ message: "Tabela não encontrada" });
      }
      res.json(table);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar tabela" });
    }
  });

  // Create a new table
  app.post("/api/tables", async (req, res) => {
    try {
      const validatedData = insertTableSchema.parse(req.body);
      const table = await storage.createTable(validatedData);
      res.status(201).json(table);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao criar tabela" });
    }
  });

  // Update a table
  app.put("/api/tables/:id", async (req, res) => {
    try {
      const updateData = insertTableSchema.partial().parse(req.body);
      const table = await storage.updateTable(req.params.id, updateData);
      if (!table) {
        return res.status(404).json({ message: "Tabela não encontrada" });
      }
      res.json(table);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao atualizar tabela" });
    }
  });

  // Delete a table
  app.delete("/api/tables/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTable(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Tabela não encontrada" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Erro ao excluir tabela" });
    }
  });

  // Get notes by table
  app.get("/api/tables/:id/notes", async (req, res) => {
    try {
      const notes = await storage.getNotesByTable(req.params.id);
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar anotações da tabela" });
    }
  });
  // Get all notes
  app.get("/api/notes", async (req, res) => {
    try {
      const notes = await storage.getAllNotes();
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar anotações" });
    }
  });

  // Get a single note
  app.get("/api/notes/:id", async (req, res) => {
    try {
      const note = await storage.getNote(req.params.id);
      if (!note) {
        return res.status(404).json({ message: "Anotação não encontrada" });
      }
      res.json(note);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar anotação" });
    }
  });

  // Create a new note
  app.post("/api/notes", async (req, res) => {
    try {
      const validatedData = insertNoteSchema.parse({
        ...req.body,
        date: new Date(req.body.date)
      });
      
      const note = await storage.createNote(validatedData);
      res.status(201).json(note);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao criar anotação" });
    }
  });

  // Update a note
  app.put("/api/notes/:id", async (req, res) => {
    try {
      const updateData = insertNoteSchema.partial().parse({
        ...req.body,
        ...(req.body.date && { date: new Date(req.body.date) })
      });
      
      const note = await storage.updateNote(req.params.id, updateData);
      if (!note) {
        return res.status(404).json({ message: "Anotação não encontrada" });
      }
      res.json(note);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao atualizar anotação" });
    }
  });

  // Delete a note
  app.delete("/api/notes/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteNote(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Anotação não encontrada" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Erro ao excluir anotação" });
    }
  });

  // Search notes
  app.get("/api/notes/search/:query", async (req, res) => {
    try {
      const notes = await storage.searchNotes(req.params.query);
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar anotações" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
