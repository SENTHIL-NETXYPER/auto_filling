import React from 'react';

interface CommandBarProps {
  activeTab: 'chat' | 'logs' | 'memory' | 'unknown';
  onTabChange: (tab: 'chat' | 'logs' | 'memory' | 'unknown') => void;
}

export const CommandBar: React.FC<CommandBarProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'chat', label: 'Chat' },
    { id: 'logs', label: 'Logs' },
    { id: 'memory', label: 'Memory' },
    { id: 'unknown', label: 'Fields (!)' },
  ] as const;

  return (
    <div className="bg-white/10 backdrop-blur-md px-4 py-3 border-b border-white/15 flex items-center justify-between cursor-move">
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_#4ade80]" />
        <span className="font-bold text-sm text-white drop-shadow">JobPilot AI Assistant</span>
      </div>
      <div className="flex gap-1 bg-black/20 p-1 rounded-xl border border-white/10 backdrop-blur-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeTab === tab.id ? 'bg-gradient-to-r from-white/20 to-white/10 border border-white/30 text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};
