import React from 'react';
import { HessianData } from '../types';
import { Activity } from 'lucide-react';

interface VibrationalAnalysisProps {
  data: HessianData;
}

const VibrationalAnalysis: React.FC<VibrationalAnalysisProps> = ({ data }) => {
  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex-grow">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center">
            <Activity className="w-4 h-4 mr-2 text-indigo-600" />
            Vibrational Modes (Hessian)
          </h3>
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
             ZPE: {data.zeroPointEnergy.toFixed(5)} Ha
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Mode #</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Frequency (cm⁻¹)</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Intensity (km/mol)</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Symmetry</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {data.modes.map((mode) => (
                <tr key={mode.index} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{mode.index}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-mono">
                    {mode.frequency.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {mode.intensity.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      {mode.symmetry}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 text-sm text-indigo-900">
        <h4 className="font-semibold mb-2">Analysis</h4>
        <p>{data.summary}</p>
      </div>
    </div>
  );
};

export default VibrationalAnalysis;
