import React, { useState } from 'react';
import { Chat } from './Chat';
import { CommandBar } from './CommandBar';
import { Logs } from './Logs';
import { MemoryPanel } from './MemoryPanel';
import { UnknownFields } from './UnknownFields';

export const FloatingWindow: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'logs' | 'memory' | 'unknown'>('chat');

  return (
    <div className="fixed bottom-6 right-6 w-[420px] h-[560px] bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden z-50 text-slate-100 relative">
      <div className="absolute -top-16 -right-16 w-52 h-52 bg-purple-600/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-blue-600/40 rounded-full blur-3xl pointer-events-none" />
      <div className="relative z-10 flex flex-col h-full overflow-hidden">
        <CommandBar activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'chat' && <Chat />}
          {activeTab === 'logs' && <Logs />}
          {activeTab === 'memory' && <MemoryPanel />}
          {activeTab === 'unknown' && <UnknownFields />}
        </div>
      </div>
    </div>
  );
};
