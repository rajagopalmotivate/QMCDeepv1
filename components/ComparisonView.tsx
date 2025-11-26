import React from 'react';
import { SavedCalculation } from '../types';
import ComparativeEnergyChart from './ComparativeEnergyChart';
import OrbitalLevels from './OrbitalLevels';
import { ArrowRightLeft, Table2 } from 'lucide-react';

interface ComparisonViewProps {
  calculations: SavedCalculation[];
}

const ComparisonView: React.FC<ComparisonViewProps> = ({ calculations }) => {
  if (calculations.length < 2) {
    return (
      <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-slate-200 border-dashed">
        Please select at least 2 calculations from the History tab to compare.
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Energy Comparison */}
      <section>
         <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <ArrowRightLeft className="w-5 h-5 mr-2 text-indigo-600" />
            Potential Energy Surface Comparison
         </h3>
         <ComparativeEnergyChart calculations={calculations} />
      </section>

      {/* 2. Summary Table */}
      <section>
         <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <Table2 className="w-5 h-5 mr-2 text-indigo-600" />
            Key Parameters Comparison
         </h3>
         <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
               <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50">
                     <tr>
                        <th className="px-6 py-3 text-left font-medium text-slate-500 uppercase tracking-wider">Parameter</th>
                        {calculations.map(c => (
                           <th key={c.id} className="px-6 py-3 text-left font-bold text-slate-700 bg-slate-100/50 border-l border-slate-200">
                              {c.name}
                           </th>
                        ))}
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                     <tr>
                        <td className="px-6 py-4 font-medium text-slate-600">Functional</td>
                        {calculations.map(c => (
                           <td key={c.id} className="px-6 py-4 text-slate-800 border-l border-slate-200">
                              {c.params.functionalType === 'DM21' ? `Neural (${c.params.functional})` : `DFT (${c.params.functional})`}
                           </td>
                        ))}
                     </tr>
                     <tr>
                        <td className="px-6 py-4 font-medium text-slate-600">Basis Set</td>
                        {calculations.map(c => (
                           <td key={c.id} className="px-6 py-4 text-slate-800 border-l border-slate-200">
                              {c.params.basisSet}
                           </td>
                        ))}
                     </tr>
                     <tr>
                        <td className="px-6 py-4 font-medium text-slate-600">Scan Range</td>
                        {calculations.map(c => (
                           <td key={c.id} className="px-6 py-4 text-slate-800 border-l border-slate-200 font-mono text-xs">
                              {c.params.minDist} - {c.params.maxDist} Å
                           </td>
                        ))}
                     </tr>
                     <tr>
                        <td className="px-6 py-4 font-medium text-slate-600">HOMO Energy</td>
                        {calculations.map(c => (
                           <td key={c.id} className="px-6 py-4 text-blue-600 border-l border-slate-200 font-mono">
                              {c.result.homoLumo.homoEnergy.toFixed(4)} Ha
                           </td>
                        ))}
                     </tr>
                     <tr>
                        <td className="px-6 py-4 font-medium text-slate-600">LUMO Energy</td>
                        {calculations.map(c => (
                           <td key={c.id} className="px-6 py-4 text-red-600 border-l border-slate-200 font-mono">
                              {c.result.homoLumo.lumoEnergy.toFixed(4)} Ha
                           </td>
                        ))}
                     </tr>
                     <tr>
                        <td className="px-6 py-4 font-medium text-slate-600">Gap</td>
                        {calculations.map(c => (
                           <td key={c.id} className="px-6 py-4 text-slate-800 border-l border-slate-200 font-bold">
                              {c.result.homoLumo.gap.toFixed(3)} eV
                           </td>
                        ))}
                     </tr>
                     <tr>
                        <td className="px-6 py-4 font-medium text-slate-600">Dipole Moment</td>
                        {calculations.map(c => (
                           <td key={c.id} className="px-6 py-4 text-slate-600 border-l border-slate-200 italic">
                               {/* Extracting from summary/report if available, otherwise generic */}
                               See Report
                           </td>
                        ))}
                     </tr>
                  </tbody>
               </table>
            </div>
         </div>
      </section>

      {/* 3. Side-by-Side Orbitals */}
      <section>
         <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <ArrowRightLeft className="w-5 h-5 mr-2 text-indigo-600" />
            Molecular Orbital Diagram Comparison
         </h3>
         <div className={`grid grid-cols-1 ${calculations.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-6`}>
            {calculations.map(c => (
               <div key={c.id} className="flex flex-col">
                  <h4 className="text-center font-bold text-slate-700 mb-2">{c.name}</h4>
                  <div className="h-[400px]">
                     <OrbitalLevels data={c.result.homoLumo} />
                  </div>
               </div>
            ))}
         </div>
      </section>
    </div>
  );
};

export default ComparisonView;