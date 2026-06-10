import { useState, useEffect, useCallback } from 'react';
import { getDatabase, notesDb, tasksDb, categoriesDb, type Note, type Task, type Category } from '../db/database';

export function useDatabase() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDatabase()
      .then(() => setIsReady(true))
      .catch((e) => setError(e.message));
  }, []);

  return { isReady, error };
}

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await notesDb.getAll();
      setNotes(data);
    } catch {
      // fallback - database may not be ready yet in browser dev mode
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const createNote = useCallback(async (title: string, content: string, color: string, category: string) => {
    await notesDb.create(title, content, color, category);
    await refresh();
  }, [refresh]);

  const updateNote = useCallback(async (id: number, title: string, content: string, color: string, category: string) => {
    await notesDb.update(id, title, content, color, category);
    await refresh();
  }, [refresh]);

  const deleteNote = useCallback(async (id: number) => {
    await notesDb.delete(id);
    await refresh();
  }, [refresh]);

  const togglePin = useCallback(async (id: number, isPinned: number) => {
    await notesDb.togglePin(id, isPinned);
    await refresh();
  }, [refresh]);

  return { notes, loading, refresh, createNote, updateNote, deleteNote, togglePin };
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await tasksDb.getAll();
      setTasks(data);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const createTask = useCallback(async (title: string, description: string, priority: 'low' | 'medium' | 'high', category: string, dueDate: string | null) => {
    await tasksDb.create(title, description, priority, category, dueDate);
    await refresh();
  }, [refresh]);

  const toggleComplete = useCallback(async (id: number, isCompleted: number) => {
    await tasksDb.toggleComplete(id, isCompleted);
    await refresh();
  }, [refresh]);

  const deleteTask = useCallback(async (id: number) => {
    await tasksDb.delete(id);
    await refresh();
  }, [refresh]);

  return { tasks, loading, refresh, createTask, toggleComplete, deleteTask };
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await categoriesDb.getAll();
      setCategories(data);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const createCategory = useCallback(async (name: string, color: string, icon: string) => {
    await categoriesDb.create(name, color, icon);
    await refresh();
  }, [refresh]);

  const deleteCategory = useCallback(async (id: number) => {
    await categoriesDb.delete(id);
    await refresh();
  }, [refresh]);

  return { categories, loading, createCategory, deleteCategory };
}
