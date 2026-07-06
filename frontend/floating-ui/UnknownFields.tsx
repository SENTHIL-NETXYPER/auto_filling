import React, { useState } from 'react';

interface FieldReviewItem {
  id: string;
  label: string;
  predictedValue: string;
  confidence: number; // 0 - 100
  source: 'Resume' | 'Memory' | 'AI Guess' | 'Generated';
  status: 'filled_highlighted' | 'pending_user_input' | 'confirmed';
}

export const UnknownFields: React.FC = () => {
  const [fields, setFields] = useState<FieldReviewItem[]>([
    {
      id: '1',
      label: 'Expected Salary',
      predictedValue: '$160,000 / year',
      confidence: 45,
      source: 'AI Guess',
      status: 'pending_user_input',
    },
    {
      id: '2',
      label: 'Why do you want to join our team?',
      predictedValue: 'I am passionate about building scalable distributed AI agents and automating complex engineering workflows...',
      confidence: 85,
      source: 'Generated',
      status: 'filled_highlighted',
    },
  ]);

  const handleConfirm = (id: string) => {
    setFields(fields.map(f => f.id === id ? { ...f, status: 'confirmed' } : f));
  };

  const getBadgeStyle = (confidence: number) => {
    if (confidence === 100) return 'bg-green-950 text-green-400 border-green-800';
    if (confidence >= 70) return 'bg-blue-950 text-blue-400 border-blue-800';
    return 'bg-amber-950 text-amber-400 border-amber-800';
  };

  return (
    <div className="text-slate-100 space-y-3 text-sm">
      <div className="font-bold text-white border-b border-white/15 pb-2 flex items-center justify-between drop-shadow">
        <span className="flex items-center gap-2">
          <span>Confidence Meter Review</span>
          <span className="text-[10px] bg-purple-500/20 backdrop-blur-sm text-purple-200 px-2 py-0.5 rounded-lg border border-purple-400/40 font-mono shadow-sm">
            AI Safety Guard
          </span>
        </span>
        <span className="text-xs text-slate-300 font-semibold">{fields.filter(f => f.status !== 'confirmed').length} Action Required</span>
      </div>
      
      <div className="text-xs text-slate-300 space-y-1.5 bg-white/5 backdrop-blur-md p-3 rounded-xl border border-white/15 shadow-sm">
        <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_6px_#4ade80]"/> <span><strong>100%</strong> → Filled immediately</span></div>
        <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_6px_#60a5fa]"/> <span><strong>70–99%</strong> → Filled & highlighted for review</span></div>
        <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24]"/> <span><strong>&lt;70%</strong> → Asked before filling</span></div>
      </div>

      {fields.map((field) => (
        <div key={field.id} className="p-3.5 bg-white/5 backdrop-blur-md rounded-xl border border-white/15 space-y-2.5 shadow-sm hover:border-white/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white text-xs drop-shadow">{field.label}</span>
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] px-2 py-0.5 rounded-lg border font-mono backdrop-blur-sm shadow-sm ${getBadgeStyle(field.confidence)}`}>
                {field.confidence}% ({field.source})
              </span>
            </div>
          </div>

          {field.status === 'pending_user_input' && (
            <div className="text-[11px] text-amber-200 bg-amber-500/15 backdrop-blur-sm p-2 rounded-lg border border-amber-400/40 flex items-center gap-1">
              <span>⚠️ Low confidence (&lt;70%). AI did not fill this field. Please confirm value:</span>
            </div>
          )}

          {field.status === 'filled_highlighted' && (
            <div className="text-[11px] text-blue-200 bg-blue-500/15 backdrop-blur-sm p-2 rounded-lg border border-blue-400/40 flex items-center gap-1">
              <span>ℹ️ Auto-filled with {field.confidence}% confidence. Verify before submission:</span>
            </div>
          )}

          <div className="bg-white/10 backdrop-blur-sm p-2.5 rounded-lg border border-white/20 text-xs text-white shadow-inner font-medium">
            {field.predictedValue}
          </div>

          <div className="flex items-center justify-end pt-1">
            {field.status !== 'confirmed' ? (
              <button
                onClick={() => handleConfirm(field.id)}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white text-xs px-3.5 py-1.5 rounded-lg transition-all font-bold shadow-[0_4px_12px_rgba(16,185,129,0.3)] hover:scale-105 border border-white/20"
              >
                Approve & Save to Memory
              </button>
            ) : (
              <span className="text-xs text-green-300 font-bold flex items-center gap-1 drop-shadow-[0_0_6px_rgba(74,222,128,0.4)]">
                <span>✓ Verified & Saved</span>
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
