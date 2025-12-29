import { Note } from '../store';
import { getDatabase } from './database';

export interface NoteDB {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  isPinned: number; // 0 or 1
  colorTag: string;
}

export const notesService = {
  // Get all notes
  getAllNotes: (): Promise<Note[]> => {
    return new Promise((resolve, reject) => {
      try {
        const db = getDatabase();
        const result = db.getAllSync('SELECT * FROM notes ORDER BY isPinned DESC, updatedAt DESC') as any[];
        const notes: Note[] = result.map((row: any) => ({
          id: row.id,
          title: row.title,
          content: row.content,
          createdAt: new Date(row.createdAt),
          updatedAt: new Date(row.updatedAt),
          isPinned: Boolean(row.isPinned),
          colorTag: row.colorTag,
        }));
        resolve(notes);
      } catch (error) {
        console.error('Error getting notes:', error);
        reject(error);
      }
    });
  },

  // Get note by ID
  getNoteById: (id: number): Promise<Note | null> => {
    return new Promise((resolve, reject) => {
      try {
        const db = getDatabase();
        const result = db.getFirstSync('SELECT * FROM notes WHERE id = ?', [id]) as any;
        if (result) {
          resolve({
            id: result.id,
            title: result.title,
            content: result.content,
            createdAt: new Date(result.createdAt),
            updatedAt: new Date(result.updatedAt),
            isPinned: Boolean(result.isPinned),
            colorTag: result.colorTag,
          });
        } else {
          resolve(null);
        }
      } catch (error) {
        console.error('Error getting note by ID:', error);
        reject(error);
      }
    });
  },

  // Create a new note
  createNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Promise<Note> => {
    return new Promise((resolve, reject) => {
      try {
        const db = getDatabase();
        const now = new Date().toISOString();
        const result = db.runSync(
          'INSERT INTO notes (title, content, createdAt, updatedAt, isPinned, colorTag) VALUES (?, ?, ?, ?, ?, ?)',
          [note.title, note.content, now, now, note.isPinned ? 1 : 0, note.colorTag]
        );

        const newNote: Note = {
          id: result.lastInsertRowId as number,
          title: note.title,
          content: note.content,
          createdAt: new Date(now),
          updatedAt: new Date(now),
          isPinned: note.isPinned,
          colorTag: note.colorTag,
        };
        resolve(newNote);
      } catch (error) {
        console.error('Error creating note:', error);
        reject(error);
      }
    });
  },

  // Update an existing note
  updateNote: (note: Note): Promise<Note> => {
    return new Promise((resolve, reject) => {
      try {
        const db = getDatabase();
        const now = new Date().toISOString();
        const result = db.runSync(
          'UPDATE notes SET title = ?, content = ?, updatedAt = ?, isPinned = ?, colorTag = ? WHERE id = ?',
          [note.title, note.content, now, note.isPinned ? 1 : 0, note.colorTag, note.id]
        );

        if (result.changes > 0) {
          resolve({
            ...note,
            updatedAt: new Date(now),
          });
        } else {
          reject(new Error('Note not found or not updated'));
        }
      } catch (error) {
        console.error('Error updating note:', error);
        reject(error);
      }
    });
  },

  // Delete a note
  deleteNote: (id: number): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      try {
        const db = getDatabase();
        const result = db.runSync('DELETE FROM notes WHERE id = ?', [id]);
        resolve(result.changes > 0);
      } catch (error) {
        console.error('Error deleting note:', error);
        reject(error);
      }
    });
  },

  // Search notes by title or content
  searchNotes: (query: string): Promise<Note[]> => {
    return new Promise((resolve, reject) => {
      try {
        const db = getDatabase();
        const result = db.getAllSync(
          `SELECT * FROM notes
           WHERE title LIKE ? OR content LIKE ?
           ORDER BY isPinned DESC, updatedAt DESC`,
          [`%${query}%`, `%${query}%`]
        ) as any[];

        const notes: Note[] = result.map((row: any) => ({
          id: row.id,
          title: row.title,
          content: row.content,
          createdAt: new Date(row.createdAt),
          updatedAt: new Date(row.updatedAt),
          isPinned: Boolean(row.isPinned),
          colorTag: row.colorTag,
        }));
        resolve(notes);
      } catch (error) {
        console.error('Error searching notes:', error);
        reject(error);
      }
    });
  },

  // Toggle pin status
  togglePin: (id: number): Promise<Note | null> => {
    return new Promise((resolve, reject) => {
      try {
        const db = getDatabase();
        // First get the current note
        const currentNote = db.getFirstSync('SELECT * FROM notes WHERE id = ?', [id]) as any;
        if (!currentNote) {
          resolve(null);
          return;
        }

        // Toggle the pin status
        const newPinStatus = currentNote.isPinned ? 0 : 1;
        const result = db.runSync('UPDATE notes SET isPinned = ? WHERE id = ?', [newPinStatus, id]);

        if (result.changes > 0) {
          resolve({
            id: currentNote.id,
            title: currentNote.title,
            content: currentNote.content,
            createdAt: new Date(currentNote.createdAt),
            updatedAt: new Date(),
            isPinned: !currentNote.isPinned,
            colorTag: currentNote.colorTag,
          });
        } else {
          resolve(null);
        }
      } catch (error) {
        console.error('Error toggling pin:', error);
        reject(error);
      }
    });
  },
};