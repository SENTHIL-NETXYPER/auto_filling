import React from 'react';

export const Home: React.FC = () => {
  return (
    <div className="space-y-6 text-white p-6 relative">
      <div className="absolute top-0 right-10 w-72 h-72 bg-purple-600/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-72 h-72 bg-blue-600/30 rounded-full blur-3xl pointer-events-none" />
      <h1 className="text-3xl font-extrabold drop-shadow-lg relative z-10">Welcome back to JobPilot AI</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        <div className="p-6 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.3)] hover:border-white/40 transition-all hover:-translate-y-1">
          <div className="text-slate-300 font-semibold text-sm">Total Applications</div>
          <div className="text-4xl font-extrabold text-blue-400 mt-2 drop-shadow-[0_0_12px_rgba(96,165,250,0.4)]">24</div>
        </div>
        <div className="p-6 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.3)] hover:border-white/40 transition-all hover:-translate-y-1">
          <div className="text-slate-300 font-semibold text-sm">Memory Accuracy</div>
          <div className="text-4xl font-extrabold text-green-400 mt-2 drop-shadow-[0_0_12px_rgba(74,222,128,0.4)]">98.5%</div>
        </div>
        <div className="p-6 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.3)] hover:border-white/40 transition-all hover:-translate-y-1">
          <div className="text-slate-300 font-semibold text-sm">Active Automations</div>
          <div className="text-4xl font-extrabold text-purple-400 mt-2 drop-shadow-[0_0_12px_rgba(192,132,252,0.4)]">3</div>
        </div>
      </div>
    </div>
  );
};
