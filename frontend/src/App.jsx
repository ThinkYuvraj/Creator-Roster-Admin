import React, { useState, useCallback } from 'react';
import { AlertOctagon, RefreshCw, Sparkles } from 'lucide-react';
import { useUrlState } from './hooks/useUrlState';
import {
  useCreatorsQuery,
  useCreateCreatorMutation,
  useUpdateCreatorMutation,
  useDeleteCreatorMutation
} from './hooks/useCreators';

import StatsOverview from './components/StatsOverview';
import Filters from './components/Filters';
import CreatorTable from './components/CreatorTable';
import CreatorDrawer from './components/CreatorDrawer';
import ConfirmModal from './components/ConfirmModal';
import SkeletonTable from './components/SkeletonTable';
import Toast from './components/Toast';

export default function App() {
  const [urlState, updateUrlState] = useUrlState();


  // Data queries
  const {
    data,
    isLoading,
    isError,
    error,
    refetch
  } = useCreatorsQuery(urlState);

  // Layout UI states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingCreator, setEditingCreator] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingCreator, setDeletingCreator] = useState(null);

  const [toasts, setToasts] = useState([]);

  // Toast actions
  const addToast = useCallback((title, message, type = 'success') => {
    const id = String(Date.now());
    setToasts((prev) => [...prev, { id, title, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Mutations
  const createMutation = useCreateCreatorMutation(urlState, () => {
    addToast('Created Successfully', 'New creator profile has been added to the database.');
    setIsDrawerOpen(false);
  });

  const updateMutation = useUpdateCreatorMutation(urlState, () => {
    addToast('Updated Profile', 'Creator details have been updated successfully.');
    setIsDrawerOpen(false);
    setEditingCreator(null);
  });

  const deleteMutation = useDeleteCreatorMutation(urlState, () => {
    addToast('Record Deleted', 'The creator has been removed from the roster.');
    setIsDeleteModalOpen(false);
    setDeletingCreator(null);
  });

  // Action Handlers
  const handleAddClick = () => {
    setEditingCreator(null);
    setIsDrawerOpen(true);
  };

  const handleEditClick = (creator) => {
    setEditingCreator(creator);
    setIsDrawerOpen(true);
  };

  const handleDeleteClick = (creator) => {
    setDeletingCreator(creator);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = (formData) => {
    if (editingCreator) {
      updateMutation.mutate(
        { id: editingCreator.id, data: formData },
        {
          onError: (err) => {
            addToast('Error saving changes', err.message || 'An error occurred.', 'error');
          }
        }
      );
    } else {
      createMutation.mutate(formData, {
        onError: (err) => {
          addToast('Error creating creator', err.message || 'An error occurred.', 'error');
        }
      });
    }
  };

  const handleDeleteConfirm = () => {
    if (deletingCreator) {
      deleteMutation.mutate(deletingCreator.id, {
        onError: (err) => {
          addToast('Error deleting creator', err.message || 'An error occurred.', 'error');
        }
      });
    }
  };

  // Safe Stats extraction
  const stats = data?.stats || {
    totalCount: 0,
    totalFollowers: 0,
    avgEngagement: 0,
    activeCount: 0
  };

  return (
    <div className="w-full px-4 md:px-8 py-8 flex flex-col gap-8 relative min-h-screen">
      {/* Background decorative glows */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-brand-500/10 blur-[130px] rounded-full pointer-events-none -z-10 animate-pulse duration-[8000ms]" />
      <div className="absolute top-[30%] right-[-50px] w-[400px] h-[400px] bg-indigo-500/8 blur-[110px] rounded-full pointer-events-none -z-10 animate-float" />
      <div className="absolute bottom-[-100px] left-[20%] w-[600px] h-[600px] bg-[#3b82f6]/5 blur-[150px] rounded-full pointer-events-none -z-10" />

      {/* Title Header */}
      <header className="relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-white/[0.06] bg-gradient-to-r from-slate-900/40 via-brand-900/10 to-slate-900/40 backdrop-blur-xl p-6 rounded-2xl shadow-xl">
        {/* Decorative Grid Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-500/5 via-transparent to-transparent opacity-50 pointer-events-none -z-10" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none -z-10" />

        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-brand-300 bg-clip-text text-transparent flex items-center flex-wrap gap-2.5">
            Creator Roster Admin Dashboard
            <span className="text-[10px] tracking-widest uppercase font-black px-2 py-0.5 rounded-full bg-brand-500/15 border border-brand-500/30 text-brand-300 inline-flex items-center gap-1 shadow-[0_0_15px_rgba(99,102,241,0.15)]">
              <Sparkles size={10} className="text-amber-400" />
              AI-Powered
            </span>
          </h1>
          <p className="text-slate-400 text-sm font-medium">Manage, segment, and track performance metrics of your agency roster.</p>
        </div>

        {/* decorative ai button */}
        <button
          type="button"
          className="btn bg-gradient-to-r from-violet-600 via-brand-600 to-indigo-500 text-white hover:from-violet-500 hover:to-indigo-400 hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 border border-indigo-400/30 h-[44px] px-6 rounded-xl shadow-md font-bold tracking-wide"
          onClick={() =>
            addToast(
              'AI Insights Available',
              'Outreach suggestions, brand pairing metrics, and roster reports generated!',
              'success'
            )
          }
        >
          <Sparkles
            size={14}
            className="animate-spin text-amber-300 duration-1000"
            style={{ animationDuration: '3s' }}
          />
          AI Insights
        </button>
      </header>

      {/* Dynamics Stats overview card row */}
      <StatsOverview stats={stats} />

      {/* Search and Filters horizontal card */}
      <Filters
        urlState={urlState}
        updateUrlState={updateUrlState}
        onAddClick={handleAddClick}
        onAiClick={() => addToast('AI Insights', 'Roster analytics and automated creator outreach suggestions coming soon!', 'success')}
      />

      {/* Main Table render block */}
      {isLoading && !data ? (
        <SkeletonTable rowsCount={urlState.limit} />
      ) : isError ? (
        <div className="glass flex flex-col items-center justify-center text-center p-12 rounded-xl max-w-lg mx-auto gap-4 mt-8">
          <AlertOctagon className="text-rose-500 w-12 h-12 animate-pulse" />
          <h3 className="text-lg font-bold text-slate-100">Database Connection Error</h3>
          <p className="text-slate-400 text-sm">{error?.message || 'Could not connect to the backend server. Make sure the API service is active.'}</p>
          <button
            type="button"
            className="btn btn-primary mt-2"
            onClick={() => refetch()}
          >
            <RefreshCw size={14} className="mr-1" />
            Retry Connection
          </button>
        </div>
      ) : (
        <CreatorTable
          data={data?.data}
          total={data?.total}
          urlState={urlState}
          updateUrlState={updateUrlState}
          onEditClick={handleEditClick}
          onDeleteClick={handleDeleteClick}
        />
      )}

      {/* Side Form Drawer */}
      <CreatorDrawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setEditingCreator(null);
        }}
        onSubmit={handleFormSubmit}
        creator={editingCreator}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      {/* Confirm Deletion Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingCreator(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Confirm Creator Removal"
        message={
          deletingCreator
            ? `Are you sure you want to delete ${deletingCreator.name}? This will remove them from the AI CRM talent database permanently.`
            : 'Are you sure you want to remove this creator record?'
        }
        isSubmitting={deleteMutation.isPending}
      />

      {/* Toaster Alerts container */}
      <Toast toasts={toasts} onCloseToast={removeToast} />

      {/* Footer for contribution */}
      <div className="w-full mt-8 py-6 px-4 border-t border-white/10 flex flex-col md:flex-row items-end justify-between gap-4 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-400" />
              <span>AI-Native Creator Platform</span>
            </div>
      
            <div className="flex flex-col gap-1 text-center md:text-right">
              <p>© 2026 Creator Roster Admin Dashboard. All rights reserved.</p>
              <span className="text-sm text-slate-500">An Individual Contribution by - Yuvraj Singh</span>
            </div>
      </div>
    </div>
  );
}
