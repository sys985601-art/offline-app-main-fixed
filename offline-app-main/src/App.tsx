import { useState } from 'react';
import Sidebar from './components/Sidebar';
import NotesView from './components/NotesView';
import TasksView from './components/TasksView';
import CategoriesView from './components/CategoriesView';
import LoadingScreen from './components/LoadingScreen';
import ErrorScreen from './components/ErrorScreen';
import { useDatabase, useNotes, useTasks, useCategories } from './hooks/useDatabase';

type ViewType = 'notes' | 'tasks' | 'categories';

function App() {
  const { isReady, error } = useDatabase();
  const { notes, createNote, updateNote, deleteNote, togglePin } = useNotes();
  const { tasks, createTask, toggleComplete, deleteTask } = useTasks();
  const { categories, createCategory, deleteCategory } = useCategories();

  const [currentView, setCurrentView] = useState<ViewType>('notes');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  if (error) return <ErrorScreen message={error} />;
  if (!isReady) return <LoadingScreen />;

  return (
    <div className="flex min-h-screen lg:h-screen bg-slate-50">
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
        onAddCategory={() => setCurrentView('categories')}
      />
      <main className="flex-1 min-w-0 lg:pt-0 pt-12">
        {currentView === 'notes' && (
          <NotesView
            notes={notes}
            categories={categories}
            selectedCategory={selectedCategory}
            onCreate={createNote}
            onUpdate={updateNote}
            onDelete={deleteNote}
            onTogglePin={togglePin}
          />
        )}
        {currentView === 'tasks' && (
          <TasksView
            tasks={tasks}
            categories={categories}
            selectedCategory={selectedCategory}
            onCreate={createTask}
            onToggleComplete={toggleComplete}
            onDelete={deleteTask}
          />
        )}
        {currentView === 'categories' && (
          <CategoriesView
            categories={categories}
            onCreate={createCategory}
            onDelete={deleteCategory}
          />
        )}
      </main>
    </div>
  );
}

export default App;
