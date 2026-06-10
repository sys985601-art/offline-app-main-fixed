import { useState } from 'react';
import {
  Plus,
  Pin,
  PinOff,
  Trash2,
  Edit3,
  Search,
  StickyNote,
  X,
} from 'lucide-react';
import type { Note, Category } from '../db/database';

interface NotesViewProps {
  notes: Note[];
  categories: Category[];
  selectedCategory: string | null;
  onCreate: (title: string, content: string, color: string, category: string) => Promise<void>;
  onUpdate: (id: number, title: string, content: string, color: string, category: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onTogglePin: (id: number, isPinned: number) => Promise<void>;
}

const NOTE_COLORS = [
  '#ffffff', '#fef3c7', '#dcfce7', '#dbeafe',
  '#fce7f3', '#f3e8ff', '#fed7aa', '#e0f2fe',
];

const emptyNote = { title: '', content: '', color: '#ffffff', category: 'عام' };

export default function NotesView({
  notes,
  categories,
  selectedCategory,
  onCreate,
  onUpdate,
  onDelete,
  onTogglePin,
}: NotesViewProps) {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [form, setForm] = useState(emptyNote);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const filtered = notes.filter((n) => {
    const matchCat = !selectedCategory || n.category === selectedCategory;
    const matchSearch =
      !search ||
      n.title.includes(search) ||
      n.content.includes(search);
    return matchCat && matchSearch;
  });

  const pinned = filtered.filter((n) => n.is_pinned);
  const unpinned = filtered.filter((n) => !n.is_pinned);

  const openCreate = () => {
    setForm({ ...emptyNote, category: selectedCategory || 'عام' });
    setEditingNote(null);
    setShowModal(true);
  };

  const openEdit = (note: Note) => {
    setForm({
      title: note.title,
      content: note.content,
      color: note.color,
      category: note.category,
    });
    setEditingNote(note);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    if (editingNote) {
      await onUpdate(editingNote.id, form.title, form.content, form.color, form.category);
    } else {
      await onCreate(form.title, form.content, form.color, form.category);
    }
    setShowModal(false);
    setEditingNote(null);
    setForm(emptyNote);
  };

  const confirmDelete = async (id: number) => {
    if (deletingId === id) {
      await onDelete(id);
      setDeletingId(null);
    } else {
      setDeletingId(id);
      setTimeout(() => setDeletingId(null), 3000);
    }
  };

  return (
    <div className="flex flex-col h-full" dir="rtl">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 lg:px-6 pt-4 pb-2">
        <div className="flex-1">
          <h2 className="text-xl font-bold text-slate-800">الملاحظات</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {filtered.length} ملاحظة
          </p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="بحث..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pr-9 text-sm w-40 lg:w-56"
          />
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-1.5 text-sm">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">جديد</span>
        </button>
      </div>

      {/* Notes Grid */}
      <div className="flex-1 overflow-y-auto px-4 lg:px-6 pb-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <StickyNote className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">لا توجد ملاحظات بعد</p>
            <button onClick={openCreate} className="btn-primary mt-3 text-sm">
              إنشاء ملاحظة
            </button>
          </div>
        ) : (
          <>
            {pinned.length > 0 && (
              <section className="mb-4">
                <h3 className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
                  <Pin className="w-3 h-3" /> مثبتة
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                  {pinned.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      deletingId={deletingId}
                      onEdit={openEdit}
                      onDelete={confirmDelete}
                      onTogglePin={onTogglePin}
                    />
                  ))}
                </div>
              </section>
            )}
            {unpinned.length > 0 && (
              <section>
                {pinned.length > 0 && (
                  <h3 className="text-xs font-semibold text-slate-400 mb-2">أخرى</h3>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                  {unpinned.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      deletingId={deletingId}
                      onEdit={openEdit}
                      onDelete={confirmDelete}
                      onTogglePin={onTogglePin}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} dir="rtl">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">
                {editingNote ? 'تعديل ملاحظة' : 'ملاحظة جديدة'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-600 mb-1.5 block">العنوان</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                  placeholder="عنوان الملاحظة..."
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 mb-1.5 block">المحتوى</label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="input-field min-h-[120px] resize-y"
                  placeholder="اكتب ملاحظتك هنا..."
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 mb-1.5 block">اللون</label>
                <div className="flex gap-2 flex-wrap">
                  {NOTE_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => setForm({ ...form, color })}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        form.color === color ? 'border-primary-500 scale-110' : 'border-slate-200'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 mb-1.5 block">التصنيف</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2 p-5 border-t border-slate-100">
              <button onClick={handleSave} className="btn-primary flex-1">
                {editingNote ? 'حفظ التعديلات' : 'إنشاء'}
              </button>
              <button onClick={() => setShowModal(false)} className="btn-ghost flex-1">
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NoteCard({
  note,
  deletingId,
  onEdit,
  onDelete,
  onTogglePin,
}: {
  note: Note;
  deletingId: number | null;
  onEdit: (n: Note) => void;
  onDelete: (id: number) => void;
  onTogglePin: (id: number, p: number) => Promise<void>;
}) {
  return (
    <div
      className="note-card p-4 group"
      style={{ borderRightColor: note.color !== '#ffffff' ? note.color : undefined, borderRightWidth: note.color !== '#ffffff' ? '3px' : undefined }}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-semibold text-slate-800 text-sm leading-snug flex-1">{note.title}</h4>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onTogglePin(note.id, note.is_pinned)}
            className="p-1 rounded hover:bg-slate-100"
            title={note.is_pinned ? 'إلغاء التثبيت' : 'تثبيت'}
          >
            {note.is_pinned ? (
              <PinOff className="w-3.5 h-3.5 text-primary-500" />
            ) : (
              <Pin className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>
          <button onClick={() => onEdit(note)} className="p-1 rounded hover:bg-slate-100">
            <Edit3 className="w-3.5 h-3.5 text-slate-400" />
          </button>
          <button
            onClick={() => onDelete(note.id)}
            className="p-1 rounded hover:bg-red-50"
          >
            <Trash2
              className={`w-3.5 h-3.5 ${
                deletingId === note.id ? 'text-red-600' : 'text-slate-400'
              }`}
            />
          </button>
        </div>
      </div>
      {note.content && (
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-4 whitespace-pre-wrap">
          {note.content}
        </p>
      )}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-50">
        <span className="badge bg-slate-100 text-slate-600">{note.category}</span>
        <span className="text-[10px] text-slate-400">
          {new Date(note.updated_at).toLocaleDateString('ar-EG')}
        </span>
      </div>
    </div>
  );
}
