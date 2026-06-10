import { useState } from 'react';
import {
  StickyNote,
  CheckSquare,
  FolderOpen,
  Plus,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import type { Category } from '../db/database';

type ViewType = 'notes' | 'tasks' | 'categories';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  categories: Category[];
  selectedCategory: string | null;
  onCategorySelect: (category: string | null) => void;
  onAddCategory: () => void;
}

const viewItems: { key: ViewType; label: string; icon: typeof StickyNote }[] = [
  { key: 'notes', label: 'الملاحظات', icon: StickyNote },
  { key: 'tasks', label: 'المهام', icon: CheckSquare },
  { key: 'categories', label: 'التصنيفات', icon: FolderOpen },
];

export default function Sidebar({
  currentView,
  onViewChange,
  categories,
  selectedCategory,
  onCategorySelect,
  onAddCategory,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full" dir="rtl">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-slate-100">
        <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-sm">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800">Artful UI</h1>
          <p className="text-[11px] text-slate-400 -mt-0.5">محلي وآمن</p>
        </div>
        <button
          className="mr-auto lg:hidden p-1 rounded-lg hover:bg-slate-100"
          onClick={() => setMobileOpen(false)}
        >
          <X className="w-5 h-5 text-slate-500" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="px-3 pt-4 space-y-1">
        {viewItems.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => {
              onViewChange(key);
              setMobileOpen(false);
            }}
            className={`sidebar-item w-full ${currentView === key ? 'sidebar-item-active' : ''}`}
          >
            <Icon className="w-[18px] h-[18px]" />
            <span className="text-sm font-medium">{label}</span>
          </button>
        ))}
      </nav>

      {/* Categories */}
      <div className="px-3 pt-6">
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">التصنيفات</span>
          <button
            onClick={onAddCategory}
            className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-0.5">
          <button
            onClick={() => {
              onCategorySelect(null);
              setMobileOpen(false);
            }}
            className={`sidebar-item w-full ${!selectedCategory ? 'sidebar-item-active' : ''}`}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-slate-400" />
            <span className="text-sm">الكل</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                onCategorySelect(cat.name);
                setMobileOpen(false);
              }}
              className={`sidebar-item w-full ${selectedCategory === cat.name ? 'sidebar-item-active' : ''}`}
            >
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              <span className="text-sm">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto px-4 py-4 border-t border-slate-100">
        <p className="text-[11px] text-slate-400 text-center">
          البيانات مخزنة محلياً على جهازك
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle button */}
      <button
        className="lg:hidden fixed top-3 right-3 z-40 p-2 bg-white rounded-xl shadow-md border border-slate-100"
        onClick={() => setMobileOpen(true)}
      >
        <Menu className="w-5 h-5 text-slate-600" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`lg:hidden fixed top-0 right-0 bottom-0 w-64 bg-white z-50 shadow-xl transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 bg-white border-l border-slate-100 flex-col h-screen sticky top-0">
        {sidebarContent}
      </aside>
    </>
  );
}
