import React from 'react';

export const Settings: React.FC = () => {
  return (
    <div className="space-y-6 text-white p-6 max-w-3xl relative">
      <div className="absolute top-0 right-10 w-72 h-72 bg-purple-600/30 rounded-full blur-3xl pointer-events-none" />
      <h1 className="text-3xl font-extrabold drop-shadow-lg relative z-10">Preferences & Configuration</h1>
      <div className="p-6 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.3)] space-y-5 relative z-10">
        <div>
          <label className="block text-sm font-bold text-slate-200 mb-2">Target Minimum Salary</label>
          <input type="text" defaultValue="$160,000" className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400 focus:bg-white/15 transition-all shadow-inner font-medium" />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-200 mb-2">Work Location Preference</label>
          <select className="w-full bg-slate-900/80 backdrop-blur-md border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400 transition-all shadow-inner font-medium">
            <option>Remote (US / Global)</option>
            <option>Hybrid</option>
            <option>On-site</option>
          </select>
        </div>
      </div>
    </div>
  );
};
