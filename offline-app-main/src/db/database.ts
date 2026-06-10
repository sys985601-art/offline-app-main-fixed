import Database from '@tauri-apps/plugin-sql';

let db: Database | null = null;

export async function getDatabase(): Promise<Database> {
  if (db) return db;

  db = await Database.load('sqlite:appdata.db');
  await initializeTables(db);
  return db;
}

async function initializeTables(database: Database): Promise<void> {
  await database.execute(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      color TEXT NOT NULL DEFAULT '#ffffff',
      category TEXT NOT NULL DEFAULT 'عام',
      is_pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      color TEXT NOT NULL DEFAULT '#3b82f6',
      icon TEXT NOT NULL DEFAULT 'folder',
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      is_completed INTEGER NOT NULL DEFAULT 0,
      priority TEXT NOT NULL DEFAULT 'medium',
      due_date TEXT,
      category TEXT NOT NULL DEFAULT 'عام',
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    )
  `);

  const count: { count: number }[] = await database.select(
    "SELECT COUNT(*) as count FROM categories"
  );

  if (count[0].count === 0) {
    await database.execute(`
      INSERT INTO categories (name, color, icon) VALUES
        ('عام', '#6b7280', 'folder'),
        ('عمل', '#3b82f6', 'briefcase'),
        ('شخصي', '#10b981', 'user'),
        ('مهم', '#ef4444', 'alert-circle'),
        ('أفكار', '#f59e0b', 'lightbulb')
    `);
  }
}

export interface Note {
  id: number;
  title: string;
  content: string;
  color: string;
  category: string;
  is_pinned: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  color: string;
  icon: string;
  created_at: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  is_completed: number;
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  category: string;
  created_at: string;
  updated_at: string;
}

export const notesDb = {
  async getAll(): Promise<Note[]> {
    const database = await getDatabase();
    return database.select<Note[]>(
      'SELECT * FROM notes ORDER BY is_pinned DESC, updated_at DESC'
    );
  },

  async create(title: string, content: string, color = '#ffffff', category = 'عام'): Promise<void> {
    const database = await getDatabase();
    await database.execute(
      'INSERT INTO notes (title, content, color, category) VALUES ($1, $2, $3, $4)',
      [title, content, color, category]
    );
  },

  async update(id: number, title: string, content: string, color: string, category: string): Promise<void> {
    const database = await getDatabase();
    await database.execute(
      'UPDATE notes SET title = $1, content = $2, color = $3, category = $4, updated_at = datetime(\'now\', \'localtime\') WHERE id = $5',
      [title, content, color, category, id]
    );
  },

  async delete(id: number): Promise<void> {
    const database = await getDatabase();
    await database.execute('DELETE FROM notes WHERE id = $1', [id]);
  },

  async togglePin(id: number, isPinned: number): Promise<void> {
    const database = await getDatabase();
    await database.execute(
      'UPDATE notes SET is_pinned = $1, updated_at = datetime(\'now\', \'localtime\') WHERE id = $2',
      [isPinned ? 0 : 1, id]
    );
  },
};

export const categoriesDb = {
  async getAll(): Promise<Category[]> {
    const database = await getDatabase();
    return database.select<Category[]>('SELECT * FROM categories ORDER BY name');
  },

  async create(name: string, color = '#3b82f6', icon = 'folder'): Promise<void> {
    const database = await getDatabase();
    await database.execute(
      'INSERT INTO categories (name, color, icon) VALUES ($1, $2, $3)',
      [name, color, icon]
    );
  },

  async delete(id: number): Promise<void> {
    const database = await getDatabase();
    await database.execute('DELETE FROM categories WHERE id = $1', [id]);
  },
};

export const tasksDb = {
  async getAll(): Promise<Task[]> {
    const database = await getDatabase();
    return database.select<Task[]>(
      'SELECT * FROM tasks ORDER BY is_completed ASC, created_at DESC'
    );
  },

  async create(title: string, description = '', priority: 'medium' | 'low' | 'high' = 'medium', category = 'عام', dueDate: string | null = null): Promise<void> {
    const database = await getDatabase();
    await database.execute(
      'INSERT INTO tasks (title, description, priority, category, due_date) VALUES ($1, $2, $3, $4, $5)',
      [title, description, priority, category, dueDate]
    );
  },

  async toggleComplete(id: number, isCompleted: number): Promise<void> {
    const database = await getDatabase();
    await database.execute(
      'UPDATE tasks SET is_completed = $1, updated_at = datetime(\'now\', \'localtime\') WHERE id = $2',
      [isCompleted ? 0 : 1, id]
    );
  },

  async delete(id: number): Promise<void> {
    const database = await getDatabase();
    await database.execute('DELETE FROM tasks WHERE id = $1', [id]);
  },
};
