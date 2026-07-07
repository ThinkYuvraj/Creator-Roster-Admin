import React from 'react';
import { Sparkles } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="w-full mt-8 py-6 px-4 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-slate-400">

            <div className="flex flex-col gap-1 text-center md:text-left">
                <p>© 2026 Creator Directory Admin. All rights reserved.</p>
                <span className=" text-xs text-slate-500">
                    An Individual Contribution by - Yuvraj Singh
                </span>
            </div>

            <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-indigo-400" />
                <span>AI-Native Creator Platform</span>
            </div>

        </footer>
    );
}