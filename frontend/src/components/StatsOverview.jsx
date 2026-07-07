import React from 'react';
import { Users, Radio, Percent, Award } from 'lucide-react';

export function formatFollowers(count) {
  if (count === undefined || count === null || isNaN(count)) return '0';
  if (count >= 1000000) {
    return (count / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (count >= 1000) {
    return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return String(count);
}

export default function StatsOverview({ stats }) {
  const rawStats = stats || {};
  const totalCount = Number(rawStats.totalCount) || 0;
  const totalFollowers = Number(rawStats.totalFollowers) || 0;
  const avgEngagement = Number(rawStats.avgEngagement) || 0;
  const activeCount = Number(rawStats.activeCount) || 0;

  const items = [
    {
      label: 'Total Creators',
      value: totalCount,
      icon: Users,
      desc: 'Matching active filters',
      colorClass: 'bg-brand-500/10 text-brand-400 border-brand-500/20',
      hoverClass: 'hover:shadow-[0_8px_30px_rgba(99,102,241,0.15)] hover:border-brand-500/40',
      gradientClass: 'from-white via-slate-100 to-brand-300',
      badge: '+12.5%',
      badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    },
    {
      label: 'Total Follower Reach',
      value: formatFollowers(totalFollowers),
      icon: Radio,
      desc: `${totalFollowers.toLocaleString()} aggregate`,
      colorClass: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
      hoverClass: 'hover:shadow-[0_8px_30px_rgba(139,92,246,0.15)] hover:border-violet-500/40',
      gradientClass: 'from-white via-slate-100 to-violet-300',
      badge: 'Aggregated',
      badgeClass: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25',
    },
    {
      label: 'Avg Engagement Rate',
      value: `${avgEngagement.toFixed(1)}%`,
      icon: Percent,
      desc: 'Overall interaction speed',
      colorClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      hoverClass: 'hover:shadow-[0_8px_30px_rgba(16,185,129,0.15)] hover:border-emerald-500/40',
      gradientClass: 'from-white via-slate-100 to-emerald-300',
      badge: '+0.8% MoM',
      badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    },
    {
      label: 'Active Roster',
      value: `${activeCount} / ${totalCount}`,
      icon: Award,
      desc: totalCount > 0 ? `${Math.round((activeCount / totalCount) * 100)}% active percentage` : '0% active',
      colorClass: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      hoverClass: 'hover:shadow-[0_8px_30px_rgba(244,63,94,0.15)] hover:border-rose-500/40',
      gradientClass: 'from-white via-slate-100 to-rose-300',
      badge: totalCount > 0 && activeCount / totalCount >= 0.5 ? 'Optimal' : 'Standard',
      badgeClass: totalCount > 0 && activeCount / totalCount >= 0.5 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' : 'bg-amber-500/10 text-amber-400 border-amber-500/25',
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <div key={index} className={`glass p-6 flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.06] transition-all duration-300 group hover:-translate-y-1 ${item.hoverClass}`}>
            <div className="flex justify-between items-start">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-300 group-hover:scale-110 ${item.colorClass}`}>
                <Icon size={22} className="group-hover:rotate-12 transition-transform duration-300" />
              </div>
              {item.badge && (
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-md border ${item.badgeClass}`}>
                  {item.badge}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">{item.label}</span>
              <span className={`text-3xl font-extrabold tracking-tight bg-gradient-to-r ${item.gradientClass} bg-clip-text text-transparent mt-1`}>
                {item.value}
              </span>
              <span className="text-slate-500 text-[11px] font-medium mt-1">{item.desc}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}