import React from 'react';
import { HomoLumoData } from '../types';

interface OrbitalLevelsProps {
  data: HomoLumoData;
}

const OrbitalLevels: React.FC<OrbitalLevelsProps> = ({ data }) => {
  // Convert Hartrees to eV for display purposes if needed, but the gap is already in eV.
  // 1 Hartree = 27.2114 eV
  const homoEv = data.homoEnergy * 27.2114;
  const lumoEv = data.lumoEnergy * 27.2114;
  
  return (
    <div className="flex items-center justify-center p-6 bg-white rounded-xl border border-slate-200 shadow-sm h-full min-h-[300px]">
      <div className="relative w-48 h-64">
        {/* Y Axis Line */}
        <div className="absolute left-0 top-0 bottom-0 w-px bg-slate-300">
          <div className="absolute top-0 -left-3 text-xs text-slate-400">E</div>
          <div className="absolute -bottom-2 -left-2 transform -translate-x-1/2">▲</div>
        </div>

        {/* LUMO Level */}
        <div className="absolute top-10 left-4 right-0 group">
          <div className="h-0.5 bg-red-500 w-full shadow-sm"></div>
          <div className="absolute -top-6 right-0 text-right">
            <span className="text-xs font-bold text-red-600 block">LUMO</span>
            <span className="text-xs text-slate-500 font-mono">{data.lumoEnergy.toFixed(3)} Ha</span>
          </div>
        </div>

        {/* Gap Indicator */}
        <div className="absolute top-10 bottom-32 left-1/2 w-px border-l-2 border-dashed border-slate-300 transform -translate-x-1/2 flex items-center justify-center">
             <div className="bg-slate-50 px-2 py-1 rounded border border-slate-200 text-xs font-medium text-slate-600 whitespace-nowrap z-10">
               Gap: {data.gap.toFixed(2)} eV
             </div>
        </div>

        {/* HOMO Level */}
        <div className="absolute bottom-32 left-4 right-0 group">
          <div className="h-0.5 bg-blue-600 w-full shadow-sm"></div>
           {/* Electrons representation (up/down arrows) */}
           <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 flex space-x-1">
              <span className="text-blue-600 font-bold">↑</span>
              <span className="text-blue-600 font-bold">↓</span>
           </div>
          <div className="absolute -bottom-8 right-0 text-right">
            <span className="text-xs font-bold text-blue-700 block">HOMO</span>
            <span className="text-xs text-slate-500 font-mono">{data.homoEnergy.toFixed(3)} Ha</span>
          </div>
        </div>
        
        <div className="absolute bottom-0 w-full text-center text-xs text-slate-400 italic">
          Frontier Orbitals
        </div>
      </div>
    </div>
  );
};

export default OrbitalLevels;