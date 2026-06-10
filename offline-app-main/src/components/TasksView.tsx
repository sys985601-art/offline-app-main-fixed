import { useState } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Search,
  CheckSquare,
  X,
  Calendar,
  Flag,
} from 'lucide-react';
import type { Task, Category } from '../db/database';

interface TasksViewProps {
  tasks: Task[];
  categories: Category[];
  selectedCategory: string | null;
  onCreate: (title: string, desc: string, priority: 'low' | 'medium' | 'high', category: string, dueDate: string | null) => Promise<void>;
  onToggleComplete: (id: number, isCompleted: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const emptyForm = { title: '', description: '', priority: 'medium' as const, category: 'عام', dueDate: '' };

export default function TasksView({
  tasks,
  categories,
  selectedCategory,
  onCreate,
  onToggleComplete,
  onDelete,
}: TasksViewProps) {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const filtered = tasks.filter((t) => {
    const matchCat = !selectedCategory || t.category === selectedCategory;
    const matchSearch = !search || t.title.includes(search) || t.description.includes(search);
    const matchFilter =
      filter === 'all' ||
      (filter === 'active' && !t.is_completed) ||
      (filter === 'completed' && t.is_completed);
    return matchCat && matchSearch && matchFilter;
  });

  const active = filtered.filter((t) => !t.is_completed);
  const completed = filtered.filter((t) => t.is_completed);

  const handleSave = async () => {
    if (!form.title.trim()) return;
    await onCreate(
      form.title,
      form.description,
      form.priority,
      form.category,
      form.dueDate || null
    );
    setShowModal(false);
    setForm(emptyForm);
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

  const priorityLabel = { low: 'منخفض', medium: 'متوسط', high: 'مرتفع' };

  return (
    <div className="flex flex-col h-full" dir="rtl">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 lg:px-6 pt-4 pb-2 flex-wrap">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-slate-800">المهام</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {active.length} نشطة - {completed.length} مكتملة
          </p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="بحث..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pr-9 text-sm w-36 lg:w-48"
          />
        </div>
        <div className="flex bg-slate-100 rounded-lg p-0.5 text-xs">
          {(['all', 'active', 'completed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                filter === f
                  ? 'bg-white text-slate-800 shadow-sm font-medium'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {f === 'all' ? 'الكل' : f === 'active' ? 'نشطة' : 'مكتملة'}
            </button>
          ))}
        </div>
        <button onClick={() => { setForm({ ...emptyForm, category: selectedCategory || 'عام' }); setShowModal(true); }} className="btn-primary flex items-center gap-1.5 text-sm">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">جديد</span>
        </button>
      </div>

      {/* Tasks List */}
      <div className="flex-1 overflow-y-auto px-4 lg:px-6 pb-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <CheckSquare className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">لا توجد مهام بعد</p>
            <button
              onClick={() => { setForm(emptyForm); setShowModal(true); }}
              className="btn-primary mt-3 text-sm"
            >
              إنشاء مهمة
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((task) => (
              <div
                key={task.id}
                className={`task-item ${task.is_completed ? 'opacity-60' : ''}`}
              >
                <button
                  onClick={() => onToggleComplete(task.id, task.is_completed)}
                  className="shrink-0"
                >
                  {task.is_completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 hover:text-primary-400" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium ${
                      task.is_completed
                        ? 'line-through text-slate-400'
                        : 'text-slate-800'
                    }`}
                  >
                    {task.title}
                  </p>
                  {task.description && (
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {task.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className={`badge priority-${task.priority}`}>
                      <Flag className="w-2.5 h-2.5 ml-0.5" />
                      {priorityLabel[task.priority]}
                    </span>
                    <span className="badge bg-slate-100 text-slate-600">
                      {task.category}
                    </span>
                    {task.due_date && (
                      <span className="badge bg-blue-50 text-blue-600">
                        <Calendar className="w-2.5 h-2.5 ml-0.5" />
                        {new Date(task.due_date).toLocaleDateString('ar-EG')}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => confirmDelete(task.id)}
                  className="shrink-0 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2
                    className={`w-4 h-4 ${
                      deletingId === task.id ? 'text-red-600' : 'text-slate-300 hover:text-red-400'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} dir="rtl">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">مهمة جديدة</h3>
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
                  placeholder="عنوان المهمة..."
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 mb-1.5 block">الوصف</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field min-h-[80px] resize-y"
                  placeholder="وصف اختياري..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-slate-600 mb-1.5 block">الأولوية</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as 'low' | 'medium' | 'high' })}
                    className="input-field"
                  >
                    <option value="low">منخفض</option>
                    <option value="medium">متوسط</option>
                    <option value="high">مرتفع</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600 mb-1.5 block">التصنيف</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 mb-1.5 block">تاريخ الاستحقاق</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="input-field"
                />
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
