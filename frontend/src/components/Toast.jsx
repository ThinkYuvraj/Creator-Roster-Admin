import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

function ToastItem({ toast, onClose }) {
  const { id, title, message, type = 'success', duration = 3000 } = toast;

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const Icon = type === 'success' ? CheckCircle : AlertCircle;

  return (
    <div className={`glass flex items-start gap-3.5 p-4 rounded-xl shadow-2xl relative border border-white/[0.08] border-l-4 transition-all duration-300 transform translate-y-0 ${type === 'success' ? 'border-l-emerald-500 bg-[#0c1622]/98 shadow-emerald-950/20' : 'border-l-rose-500 bg-[#170f1a]/98 shadow-rose-950/20'}`}>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
        <Icon size={16} />
      </div>
      <div className="flex flex-col gap-0.5 flex-1 pr-6 pt-0.5">
        <span className="font-bold text-xs uppercase tracking-wider text-slate-100">{title}</span>
        {message && <span className="text-xs text-slate-400 leading-relaxed font-medium">{message}</span>}
      </div>
      <button type="button" className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors duration-150" onClick={() => onClose(id)}>
        <X size={14} />
      </button>
    </div>
  );
}

export default function Toast({ toasts = [], onCloseToast }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50 max-w-sm w-full px-4">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={onCloseToast} />
      ))}
    </div>
  );
}
