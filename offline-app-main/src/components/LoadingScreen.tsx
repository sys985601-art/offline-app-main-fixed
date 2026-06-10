import { Sparkles } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center" dir="rtl">
      <div className="relative">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg animate-pulse">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
      </div>
      <h2 className="text-lg font-bold text-slate-800 mt-4">Artful UI Maker</h2>
      <p className="text-sm text-slate-400 mt-1">جاري تهيئة قاعدة البيانات...</p>
      <div className="mt-4 w-48 h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div className="h-full bg-primary-500 rounded-full animate-[loading_1.5s_ease-in-out_infinite]" />
      </div>
      <style>{`
        @keyframes loading {
          0% { width: 0%; }
          50% { width: 70%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
}
