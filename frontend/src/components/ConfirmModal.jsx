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
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50 p-4" onClick={onClose}>
      <div 
        className="glass rounded-2xl w-full max-w-md overflow-hidden flex flex-col" 
        role="alertdialog" 
        aria-modal="true" 
        aria-labelledby="confirm-modal-title" 
        aria-describedby="confirm-modal-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mb-2 animate-bounce">
            <AlertTriangle size={24} />
          </div>
          <h3 id="confirm-modal-title" className="text-lg font-bold text-slate-100">{title || 'Confirm Action'}</h3>
          <p id="confirm-modal-desc" className="text-slate-400 text-sm leading-relaxed">
            {message || 'Are you sure you want to proceed? This action cannot be undone.'}
          </p>
        </div>
        <div className="p-5 border-t border-dark-border bg-white/[0.01] flex items-center justify-end gap-3">
          <button 
            ref={cancelBtnRef}
            type="button" 
            className="btn btn-secondary" 
            onClick={onClose} 
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button 
            type="button" 
            className="btn btn-danger" 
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
