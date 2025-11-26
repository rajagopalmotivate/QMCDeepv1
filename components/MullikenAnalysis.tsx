
import React from 'react';
import { MullikenAtom } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine, Label } from 'recharts';
import { Zap } from 'lucide-react';

interface MullikenAnalysisProps {
  data: MullikenAtom[];
}

const MullikenAnalysis: React.FC<MullikenAnalysisProps> = ({ data }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between flex-shrink-0">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center">
          <Zap className="w-4 h-4 mr-2 text-indigo-600" />
          Mulliken Population Analysis
        </h3>
        <span className="text-xs text-slate-500 italic">Atomic Charge Distribution</span>
      </div>
      
      <div className="p-4 flex-grow flex flex-col overflow-y-auto">
        <div className="h-[250px] w-full flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="symbol" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b' }} axisLine={false} tickLine={false}>
                 <Label value="Charge (e)" angle={-90} position="insideLeft" style={{ textAnchor: 'middle', fill: '#94a3b8' }} />
              </YAxis>
              <Tooltip 
                cursor={{ fill: '#f1f5f9' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(value: number) => [value.toFixed(3), 'Charge']}
              />
              <ReferenceLine y={0} stroke="#cbd5e1" />
              <Bar dataKey="charge" radius={[4, 4, 0, 0]} barSize={40}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.charge > 0 ? '#ef4444' : '#2563eb'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2 flex-shrink-0">
            {data.map((atom, idx) => (
                <div key={idx} className="bg-slate-50 rounded-lg p-2 border border-slate-100 flex justify-between items-center">
                    <span className="font-bold text-slate-700">{atom.symbol}<sub className="text-[10px] text-slate-400">{atom.index}</sub></span>
                    <span className={`font-mono text-sm ${atom.charge > 0 ? 'text-red-600' : 'text-blue-600'}`}>
                        {atom.charge > 0 ? '+' : ''}{atom.charge.toFixed(3)}
                    </span>
                </div>
            ))}
        </div>
        
        <div className="mt-4 text-xs text-slate-500 leading-relaxed bg-indigo-50/50 p-3 rounded-lg border border-indigo-50 flex-shrink-0">
           <strong>Interpretation:</strong> Positive values (Red) indicate electron deficiency (donors), while negative values (Blue) indicate electron accumulation (acceptors). Large differences between bonded atoms suggest significant polarization or charge transfer.
        </div>
      </div>
    </div>
  );
};

export default MullikenAnalysis;
