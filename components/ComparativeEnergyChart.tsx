import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Label,
  Legend
} from 'recharts';
import { SavedCalculation } from '../types';

interface ComparativeEnergyChartProps {
  calculations: SavedCalculation[];
}

const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#d97706', '#9333ea'];

const ComparativeEnergyChart: React.FC<ComparativeEnergyChartProps> = ({ calculations }) => {
  if (calculations.length === 0) return null;

  // Transform data for Recharts: Need a unified X-axis (distance)
  // We assume distances might not align perfectly, but for plotting lines we can just overlay them
  // or we need to merge them. For separate lines in Recharts, it's often easier to have an array of objects
  // where each object has { distance, calc1_energy, calc2_energy }.
  // However, since x-values might differ, we can use multiple Line components with separate data arrays if we strictly match axis type,
  // OR simpler: just find the union of all distances if they are discrete steps. 
  // Given the app uses fixed steps, they usually align if parameters are same.
  // If they don't align, Recharts 'category' axis won't work well for numbers. 'number' axis is better.
  
  // Strategy: Create a unified dataset is complex if X values mismatch.
  // Recharts allows specifying `dataKey` for X on the Line, but the XAxis needs a domain.
  
  // Simplified approach: Merge data into one array by distance (rounding to 3 decimals to match)
  const dataMap = new Map<string, any>();
  
  calculations.forEach((calc, idx) => {
    calc.result.estimatedData.forEach(point => {
      const dKey = point.distance.toFixed(3);
      if (!dataMap.has(dKey)) {
        dataMap.set(dKey, { distance: parseFloat(dKey) });
      }
      const entry = dataMap.get(dKey);
      entry[`energy_${calc.id}`] = point.energy;
    });
  });

  const chartData = Array.from(dataMap.values()).sort((a, b) => a.distance - b.distance);

  // Calculate domain
  const allEnergies = calculations.flatMap(c => c.result.estimatedData.map(d => d.energy));
  const minEnergy = Math.min(...allEnergies);
  const maxEnergy = Math.max(...allEnergies);
  const padding = (maxEnergy - minEnergy) * 0.1;

  return (
    <div className="w-full h-[500px] bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">Comparative Potential Energy Surface</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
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
            labelFormatter={(label: number) => `Distance: ${label} Å`}
          />
          <Legend verticalAlign="top" height={36} />
          {calculations.map((calc, idx) => (
            <Line
              key={calc.id}
              name={calc.name}
              type="monotone"
              dataKey={`energy_${calc.id}`}
              stroke={COLORS[idx % COLORS.length]}
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ComparativeEnergyChart;