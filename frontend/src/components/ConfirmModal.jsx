import React, { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message, isSubmitting }) {
  const cancelBtnRef = useRef(null);

  // Close modal on Escape key press, focus cancel button on mount
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    
    // Auto-focus the cancel button when modal opens
    if (cancelBtnRef.current) {
      cancelBtnRef.current.focus();
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-md z-50 p-4" onClick={onClose}>
      <div 
        className="glass rounded-2xl w-full max-w-md overflow-hidden flex flex-col border border-white/[0.08] shadow-2xl transition-all duration-300 transform scale-100" 
        role="alertdialog" 
        aria-modal="true" 
        aria-labelledby="confirm-modal-title" 
        aria-describedby="confirm-modal-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 flex flex-col items-center text-center gap-3.5">
          <div className="w-14 h-14 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mb-1 animate-pulse border border-rose-500/20">
            <AlertTriangle size={24} />
          </div>
          <h3 id="confirm-modal-title" className="text-base font-extrabold text-slate-100 uppercase tracking-wider">{title || 'Confirm Action'}</h3>
          <p id="confirm-modal-desc" className="text-slate-400 text-sm leading-relaxed">
            {message || 'Are you sure you want to proceed? This action cannot be undone.'}
          </p>
        </div>
        <div className="p-6 border-t border-white/[0.06] bg-white/[0.02] flex items-center justify-end gap-3">
          <button 
            ref={cancelBtnRef}
            type="button" 
            className="btn btn-secondary h-[42px] px-4 font-bold text-xs" 
            onClick={onClose} 
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button 
            type="button" 
            className="btn btn-danger h-[42px] px-5 font-bold text-xs" 
            onClick={onConfirm} 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Deleting...' : 'Delete Creator'}
          </button>
        </div>
      </div>
    </div>
  );
}
