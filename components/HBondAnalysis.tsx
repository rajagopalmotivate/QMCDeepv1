
import React from 'react';
import { HBondData } from '../types';
import { FlaskConical, MoveRight, Ruler, Waves } from 'lucide-react';

interface HBondAnalysisProps {
  data: HBondData;
}

const HBondAnalysis: React.FC<HBondAnalysisProps> = ({ data }) => {
  if (data.type === 'None') {
     return (
        <div className="bg-white rounded-xl border border-slate-200 p-8 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
           <FlaskConical className="w-12 h-12 text-slate-300 mb-4" />
           <h3 className="text-lg font-medium text-slate-600">No Significant Hydrogen Bond Detected</h3>
           <p className="text-sm text-slate-400 mt-2 max-w-md">
             The current simulation parameters or system type do not indicate a strong hydrogen bonding interaction that requires specialized classification.
           </p>
        </div>
     );
  }

  const isProper = data.type === 'Proper';
  const colorClass = isProper ? 'text-indigo-600' : 'text-cyan-600';
  const bgClass = isProper ? 'bg-indigo-50' : 'bg-cyan-50';
  const borderClass = isProper ? 'border-indigo-200' : 'border-cyan-200';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
       {/* Classification Card */}
       <div className={`rounded-xl border ${borderClass} ${bgClass} p-6 flex flex-col`}>
          <div className="flex items-center justify-between mb-4">
             <h3 className={`text-lg font-bold ${colorClass} flex items-center`}>
                <Waves className="w-5 h-5 mr-2" />
                {data.type} Hydrogen Bond
             </h3>
             <span className={`text-xs px-2 py-1 rounded bg-white border ${borderClass} font-mono font-medium ${colorClass}`}>
                Module 4 Analysis
             </span>
          </div>
          
          <p className="text-slate-700 text-sm leading-relaxed mb-6 flex-grow">
             {data.description}
          </p>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-white/80 p-4 rounded-lg border border-white/50 backdrop-blur-sm">
                <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Interaction Distance</div>
                <div className="text-2xl font-bold text-slate-800">{data.interactionDistance.toFixed(3)} Å</div>
                <div className="text-[10px] text-slate-500 mt-1">Equilibrium H···Y length</div>
             </div>
             <div className="bg-white/80 p-4 rounded-lg border border-white/50 backdrop-blur-sm">
                 {/* Visual Indicator of shift */}
                 <div className="flex items-center space-x-2 mb-1">
                    <div className={`h-2 w-2 rounded-full ${data.frequencyShift < 0 ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                       {data.frequencyShift < 0 ? 'Red Shift' : 'Blue Shift'}
                    </span>
                 </div>
                 <div className="text-2xl font-bold text-slate-800">
                    {data.frequencyShift > 0 ? '+' : ''}{data.frequencyShift.toFixed(1)} <span className="text-sm font-normal text-slate-500">cm⁻¹</span>
                 </div>
                 <div className="text-[10px] text-slate-500 mt-1">Vibrational Freq Change</div>
             </div>
          </div>
       </div>

       {/* Geometric Details Card */}
       <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
             <h3 className="text-sm font-semibold text-slate-900 flex items-center">
                <Ruler className="w-4 h-4 mr-2 text-indigo-600" />
                Geometric Parameters & Bond Lengths (Module 3)
             </h3>
          </div>
          <div className="p-6 flex-grow flex flex-col justify-center space-y-6">
             {/* Comparative Metric */}
             <div className="flex items-center justify-between">
                <div className="text-center">
                   <div className="text-sm font-medium text-slate-500 mb-1">Monomer X-H</div>
                   <div className="h-1 w-16 bg-slate-200 rounded mx-auto"></div>
                </div>
                <div className="flex-grow px-4 flex flex-col items-center">
                   <span className={`text-xs font-bold mb-1 ${data.bondLengthChange > 0 ? 'text-red-500' : 'text-blue-500'}`}>
                      {data.bondLengthChange > 0 ? 'Elongation' : 'Contraction'}
                   </span>
                   <div className="w-full h-8 relative flex items-center">
                      <div className="w-full border-t-2 border-dashed border-slate-300"></div>
                      <MoveRight className={`absolute right-0 w-4 h-4 text-slate-400`} />
                      <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-sm font-mono font-bold text-slate-800 border border-slate-200 rounded shadow-sm">
                         Δr = {data.bondLengthChange > 0 ? '+' : ''}{data.bondLengthChange.toFixed(4)} Å
                      </span>
                   </div>
                </div>
                <div className="text-center">
                   <div className="text-sm font-medium text-slate-500 mb-1">Complex X-H</div>
                   <div className={`h-1 w-20 rounded mx-auto ${data.bondLengthChange > 0 ? 'bg-indigo-400' : 'bg-cyan-400'}`}></div>
                </div>
             </div>

             <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Detailed Geometric Analysis</h4>
                <p className="text-sm text-slate-700 leading-relaxed">
                   {data.keyGeometricParams}
                </p>
             </div>
          </div>
       </div>
    </div>
  );
};

export default HBondAnalysis;
