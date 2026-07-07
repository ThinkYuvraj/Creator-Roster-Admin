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
      colorClass: 'bg-brand-500/10 text-brand-400',
      hoverClass: 'hover:shadow-[0_8px_30px_rgba(99,102,241,0.08)] hover:border-brand-500/30',
    },
    {
      label: 'Total Follower Reach',
      value: formatFollowers(totalFollowers),
      icon: Radio,
      desc: `${totalFollowers.toLocaleString()} aggregate`,
      colorClass: 'bg-violet-500/10 text-violet-400',
      hoverClass: 'hover:shadow-[0_8px_30px_rgba(139,92,246,0.08)] hover:border-violet-500/30',
    },
    {
      label: 'Avg Engagement Rate',
      value: `${avgEngagement.toFixed(1)}%`,
      icon: Percent,
      desc: 'Overall interaction speed',
      colorClass: 'bg-emerald-500/10 text-emerald-400',
      hoverClass: 'hover:shadow-[0_8px_30px_rgba(16,185,129,0.08)] hover:border-emerald-500/30',
    },
    {
      label: 'Active Roster',
      value: `${activeCount} / ${totalCount}`,
      icon: Award,
      desc: totalCount > 0 ? `${Math.round((activeCount / totalCount) * 100)}% active percentage` : '0% active',
      colorClass: 'bg-rose-500/10 text-rose-400',
      hoverClass: 'hover:shadow-[0_8px_30px_rgba(244,63,94,0.08)] hover:border-rose-500/30',
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <div key={index} className={`glass p-6 flex items-center gap-5 rounded-xl transition-all duration-300 group hover:-translate-y-1 ${item.hoverClass}`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${item.colorClass}`}>
              <Icon size={20} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">{item.label}</span>
              <span className="text-2xl font-extrabold tracking-tight text-white">{item.value}</span>
              <span className="text-slate-500 text-[11px] mt-0.5">{item.desc}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
