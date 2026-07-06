import React, { useState } from 'react';

export const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Array<{ id: string; sender: 'ai' | 'user'; text: string }>>([
    { id: '1', sender: 'ai', text: 'Hello! I am ready to assist with your job search and automation.' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages([...messages, { id: Date.now().toString(), sender: 'user', text: input }]);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full text-white">
      <div className="flex-1 overflow-y-auto space-y-3 mb-3">
        {messages.map((msg) => (
          <div key={msg.id} className={`p-3.5 rounded-2xl text-sm max-w-[85%] backdrop-blur-md shadow-sm transition-all ${msg.sender === 'user' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 ml-auto border border-blue-400/30' : 'bg-white/10 border border-white/20 text-slate-100'}`}>
            {msg.text}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask JobPilot AI anything..."
          className="flex-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-purple-400 focus:bg-white/15 transition-all shadow-inner"
        />
        <button onClick={handleSend} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-[0_4px_12px_rgba(59,130,246,0.3)] hover:scale-105 border border-white/20">
          Send
        </button>
      </div>
    </div>
  );
};
