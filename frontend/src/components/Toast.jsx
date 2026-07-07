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
    <div className={`glass flex items-start gap-3.5 p-4 rounded-xl shadow-2xl relative border-l-4 transition-all duration-300 transform translate-y-0 ${type === 'success' ? 'border-l-emerald-500 bg-[#0e1724]/95' : 'border-l-rose-500 bg-[#16111f]/95'}`}>
      <Icon className={`mt-0.5 shrink-0 ${type === 'success' ? 'text-emerald-400' : 'text-rose-400'}`} size={18} />
      <div className="flex flex-col gap-0.5 flex-1 pr-6">
        <span className="font-bold text-sm text-slate-100">{title}</span>
        {message && <span className="text-xs text-slate-400 leading-normal">{message}</span>}
      </div>
      <button type="button" className="absolute top-3.5 right-3.5 text-slate-400 hover:text-white transition-colors duration-150" onClick={() => onClose(id)}>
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
