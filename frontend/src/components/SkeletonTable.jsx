import React from 'react';

export default function SkeletonTable({ rowsCount = 5 }) {
  const skeletons = Array.from({ length: rowsCount });

  return (
    <div className="glass rounded-xl overflow-hidden">
      <div className="overflow-x-auto w-full">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="bg-white/[0.02] border-b border-dark-border">
              <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400">Name</th>
              <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400">Niche</th>
              <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400">Followers</th>
              <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400">Engagement</th>
              <th className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400">Status</th>
              <th style={{ width: '100px', textAlign: 'center' }} className="px-6 py-4 font-bold text-xs uppercase tracking-wider text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {skeletons.map((_, index) => (
              <tr key={index} className="border-b border-dark-border">
                {/* Name & Email column skeleton */}
                <td className="px-6 py-4 align-middle">
                  <div className="flex flex-col gap-1.5">
                    <div className="animate-pulse bg-white/5 h-4 w-28 rounded" />
                    <div className="animate-pulse bg-white/5 h-3 w-36 rounded" />
                  </div>
                </td>
                
                {/* Niche column skeleton */}
                <td className="px-6 py-4 align-middle">
                  <div className="animate-pulse bg-white/5 h-6 w-16 rounded-full" />
                </td>
                
                {/* Followers column skeleton */}
                <td className="px-6 py-4 align-middle">
                  <div className="animate-pulse bg-white/5 h-4 w-12 rounded" />
                </td>
                
                {/* Engagement rate column skeleton */}
                <td className="px-6 py-4 align-middle">
                  <div className="animate-pulse bg-white/5 h-4 w-10 rounded" />
                </td>
                
                {/* Status column skeleton */}
                <td className="px-6 py-4 align-middle">
                  <div className="animate-pulse bg-white/5 h-6 w-20 rounded-full" />
                </td>
                
                {/* Actions column skeleton */}
                <td className="px-6 py-4 align-middle">
                  <div className="flex justify-center gap-2">
                    <div className="animate-pulse bg-white/5 h-7 w-7 rounded-lg" />
                    <div className="animate-pulse bg-white/5 h-7 w-7 rounded-lg" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination skeleton bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-dark-border bg-white/[0.01]">
        <div className="animate-pulse bg-white/5 h-4 w-40 rounded" />
        <div className="flex gap-1.5">
          <div className="animate-pulse bg-white/5 h-8 w-12 rounded-lg" />
          <div className="animate-pulse bg-white/5 h-8 w-8 rounded-lg" />
          <div className="animate-pulse bg-white/5 h-8 w-12 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
