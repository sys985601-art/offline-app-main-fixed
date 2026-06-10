import { AlertTriangle } from 'lucide-react';

export default function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6" dir="rtl">
      <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center">
        <AlertTriangle className="w-8 h-8 text-red-500" />
      </div>
      <h2 className="text-lg font-bold text-slate-800 mt-4">حدث خطأ</h2>
      <p className="text-sm text-slate-500 mt-1 text-center max-w-md">{message}</p>
      <p className="text-xs text-slate-400 mt-3">
        تأكد من تشغيل التطبيق عبر Tauri وليس المتصفح فقط
      </p>
    </div>
  );
}
