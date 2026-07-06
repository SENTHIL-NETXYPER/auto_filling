import React from 'react';

export const Memory: React.FC = () => {
  return (
    <div className="space-y-6 text-white p-6">
      <h1 className="text-2xl font-bold">AI Memory & Learning Store</h1>
      <p className="text-slate-400">Review and edit what JobPilot AI has learned about your career history, skills, and application answers.</p>
      <div className="p-4 bg-slate-800 border border-slate-700 rounded-xl">
        <h2 className="font-semibold text-lg mb-2">Indexed Past Answers</h2>
        <div className="space-y-3">
          <div className="p-3 bg-slate-900 rounded border border-slate-700/80">
            <div className="text-sm font-medium text-blue-400">Why do you want to work here?</div>
            <div className="text-sm text-slate-300 mt-1">I am passionate about building autonomous AI agents and scalable distributed infrastructure...</div>
          </div>
        </div>
      </div>
    </div>
  );
};
