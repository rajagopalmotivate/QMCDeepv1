import React from 'react';
import { DipoleMoment } from '../types';
import { ArrowUpRight, Magnet } from 'lucide-react';

interface DipolePanelProps {
  data: DipoleMoment;
}

const DipolePanel: React.FC<DipolePanelProps> = ({ data }) => {
  const maxComponent = Math.max(
    Math.abs(data.components.x), 
    Math.abs(data.components.y), 
    Math.abs(data.components.z),
    0.1 // Prevent divide by zero
  );

  const getPercent = (val: number) => Math.min(100, (Math.abs(val) / maxComponent) * 100);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center">
          <Magnet className="w-4 h-4 mr-2 text-indigo-600" />
          Electric Dipole Moment
        </h3>
        <span className="text-xs text-slate-500 italic">Static Charge Separation</span>
      </div>
      
      <div className="p-6 flex-grow flex flex-col justify-center">
        <div className="flex items-center justify-between mb-8">
            <div className="text-center w-full">
                <div className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Total Magnitude</div>
                <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold text-slate-800">{data.total.toFixed(3)}</span>
                    <span className="ml-2 text-sm font-bold text-slate-400">Debye</span>
                </div>
            </div>
        </div>

        <div className="space-y-4">
            {/* X Component */}
            <div className="flex items-center">
                <div className="w-8 text-xs font-bold text-slate-500">X</div>
                <div className="flex-grow bg-slate-100 rounded-full h-2.5 mx-3 relative overflow-hidden">
                    <div 
                        className={`absolute top-0 h-full rounded-full ${data.components.x >= 0 ? 'bg-indigo-500' : 'bg-red-500'}`}
                        style={{ 
                            left: '50%', 
                            width: `${getPercent(data.components.x) / 2}%`,
                            transform: data.components.x >= 0 ? 'none' : 'translateX(-100%)' 
                        }}
                    ></div>
                    {/* Center Marker */}
                    <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-300"></div>
                </div>
                <div className="w-16 text-right text-xs font-mono font-medium text-slate-700">
                    {data.components.x.toFixed(3)}
                </div>
            </div>

            {/* Y Component */}
            <div className="flex items-center">
                <div className="w-8 text-xs font-bold text-slate-500">Y</div>
                <div className="flex-grow bg-slate-100 rounded-full h-2.5 mx-3 relative overflow-hidden">
                     <div 
                        className={`absolute top-0 h-full rounded-full ${data.components.y >= 0 ? 'bg-indigo-500' : 'bg-red-500'}`}
                        style={{ 
                            left: '50%', 
                            width: `${getPercent(data.components.y) / 2}%`,
                            transform: data.components.y >= 0 ? 'none' : 'translateX(-100%)' 
                        }}
                    ></div>
                    <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-300"></div>
                </div>
                <div className="w-16 text-right text-xs font-mono font-medium text-slate-700">
                    {data.components.y.toFixed(3)}
                </div>
            </div>

            {/* Z Component */}
            <div className="flex items-center">
                <div className="w-8 text-xs font-bold text-slate-500">Z</div>
                <div className="flex-grow bg-slate-100 rounded-full h-2.5 mx-3 relative overflow-hidden">
                     <div 
                        className={`absolute top-0 h-full rounded-full ${data.components.z >= 0 ? 'bg-indigo-500' : 'bg-red-500'}`}
                        style={{ 
                            left: '50%', 
                            width: `${getPercent(data.components.z) / 2}%`,
                            transform: data.components.z >= 0 ? 'none' : 'translateX(-100%)' 
                        }}
                    ></div>
                    <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-300"></div>
                </div>
                <div className="w-16 text-right text-xs font-mono font-medium text-slate-700">
                    {data.components.z.toFixed(3)}
                </div>
            </div>
        </div>

        <div className="mt-6 flex items-center justify-center text-[10px] text-slate-400">
             <ArrowUpRight className="w-3 h-3 mr-1" />
             Vector Direction Analysis
        </div>
      </div>
    </div>
  );
};

export default DipolePanel;