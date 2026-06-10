import { useState } from 'react';
import {
  Plus,
  Trash2,
  FolderOpen,
  X,
} from 'lucide-react';
import type { Category } from '../db/database';

interface CategoriesViewProps {
  categories: Category[];
  onCreate: (name: string, color: string, icon: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const PRESET_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
  '#8b5cf6', '#ec4899', '#06b6d4', '#6b7280',
  '#f97316', '#14b8a6', '#a855f7', '#84cc16',
];

export default function CategoriesView({
  categories,
  onCreate,
  onDelete,
}: CategoriesViewProps) {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#3b82f6');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleSave = async () => {
    if (!name.trim()) return;
    await onCreate(name, color, 'folder');
    setShowModal(false);
    setName('');
    setColor('#3b82f6');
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
      <div className="flex items-center gap-3 px-4 lg:px-6 pt-4 pb-2">
        <div className="flex-1">
          <h2 className="text-xl font-bold text-slate-800">التصنيفات</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {categories.length} تصنيف
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-1.5 text-sm"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">جديد</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 lg:px-6 pb-6">
        {categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <FolderOpen className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">لا توجد تصنيفات بعد</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="note-card p-4 flex items-center gap-3"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: cat.color + '18', color: cat.color }}
                >
                  <FolderOpen className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-slate-800 text-sm truncate">
                    {cat.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    أُضيف {new Date(cat.created_at).toLocaleDateString('ar-EG')}
                  </p>
                </div>
                <button
                  onClick={() => confirmDelete(cat.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 transition-colors shrink-0"
                >
                  <Trash2
                    className={`w-4 h-4 ${
                      deletingId === cat.id ? 'text-red-600' : 'text-slate-300'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} dir="rtl">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">تصنيف جديد</h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-600 mb-1.5 block">الاسم</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="اسم التصنيف..."
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 mb-1.5 block">اللون</label>
                <div className="flex gap-2 flex-wrap">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        color === c ? 'border-slate-800 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: color + '18', color }}
                >
                  <FolderOpen className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {name || 'معاينة'}
                </span>
              </div>
            </div>
            <div className="flex gap-2 p-5 border-t border-slate-100">
              <button onClick={handleSave} className="btn-primary flex-1">إنشاء</button>
              <button onClick={() => setShowModal(false)} className="btn-ghost flex-1">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
