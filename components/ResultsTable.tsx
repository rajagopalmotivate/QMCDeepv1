import React from 'react';
import { PlotPoint } from '../types';
import { ChevronRight } from 'lucide-react';

interface ResultsTableProps {
  data: PlotPoint[];
  selectedDistance: number | null;
  onSelect: (distance: number) => void;
}

const ResultsTable: React.FC<ResultsTableProps> = ({ data, selectedDistance, onSelect }) => {
  // We will display up to 10 points evenly spaced if the dataset is larger, 
  // or all points if less than or equal to 10 to satisfy the "Table of 10 computations" request nicely.
  // However, scrolling is also fine. Let's just show all but make it scrollable, 
  // and highlight the selected one.
  
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col h-[400px]">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
        <h3 className="text-sm font-semibold text-slate-900">Computed Data Points</h3>
        <p className="text-xs text-slate-500">Select a row to visualize geometry</p>
      </div>
      <div className="overflow-y-auto flex-grow">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50 sticky top-0">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Step</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Distance (Å)</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Energy (Ha)</th>
              <th scope="col" className="relative px-6 py-3">
                <span className="sr-only">View</span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {data.map((point, index) => (
              <tr 
                key={index} 
                onClick={() => onSelect(point.distance)}
                className={`cursor-pointer transition-colors ${
                  selectedDistance === point.distance ? 'bg-blue-50' : 'hover:bg-slate-50'
                }`}
              >
                <td className="px-6 py-3 whitespace-nowrap text-xs text-slate-500 font-mono">
                  {index + 1}
                </td>
                <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-slate-900">
                  {point.distance.toFixed(3)}
                </td>
                <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-600 font-mono">
                  {point.energy.toFixed(5)}
                </td>
                <td className="px-6 py-3 whitespace-nowrap text-right text-sm font-medium">
                  {selectedDistance === point.distance && (
                    <ChevronRight className="w-4 h-4 text-blue-600 inline-block" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultsTable;