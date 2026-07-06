import React from 'react';

export const Applications: React.FC = () => {
  const applications = [
    { id: '1', company: 'DeepMind', title: 'Senior AI Engineer', status: 'Applied', date: '2026-07-05' },
    { id: '2', company: 'Anthropic', title: 'Research Engineer', status: 'Interviewing', date: '2026-07-03' },
  ];

  return (
    <div className="space-y-6 text-white p-6">
      <h1 className="text-2xl font-bold">Job Applications Tracker</h1>
      <div className="overflow-x-auto bg-slate-800 border border-slate-700 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-700 bg-slate-900/50 text-slate-400 text-sm">
              <th className="p-4">Company</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/80 text-sm">
            {applications.map((app) => (
              <tr key={app.id} className="hover:bg-slate-700/30">
                <td className="p-4 font-semibold text-white">{app.company}</td>
                <td className="p-4 text-slate-300">{app.title}</td>
                <td className="p-4">
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-950 text-blue-400 border border-blue-800">
                    {app.status}
                  </span>
                </td>
                <td className="p-4 text-slate-400">{app.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
