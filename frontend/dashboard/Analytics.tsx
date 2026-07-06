import React from 'react';

export const Analytics: React.FC = () => {
  return (
    <div className="space-y-6 text-white p-6">
      <h1 className="text-2xl font-bold">Application Analytics & Insights</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 bg-slate-800 border border-slate-700 rounded-xl">
          <h3 className="font-semibold text-slate-300 mb-4">Response Rate Overview</h3>
          <div className="h-40 flex items-center justify-center border border-dashed border-slate-700 rounded text-slate-500 text-sm">
            [Chart: 18% Interview Conversion Rate]
          </div>
        </div>
        <div className="p-5 bg-slate-800 border border-slate-700 rounded-xl">
          <h3 className="font-semibold text-slate-300 mb-4">Top Match Categories</h3>
          <div className="h-40 flex items-center justify-center border border-dashed border-slate-700 rounded text-slate-500 text-sm">
            [Chart: AI / Machine Learning / Infrastructure]
          </div>
        </div>
      </div>
    </div>
  );
};
