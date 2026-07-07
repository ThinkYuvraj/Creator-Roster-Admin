import React, { useState, useEffect } from 'react';
import { Search, Plus, RotateCcw, Sparkles } from 'lucide-react';

export default function Filters({ urlState, updateUrlState, onAddClick, onAiClick }) {
  const [searchVal, setSearchVal] = useState(urlState.search);

  // Keep local search input synchronized with URL updates (e.g. on clear or history navigations)
  useEffect(() => {
    setSearchVal(urlState.search);
  }, [urlState.search]);

  // Debounce search update to URL
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchVal !== urlState.search) {
        updateUrlState({ search: searchVal });
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchVal, urlState.search, updateUrlState]);

  const handleNicheChange = (e) => {
    updateUrlState({ niche: e.target.value });
  };

  const handleMinFollowersChange = (e) => {
    const val = e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value) || 0);
    updateUrlState({ minFollowers: val });
  };

  const handleMaxFollowersChange = (e) => {
    const val = e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value) || 0);
    updateUrlState({ maxFollowers: val });
  };

  const isFiltered =
    urlState.niche !== 'all' ||
    urlState.minFollowers !== '' ||
    urlState.maxFollowers !== '' ||
    urlState.search !== '';

  const handleClearFilters = () => {
    setSearchVal('');
    updateUrlState({
      niche: 'all',
      minFollowers: '',
      maxFollowers: '',
      search: '',
      page: 1
    });
  };

  return (
    <div className="glass flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 p-5 rounded-xl">
      <div className="flex flex-col md:flex-row flex-wrap items-stretch md:items-center gap-4 flex-1">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[260px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
          <input
            type="text"
            className="w-full bg-[#0b111e]/90 border border-white/[0.06] rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all duration-300"
            placeholder="Search creators by name or email..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
        </div>

        {/* Niche Dropdown */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Niche</label>
          <select
            className="bg-[#0b111e]/90 border border-white/[0.06] rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-brand-500 min-w-[130px] transition-all duration-300"
            value={urlState.niche}
            onChange={handleNicheChange}
          >
            <option value="all">All Niches</option>
            <option value="beauty">Beauty</option>
            <option value="fitness">Fitness</option>
            <option value="travel">Travel</option>
            <option value="food">Food</option>
            <option value="tech">Tech</option>
            <option value="fashion">Fashion</option>
          </select>
        </div>

        {/* Follower Range Inputs */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Followers</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              className="bg-[#0b111e]/90 border border-white/[0.06] rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 w-24 transition-all duration-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              placeholder="Min"
              min="0"
              value={urlState.minFollowers}
              onChange={handleMinFollowersChange}
            />
            <span className="text-slate-600">-</span>
            <input
              type="number"
              className="bg-[#0b111e]/90 border border-white/[0.06] rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 w-24 transition-all duration-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              placeholder="Max"
              min="0"
              value={urlState.maxFollowers}
              onChange={handleMaxFollowersChange}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-4 lg:mt-0">

        <button className="btn btn-primary h-[42px]" onClick={onAddClick}>
          <Plus size={16} />
          Add Creator
        </button>

        {/* Adding a reset button */}
        <button
          type="button"
          className="btn btn-secondary h-[42px] px-3.5 text-xs inline-flex items-center gap-1.5"
          onClick={handleClearFilters}
        >
          <RotateCcw size={12} />
          Reset
        </button>
      </div>
    </div>
  );
}
