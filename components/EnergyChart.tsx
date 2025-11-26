import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Label
} from 'recharts';
import { PlotPoint } from '../types';

interface EnergyChartProps {
  data: PlotPoint[];
}

const EnergyChart: React.FC<EnergyChartProps> = ({ data }) => {
  if (data.length === 0) return null;

  // Find min/max for domain auto-scaling
  const minEnergy = Math.min(...data.map(d => d.energy));
  const maxEnergy = Math.max(...data.map(d => d.energy));
  const padding = (maxEnergy - minEnergy) * 0.1;

  return (
    <div className="w-full h-[400px] bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">Potential Energy Surface (Estimated)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 20, right: 30, left: 60, bottom: 40 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            dataKey="distance" 
            type="number" 
            domain={['auto', 'auto']}
            tick={{ fill: '#64748b' }}
          >
            <Label value="Bond Length (Å)" offset={0} position="bottom" fill="#64748b" />
          </XAxis>
          <YAxis 
            domain={[minEnergy - padding, maxEnergy + padding]}
            tickFormatter={(value) => value.toFixed(3)}
            tick={{ fill: '#64748b' }}
          >
             <Label value="Energy (Hartree)" angle={-90} position="insideLeft" fill="#64748b" style={{ textAnchor: 'middle' }} />
          </YAxis>
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value: number) => [value.toFixed(5) + ' Ha', 'Energy']}
            labelFormatter={(label: number) => `Distance: ${label.toFixed(2)} Å`}
          />
          <Line
            type="monotone"
            dataKey="energy"
            stroke="#2563eb"
            strokeWidth={3}
            dot={{ r: 4, fill: '#2563eb' }}
            activeDot={{ r: 8 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EnergyChart;
