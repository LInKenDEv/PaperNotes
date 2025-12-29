import { create } from 'zustand';

export interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  isPinned: boolean;
  colorTag: string;
}

import { notesService } from '../db/notes.service';

// Export theme store
export { useThemeStore } from './themeStore';

interface NotesStore {
  notes: Note[];
  loading: boolean;
  error: string | null;
  fetchNotes: () => Promise<void>;
  createNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateNote: (note: Note) => Promise<void>;
  deleteNote: (id: number) => Promise<void>;
  togglePin: (id: number) => Promise<void>;
  searchNotes: (query: string) => Promise<Note[]>;
  getNoteById: (id: number) => Promise<Note | null>;
}

export const useNotesStore = create<NotesStore>((set, get) => ({
  notes: [],
  loading: false,
  error: null,

  fetchNotes: async () => {
    set({ loading: true, error: null });
    try {
      const notes = await notesService.getAllNotes();
      set({ notes, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createNote: async (note) => {
    set({ loading: true, error: null });
    try {
      const newNote = await notesService.createNote(note);
      set((state) => ({ notes: [newNote, ...state.notes], loading: false }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  updateNote: async (note) => {
    set({ loading: true, error: null });
    try {
      const updatedNote = await notesService.updateNote(note);
      set((state) => ({
        notes: state.notes.map(n => n.id === updatedNote.id ? updatedNote : n),
        loading: false
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  deleteNote: async (id) => {
    set({ loading: true, error: null });
    try {
      const success = await notesService.deleteNote(id);
      if (success) {
        set((state) => ({
          notes: state.notes.filter(note => note.id !== id),
          loading: false
        }));
      } else {
        set({ error: 'Failed to delete note', loading: false });
      }
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  togglePin: async (id) => {
    set({ loading: true, error: null });
    try {
      const updatedNote = await notesService.togglePin(id);
      if (updatedNote) {
        set((state) => ({
          notes: state.notes.map(note =>
            note.id === updatedNote.id ? updatedNote : note
          ),
          loading: false
        }));
      } else {
        set({ error: 'Failed to toggle pin status', loading: false });
      }
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  searchNotes: async (query) => {
    set({ loading: true, error: null });
    try {
      const results = await notesService.searchNotes(query);
      set({ loading: false });
      return results;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      return [];
    }
  },

  getNoteById: async (id) => {
    try {
      return await notesService.getNoteById(id);
    } catch (error) {
      set({ error: (error as Error).message });
      return null;
    }
  }
}));