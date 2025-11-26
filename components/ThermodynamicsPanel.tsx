
import React from 'react';
import { ThermodynamicsData } from '../types';
import { Thermometer, Flame, Wind, Activity } from 'lucide-react';

interface ThermodynamicsPanelProps {
  data: ThermodynamicsData;
}

const ThermodynamicsPanel: React.FC<ThermodynamicsPanelProps> = ({ data }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center">
          <Thermometer className="w-4 h-4 mr-2 text-indigo-600" />
          Thermodynamic Properties
        </h3>
        <span className="text-xs text-slate-500 italic">@ {data.temperature} K</span>
      </div>
      
      <div className="p-6 grid grid-cols-2 gap-4 flex-grow">
         {/* Enthalpy */}
         <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col justify-center">
            <div className="flex items-center mb-2 text-slate-500">
               <Flame className="w-4 h-4 mr-2 text-orange-500" />
               <span className="text-xs font-bold uppercase tracking-wider">Enthalpy (H)</span>
            </div>
            <div className="text-lg font-bold text-slate-800 font-mono">
               {data.enthalpy.toFixed(5)} <span className="text-xs font-normal text-slate-500">Ha</span>
            </div>
         </div>

         {/* Gibbs Free Energy */}
         <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col justify-center">
            <div className="flex items-center mb-2 text-slate-500">
               <Activity className="w-4 h-4 mr-2 text-green-500" />
               <span className="text-xs font-bold uppercase tracking-wider">Gibbs Free Energy (G)</span>
            </div>
            <div className="text-lg font-bold text-slate-800 font-mono">
               {data.gibbsFreeEnergy.toFixed(5)} <span className="text-xs font-normal text-slate-500">Ha</span>
            </div>
         </div>

         {/* Entropy */}
         <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col justify-center col-span-2">
            <div className="flex items-center mb-2 text-slate-500">
               <Wind className="w-4 h-4 mr-2 text-blue-500" />
               <span className="text-xs font-bold uppercase tracking-wider">Entropy (S)</span>
            </div>
            <div className="text-lg font-bold text-slate-800 font-mono">
               {data.entropy.toFixed(3)} <span className="text-xs font-normal text-slate-500">cal/mol·K</span>
            </div>
         </div>
      </div>
    </div>
  );
};

export default ThermodynamicsPanel;
