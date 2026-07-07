import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const INITIAL_FORM_STATE = {
  name: '',
  email: '',
  niche: '',
  followerCount: '',
  engagementRate: '',
  status: 'active',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CreatorDrawer({ isOpen, onClose, onSubmit, creator, isSubmitting }) {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState({});
  const nameInputRef = useRef(null);

  // Close drawer on Escape key press, focus name input on open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Auto-focus first field
    if (nameInputRef.current) {
      const timer = setTimeout(() => {
        nameInputRef.current?.focus();
      }, 100);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Synchronize form state when creator changes or drawer opens
  useEffect(() => {
    if (creator) {
      setFormData({
        name: creator.name || '',
        email: creator.email || '',
        niche: creator.niche || '',
        followerCount: creator.followerCount !== undefined ? String(creator.followerCount) : '',
        engagementRate: creator.engagementRate !== undefined ? String(creator.engagementRate) : '',
        status: creator.status || 'active',
      });
    } else {
      setFormData(INITIAL_FORM_STATE);
    }
    setErrors({});
  }, [creator, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error message when user edits
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleStatusChange = (statusVal) => {
    setFormData((prev) => ({ ...prev, status: statusVal }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.niche) {
      newErrors.niche = 'Please select a niche category.';
    }

    if (formData.followerCount !== '') {
      const followers = Number(formData.followerCount);
      if (isNaN(followers) || followers < 0 || !Number.isInteger(followers)) {
        newErrors.followerCount = 'Followers count must be a non-negative whole number.';
      }
    }

    if (formData.engagementRate !== '') {
      const engagement = Number(formData.engagementRate);
      if (isNaN(engagement) || engagement < 0 || engagement > 100) {
        newErrors.engagementRate = 'Engagement rate must be a percentage between 0 and 100.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const submittedData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      niche: formData.niche,
      followerCount: formData.followerCount === '' ? 0 : Number(formData.followerCount),
      engagementRate: formData.engagementRate === '' ? 0.0 : Number(Number(formData.engagementRate).toFixed(1)),
      status: formData.status,
    };

    onSubmit(submittedData);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300" onClick={onClose} />

      {/* Slide-out Drawer */}
      <div 
        className="fixed top-0 right-0 h-full w-[460px] max-w-full bg-gradient-to-b from-[#111928] to-[#0a0e1a] border-l border-white/[0.08] shadow-2xl z-50 flex flex-col transition-all duration-300 transform translate-x-0"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06] bg-white/[0.01]">
          <h2 id="drawer-title" className="text-base font-bold text-slate-100 uppercase tracking-wider">{creator ? 'Edit Creator Profile' : 'Register New Creator'}</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close drawer">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col h-[calc(100%-69px)]">
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
            {/* Full Name */}
            <div className="form-group">
              <label htmlFor="name" className="form-label">Full Name</label>
              <input
                ref={nameInputRef}
                type="text"
                id="name"
                name="name"
                className={`form-input ${errors.name ? 'form-input-error' : ''}`}
                placeholder="e.g. Sarah Jenkins"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && <span className="form-error-msg">{errors.name}</span>}
            </div>

            {/* Email Address */}
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email Address</label>
              <input
                type="text"
                id="email"
                name="email"
                className={`form-input ${errors.email ? 'form-input-error' : ''}`}
                placeholder="e.g. sarah.j@example.com"
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && <span className="form-error-msg">{errors.email}</span>}
            </div>

            {/* Niche Category */}
            <div className="form-group">
              <label htmlFor="niche" className="form-label">Niche Category</label>
              <select
                id="niche"
                name="niche"
                className={`form-input ${errors.niche ? 'form-input-error' : ''}`}
                value={formData.niche}
                onChange={handleChange}
              >
                <option value="">Select a Category</option>
                <option value="beauty">Beauty</option>
                <option value="fitness">Fitness</option>
                <option value="travel">Travel</option>
                <option value="food">Food</option>
                <option value="tech">Tech</option>
                <option value="fashion">Fashion</option>
              </select>
              {errors.niche && <span className="form-error-msg">{errors.niche}</span>}
            </div>

            {/* Followers & Engagement (Row) */}
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label htmlFor="followerCount" className="form-label">Followers Count</label>
                <input
                  type="number"
                  id="followerCount"
                  name="followerCount"
                  className={`form-input ${errors.followerCount ? 'form-input-error' : ''}`}
                  placeholder="e.g. 150000"
                  min="0"
                  value={formData.followerCount}
                  onChange={handleChange}
                />
                {errors.followerCount && <span className="form-error-msg">{errors.followerCount}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="engagementRate" className="form-label">Engagement (%)</label>
                <input
                  type="number"
                  id="engagementRate"
                  name="engagementRate"
                  className={`form-input ${errors.engagementRate ? 'form-input-error' : ''}`}
                  placeholder="e.g. 4.8"
                  step="0.1"
                  min="0"
                  max="100"
                  value={formData.engagementRate}
                  onChange={handleChange}
                />
                {errors.engagementRate && <span className="form-error-msg">{errors.engagementRate}</span>}
              </div>
            </div>

            {/* Status Select Toggle */}
            <div className="form-group">
              <label className="form-label">Roster Status</label>
              <div className="relative flex p-1 bg-[#0a0f19] border border-white/[0.06] rounded-xl select-none w-full">
                <button
                  type="button"
                  onClick={() => handleStatusChange('active')}
                  className={`flex-1 py-2.5 px-4 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 ${formData.status === 'active' ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/15 border border-emerald-500/30 text-emerald-400 shadow-md shadow-emerald-500/5' : 'text-slate-400 hover:text-slate-200 border border-transparent'}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${formData.status === 'active' ? 'bg-emerald-400 pulse-active' : 'bg-slate-400'}`} />
                  Active
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange('inactive')}
                  className={`flex-1 py-2.5 px-4 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 ${formData.status === 'inactive' ? 'bg-white/5 border border-white/10 text-slate-200 shadow-md' : 'text-slate-400 hover:text-slate-200 border border-transparent'}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${formData.status === 'inactive' ? 'bg-slate-400' : 'bg-slate-500'}`} />
                  Inactive
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-white/[0.06] bg-white/[0.02] flex items-center justify-end gap-3">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving changes...' : creator ? 'Save Profile' : 'Add Creator'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
