import React from 'react';

export const MemoryPanel: React.FC = () => {
  return (
    <div className="text-slate-100 space-y-3 text-sm">
      <div className="font-bold text-slate-300 border-b border-white/15 pb-2 drop-shadow">Active Memory Snapshot</div>
      <div className="p-3.5 bg-white/5 backdrop-blur-md rounded-xl border border-white/15 shadow-sm hover:border-white/30 transition-all">
        <div className="font-bold text-blue-300 text-xs uppercase mb-1 drop-shadow-[0_0_6px_rgba(96,165,250,0.4)]">Target Role</div>
        <div className="font-medium text-white">Senior Software Engineer / AI Architect</div>
      </div>
      <div className="p-3.5 bg-white/5 backdrop-blur-md rounded-xl border border-white/15 shadow-sm hover:border-white/30 transition-all">
        <div className="font-bold text-blue-300 text-xs uppercase mb-1 drop-shadow-[0_0_6px_rgba(96,165,250,0.4)]">Key Skills Indexed</div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {['Python', 'TypeScript', 'Playwright', 'FastAPI', 'React', 'Vector DB'].map((skill) => (
            <span key={skill} className="px-2.5 py-1 bg-white/10 backdrop-blur-sm text-blue-200 font-medium text-xs rounded-lg border border-white/20 shadow-sm hover:bg-white/20 transition-all">
              {skill}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
