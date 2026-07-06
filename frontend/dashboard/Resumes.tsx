import React from 'react';

export const Resumes: React.FC = () => {
  return (
    <div className="space-y-6 text-white p-6">
      <h1 className="text-2xl font-bold">Resume Management & Variations</h1>
      <p className="text-slate-400">Upload your base resumes and let AI tailor sections dynamically for target job postings.</p>
      <div className="p-6 border-2 border-dashed border-slate-700 rounded-xl text-center bg-slate-800/30">
        <div className="text-blue-400 font-medium">Drag & Drop Resume (PDF or DOCX)</div>
        <div className="text-xs text-slate-500 mt-1">AI will automatically parse and index skills into memory</div>
      </div>
    </div>
  );
};
