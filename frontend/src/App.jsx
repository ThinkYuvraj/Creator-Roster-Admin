import React, { useState, useCallback } from 'react';
import { AlertOctagon, RefreshCw, Sparkles } from 'lucide-react';
import { useUrlState } from './hooks/useUrlState';
import Footer from './components/Footer';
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
    <div className="w-full px-4 md:px-8 py-8 flex flex-col gap-8">
      {/* Title Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-indigo-100 bg-clip-text text-transparent flex items-center flex-wrap gap-2">
            Creator Roster Admin Dashboard
            <span className="text-xs [text-shadow:0_0_10px_#3b82f6] font-semibold px-2 py-1 rounded bg-brand-500/10 border border-brand-500/20 text-brand-400 inline-flex items-center gap-1">
              <Sparkles size={12} />
              AI-Native
            </span>
          </h1>
          <p className="text-slate-400 text-sm">Manage, segment, and review the key metrics of your talent database roster.</p>

        </div>

        {/* decorative ai button */}
        <button
          type="button"
          className="btn bg-gradient-to-r from-purple-600 via-indigo-600 to-brand-500 text-white hover:from-purple-700 hover:to-brand-600 hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-0.5 border border-purple-500/20 h-[42px]"
          onClick={() =>
            addToast(
              'AI Insights',
              'Roster analytics and automated creator outreach suggestions coming soon!',
              'success'
            )
          }
        >
          <Sparkles
            size={14}
            className="animate-pulse text-amber-300"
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
      <Footer />
    </div>
  );
}
