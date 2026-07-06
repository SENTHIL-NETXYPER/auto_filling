import React from 'react';

export const Logs: React.FC = () => {
  const sampleLogs = [
    { id: '1', time: '10:42 AM', type: 'info', message: 'Page parser analyzed LinkedIn Easy Apply modal.' },
    { id: '2', time: '10:42 AM', type: 'success', message: 'Auto-filled 4 form fields using AI Memory.' },
  ];

  return (
    <div className="space-y-2 font-mono text-xs text-slate-200">
      <div className="font-bold text-slate-300 border-b border-white/15 pb-2 mb-2 drop-shadow">Real-time Automation Logs</div>
      {sampleLogs.map((log) => (
        <div key={log.id} className="p-2.5 bg-white/5 backdrop-blur-md rounded-xl border border-white/15 shadow-sm hover:border-white/30 transition-all">
          <span className="text-slate-400 mr-2">[{log.time}]</span>
          <span className={log.type === 'success' ? 'text-green-400 font-semibold drop-shadow-[0_0_8px_rgba(74,222,128,0.3)]' : 'text-blue-300'}>{log.message}</span>
        </div>
      ))}
    </div>
  );
};
