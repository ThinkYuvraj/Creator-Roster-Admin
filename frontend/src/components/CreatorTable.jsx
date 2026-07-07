import React, { useEffect, useRef, useState } from 'react';
import { Edit2, Trash2, ArrowUp, ArrowDown, Inbox, MoreVertical, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatFollowers } from './StatsOverview';

const getInitials = (name) => {
  if (!name) return 'CR';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const getAvatarGradient = (name) => {
  const gradients = [
    'from-indigo-600 to-brand-500 text-indigo-100 border-indigo-400/25',
    'from-violet-600 to-indigo-500 text-violet-100 border-violet-400/25',
    'from-blue-600 to-brand-500 text-blue-100 border-blue-400/25',
    'from-indigo-700 to-violet-600 text-indigo-100 border-indigo-500/25',
    'from-brand-600 to-violet-500 text-brand-100 border-brand-500/25',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
};

export default function CreatorTable({
  data = [],
  total = 0,
  urlState,
  updateUrlState,
  onEditClick,
  onDeleteClick,
}) {
  const { page, limit, sortBy, order } = urlState;
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuRef = useRef(null);
  const creators = data.filter((creator) =>
    creator &&
    typeof creator.id === 'string' &&
    typeof creator.name === 'string' &&
    typeof creator.email === 'string' &&
    typeof creator.niche === 'string'
  );

  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      // Toggle order
      updateUrlState({ order: order === 'asc' ? 'desc' : 'asc', page: 1 });
    } else {
      // Set new column and default order to desc for numbers, asc for strings
      const defaultOrder = (columnKey === 'followerCount' || columnKey === 'engagementRate') ? 'desc' : 'asc';
      updateUrlState({ sortBy: columnKey, order: defaultOrder, page: 1 });
    }
  };

  const renderSortIcon = (columnKey) => {
    if (sortBy !== columnKey) return null;
    return (
      <span className="sort-icon-indicator">
        {order === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
      </span>
    );
  };

  // Pagination calculation
  const totalPages = Math.ceil(total / limit) || 1;
  const startRecord = total === 0 ? 0 : (page - 1) * limit + 1;
  const endRecord = Math.min(page * limit, total);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      updateUrlState({ page: newPage });
    }
  };

  const handleLimitChange = (e) => {
    updateUrlState({ limit: Number(e.target.value), page: 1 });
  };

  useEffect(() => {
    if (!openMenuId) return;

    const handleDocumentClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleDocumentClick);
    return () => document.removeEventListener('mousedown', handleDocumentClick);
  }, [openMenuId]);

  if (creators.length === 0) {
    return (
      <div className="glass flex flex-col items-center justify-center text-center p-12 gap-3 min-h-[300px] rounded-xl">
        <Inbox className="w-12 h-12 text-slate-500 animate-pulse" />
        <h3 className="text-lg font-bold text-slate-200">No creators found</h3>
        <p className="text-slate-400 text-sm max-w-md mb-2">No creators match your current filter settings. Try adjusting your inputs or clearing the filters.</p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => updateUrlState({
            niche: 'all', minFollowers: '', maxFollowers: '', search: '', page: 1
          })}
        >Clear All Filters </button>
      </div>
    );
  }

  return (
    <div className="glass rounded-xl overflow-hidden">
      <div className="overflow-x-auto w-full">
        <table className="w-full border-collapse text-left text-slate-300 text-sm">
          <thead>
            <tr className="bg-white/[0.02] border-b border-dark-border">
              <th
                className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400 select-none cursor-pointer hover:bg-white/15  transition-all duration-200"
                onClick={() => handleSort('name')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSort('name');
                  }
                }}
                tabIndex={0}
                role="columnheader"
                aria-sort={sortBy === 'name' ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <div className="flex items-center gap-1.5">
                  Name {renderSortIcon('name')}
                </div>
              </th>
              <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400 select-none" role="columnheader">Niche</th>
              <th
                className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400 select-none cursor-pointer hover:bg-white/15 transition-all duration-200"
                onClick={() => handleSort('followerCount')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSort('followerCount');
                  }
                }}
                tabIndex={0}
                role="columnheader"
                aria-sort={sortBy === 'followerCount' ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <div className="flex items-center gap-1.5">
                  Followers {renderSortIcon('followerCount')}
                </div>
              </th>
              <th
                className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400 select-none cursor-pointer hover:bg-white/15  transition-all duration-200"
                onClick={() => handleSort('engagementRate')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSort('engagementRate');
                  }
                }}
                tabIndex={0}
                role="columnheader"
                aria-sort={sortBy === 'engagementRate' ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <div className="flex items-center gap-1.5">
                  Engagement Rate {renderSortIcon('engagementRate')}
                </div>
              </th>
              <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400 select-none" role="columnheader">Status</th>
              <th style={{ width: '100px', textAlign: 'center' }} className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400 select-none" role="columnheader">Actions</th>
            </tr>
          </thead>
          <tbody>
            {creators.map((creator) => (
              <tr key={creator.id} className="border-b border-dark-border hover:bg-brand-500/[0.02] transition-colors duration-200" style={{ opacity: creator.id.startsWith('temp-') ? 0.6 : 1 }}>
                {/* Creator Profile */}
                <td className="px-6 py-4 align-middle">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getAvatarGradient(creator.name)} border flex items-center justify-center font-bold text-xs shadow-md shrink-0 uppercase tracking-wider`}>
                      {getInitials(creator.name)}
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-slate-100 hover:text-brand-400 transition-colors duration-150 cursor-pointer">{creator.name}</span>
                      <span className="text-xs text-slate-500 font-medium">{creator.email}</span>
                    </div>
                  </div>
                </td>

                {/* Niche Badge */}
                <td className="px-6 py-4 align-middle">
                  <span className="badge badge-niche px-3 py-1 font-bold text-[10px] uppercase rounded-md tracking-wider">{creator.niche}</span>
                </td>

                {/* Followers formatted */}
                <td className="px-6 py-4 align-middle">
                  <span className="font-extrabold text-slate-200 tracking-tight">{formatFollowers(creator.followerCount)}</span>
                </td>

                {/* Engagement formatted with mini-chart scale */}
                <td className="px-6 py-4 align-middle">
                  <div className="flex flex-col gap-1 min-w-[100px]">
                    <span className="font-bold text-slate-200 tracking-tight">{creator.engagementRate}%</span>
                    <div className="w-16 bg-slate-800/80 h-1 rounded-full overflow-hidden border border-white/[0.03]">
                      <div
                        className="bg-gradient-to-r from-brand-500 to-indigo-400 h-full rounded-full"
                        style={{ width: `${Math.min(100, creator.engagementRate * 8)}%` }}
                      />
                    </div>
                  </div>
                </td>

                {/* Status badge */}
                <td className="px-6 py-4 align-middle">
                  <span className={`badge ${creator.status === 'active' ? 'badge-active' : 'badge-inactive'} rounded-md py-1 px-2.5 font-bold text-[9px] inline-flex items-center`}>
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${creator.status === 'active' ? 'bg-emerald-400 pulse-active' : 'bg-slate-400'}`} />
                    {creator.status}
                  </span>
                </td>

                {/* Row actions */}
                <td className="px-6 py-4 align-middle">
                  <div
                    className="relative flex items-center justify-center"
                    ref={openMenuId === creator.id ? menuRef : null}
                  >
                    <button
                      type="button"
                      className="btn-icon"
                      title="Creator actions"
                      aria-label={`Open actions menu for ${creator.name}`}
                      disabled={creator.id.startsWith('temp-')}
                      aria-haspopup="menu"
                      aria-expanded={openMenuId === creator.id}
                      onClick={() => setOpenMenuId((currentId) => (currentId === creator.id ? null : creator.id))}
                    >
                      <MoreVertical size={15} />
                    </button>
                    {openMenuId === creator.id && (
                      <div
                        role="menu"
                        className="absolute right-0 top-9 z-20 w-36 rounded-xl border border-white/[0.08] bg-[#0c1222]/98 backdrop-blur-md p-1.5 shadow-2xl shadow-black/80"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          className="w-full flex items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:bg-white/10"
                          onClick={() => {
                            setOpenMenuId(null);
                            onEditClick(creator);
                          }}
                        >
                          <Edit2 size={13} />
                          Edit
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="w-full flex items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-semibold text-rose-300 hover:bg-rose-500/10"
                          onClick={() => {
                            setOpenMenuId(null);
                            onDeleteClick(creator);
                          }}
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 border-t border-dark-border bg-white/[0.01]">
        <div className="text-xs text-slate-400 font-medium pagination-info">
          Showing <span className="text-slate-100 font-bold">{startRecord}</span> to{' '}
          <span className="text-slate-100 font-bold">{endRecord}</span> of{' '}
          <span className="text-slate-100 font-bold">{total}</span> creators
        </div>

        <div className="flex items-center gap-3">
          {/* Row limit selector */}
          <div className="flex items-center gap-2 mr-2">
            <label htmlFor="limit-select" className="text-xs font-semibold text-slate-400">Show</label>
            <select
              id="limit-select"
              className="bg-[#0a0f19] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-brand-500 cursor-pointer transition-all duration-300 focus:shadow-[0_0_15px_rgba(99,102,241,0.06)]"
              value={limit}
              onChange={handleLimitChange}
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20">20</option>
            </select>
          </div>

          {/* Page numbers navigation */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="h-8 w-8 rounded-lg flex items-center justify-center border border-white/5 bg-white/5 text-slate-300 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200 page-btn"
              disabled={page === 1}
              onClick={() => handlePageChange(page - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft size={14} />
            </button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const pageNumber = i + 1;
              // Only render standard page numbers: first, last, active, and active +/- 1
              if (
                totalPages > 6 &&
                pageNumber !== 1 &&
                pageNumber !== totalPages &&
                Math.abs(pageNumber - page) > 1
              ) {
                if (pageNumber === 2 && page > 3) {
                  return <span key="dots-start" className="text-slate-500 mx-1">...</span>;
                }
                if (pageNumber === totalPages - 1 && page < totalPages - 2) {
                  return <span key="dots-end" className="text-slate-500 mx-1">...</span>;
                }
                return null;
              }

              return (
                <button
                  key={pageNumber}
                  type="button"
                  className={`h-8 w-8 rounded-lg text-xs font-bold border transition-all duration-300 active:scale-95 page-btn ${page === pageNumber ? 'bg-gradient-to-r from-brand-500 to-violet-500 text-white border-transparent shadow-md shadow-brand-500/20' : 'border-white/5 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/10'}`}
                  onClick={() => handlePageChange(pageNumber)}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              type="button"
              className="h-8 w-8 rounded-lg flex items-center justify-center border border-white/5 bg-white/5 text-slate-300 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200 page-btn"
              disabled={page === totalPages}
              onClick={() => handlePageChange(page + 1)}
              aria-label="Next page"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
