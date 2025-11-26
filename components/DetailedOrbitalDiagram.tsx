import React, { useState } from 'react';
import { OrbitalLevel } from '../types';
import { ZoomIn, ZoomOut, RefreshCw, MousePointer2 } from 'lucide-react';

interface DetailedOrbitalDiagramProps {
  orbitals: OrbitalLevel[];
  homoEnergy: number;
  lumoEnergy: number;
}

const DetailedOrbitalDiagram: React.FC<DetailedOrbitalDiagramProps> = ({ orbitals, homoEnergy, lumoEnergy }) => {
  const [hoveredOrbital, setHoveredOrbital] = useState<OrbitalLevel | null>(null);
  const [zoom, setZoom] = useState(1);

  // Sort orbitals by energy
  const sortedOrbitals = [...orbitals].sort((a, b) => b.energy - a.energy);
  
  if (sortedOrbitals.length === 0) return null;

  // Determine scale
  const maxE = Math.max(...sortedOrbitals.map(o => o.energy));
  const minE = Math.min(...sortedOrbitals.map(o => o.energy));
  // Add padding
  const padding = (maxE - minE) * 0.15;
  const domainMax = maxE + padding;
  const domainMin = minE - padding;
  const range = domainMax - domainMin;

  const containerHeight = 450; // Base visible height
  const contentHeight = Math.max(containerHeight, containerHeight * zoom);
  
  const width = 500; // SVG internal width
  const chartPadding = { top: 40, bottom: 40, left: 80, right: 140 };
  const drawHeight = contentHeight - chartPadding.top - chartPadding.bottom;

  const yScale = (energy: number) => {
    // Fraction from bottom (0 to 1)
    const fraction = (energy - domainMin) / range;
    // Y in SVG: Top is 0. So we want (1-fraction) * drawHeight + topPadding
    return chartPadding.top + (1 - fraction) * drawHeight;
  };

  const homoY = yScale(homoEnergy);
  const lumoY = yScale(lumoEnergy);

  return (
    <div className="w-full h-full bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
      {/* Header / Controls */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div className="flex items-center space-x-6">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Molecular Orbitals</h3>
          
          {/* Legend */}
          <div className="flex items-center space-x-4 text-xs hidden sm:flex">
             <div className="flex items-center">
               <div className="w-2 h-2 bg-blue-600 rounded-full mr-1.5"></div>
               <span className="text-slate-600 font-medium">Occupied</span>
             </div>
             <div className="flex items-center">
               <div className="w-2 h-2 bg-red-500 rounded-full mr-1.5"></div>
               <span className="text-slate-600 font-medium">Virtual</span>
             </div>
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center bg-white rounded-lg border border-slate-200 p-0.5 shadow-sm">
           <button 
             onClick={() => setZoom(Math.max(1, zoom - 0.5))}
             className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-md disabled:opacity-50 transition-colors"
             disabled={zoom <= 1}
             title="Zoom Out"
           >
             <ZoomOut className="w-4 h-4" />
           </button>
           <span className="text-xs font-mono w-12 text-center text-slate-700 font-medium">{zoom.toFixed(1)}x</span>
           <button 
             onClick={() => setZoom(Math.min(10, zoom + 0.5))}
             className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-md transition-colors"
             title="Zoom In"
           >
             <ZoomIn className="w-4 h-4" />
           </button>
           <div className="w-px h-4 bg-slate-200 mx-1"></div>
           <button 
             onClick={() => setZoom(1)}
             className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-md transition-colors"
             title="Reset Zoom"
           >
             <RefreshCw className="w-3.5 h-3.5" />
           </button>
        </div>
      </div>
      
      {/* Scrollable Area */}
      <div className="flex-grow overflow-y-auto overflow-x-hidden relative custom-scrollbar bg-slate-50/20">
        <div className="w-full flex justify-center" style={{ height: contentHeight }}>
          <svg viewBox={`0 0 ${width} ${contentHeight}`} className="w-full h-full overflow-visible">
            <defs>
               <pattern id="grid" width="100" height="20" patternUnits="userSpaceOnUse">
                 <path d="M 0 20 L 100 20" fill="none" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2 2"/>
               </pattern>
            </defs>

            {/* Background Grid */}
            <rect x={chartPadding.left} y={chartPadding.top} width={width - chartPadding.right - chartPadding.left} height={drawHeight} fill="url(#grid)" />

            {/* Main Axis Line */}
            <line 
              x1={chartPadding.left} 
              y1={chartPadding.top} 
              x2={chartPadding.left} 
              y2={contentHeight - chartPadding.bottom} 
              stroke="#94a3b8" 
              strokeWidth="2" 
            />
            
            {/* Axis Labels */}
             <text 
              x={chartPadding.left - 15} 
              y={contentHeight / 2} 
              transform={`rotate(-90, ${chartPadding.left - 15}, ${contentHeight / 2})`}
              textAnchor="middle" 
              fill="#94a3b8" 
              fontSize="12" 
              fontWeight="bold"
              style={{ pointerEvents: 'none' }}
            >
              Energy (Hartree)
            </text>
            
            {/* Gap Highlight Box */}
            <rect 
              x={chartPadding.left}
              y={lumoY}
              width={width - chartPadding.right - chartPadding.left}
              height={Math.max(0, homoY - lumoY)}
              fill="rgba(241, 245, 249, 0.6)" // lighter slate
              stroke="#cbd5e1"
              strokeDasharray="4 4"
            />
            
            {/* Gap Label - Centered in gap */}
            {Math.abs(homoY - lumoY) > 20 && (
                <g className="animate-fadeIn">
                    <rect 
                        x={(width - chartPadding.right + chartPadding.left) / 2 - 45} 
                        y={(homoY + lumoY) / 2 - 11}
                        width="90"
                        height="22"
                        rx="11"
                        fill="white"
                        stroke="#e2e8f0"
                        className="shadow-sm"
                    />
                    <text 
                        x={(width - chartPadding.right + chartPadding.left) / 2} 
                        y={(homoY + lumoY) / 2} 
                        dy=".35em"
                        textAnchor="middle" 
                        fill="#64748b" 
                        fontSize="11"
                        fontWeight="600"
                    >
                        ΔE = {((lumoEnergy - homoEnergy) * 27.2114).toFixed(2)} eV
                    </text>
                </g>
            )}

            {/* Orbitals */}
            {sortedOrbitals.map((orb) => {
              const y = yScale(orb.energy);
              const isHovered = hoveredOrbital?.id === orb.id;
              const isOccupied = orb.occupation > 0;
              const color = isOccupied ? '#2563eb' : '#ef4444'; // Blue / Red
              const labelColor = isOccupied ? '#1e40af' : '#b91c1c';
              const opacity = hoveredOrbital && hoveredOrbital.id !== orb.id ? 0.4 : 1;
              
              return (
                <g 
                  key={orb.id} 
                  className="cursor-pointer transition-all duration-300 ease-out"
                  style={{ opacity }}
                  onMouseEnter={() => setHoveredOrbital(orb)}
                  onMouseLeave={() => setHoveredOrbital(null)}
                >
                  {/* Invisible Hit Area for easier hovering */}
                  <rect 
                    x={chartPadding.left - 20} 
                    y={y - 8} 
                    width={width - chartPadding.left + 20} 
                    height={16} 
                    fill="transparent" 
                  />

                  {/* Level Line */}
                  <line 
                    x1={chartPadding.left + 10} 
                    x2={width - chartPadding.right} 
                    y1={y} 
                    y2={y} 
                    stroke={color} 
                    strokeWidth={isHovered ? 3 : 2} 
                    strokeLinecap="round"
                    className="transition-all duration-200"
                  />

                  {/* Electrons - Drawn as arrows */}
                  <g transform={`translate(${(chartPadding.left + 10 + width - chartPadding.right) / 2}, ${y})`}>
                     {orb.occupation >= 1 && (
                       <path d="M -6 5 L -6 -5 L -9 -2 M -6 -5 L -3 -2" stroke={color} strokeWidth="2" fill="none" />
                     )}
                     {orb.occupation === 2 && (
                       <path d="M 6 -5 L 6 5 L 3 2 M 6 5 L 9 2" stroke={color} strokeWidth="2" fill="none" />
                     )}
                  </g>

                  {/* Label (Right) */}
                  <text 
                    x={width - chartPadding.right + 15} 
                    y={y} 
                    dy=".35em" 
                    fill={labelColor} 
                    fontSize={zoom > 1.5 ? "13" : "12"}
                    fontWeight={orb.label.includes('HOMO') || orb.label.includes('LUMO') ? "800" : "500"}
                    className="transition-all"
                  >
                    {orb.label}
                  </text>
                  
                  {/* Energy (Left) */}
                  <text 
                    x={chartPadding.left - 10} 
                    y={y} 
                    dy=".35em" 
                    textAnchor="end"
                    fill="#64748b" 
                    fontSize="11"
                    fontFamily="monospace"
                    fontWeight="500"
                  >
                    {orb.energy.toFixed(3)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      
      {/* Footer / Detail Bar */}
      <div className="bg-slate-50 border-t border-slate-100 p-3 h-12 flex items-center justify-between text-xs">
         {hoveredOrbital ? (
            <div className="flex items-center w-full justify-between animate-fadeIn text-slate-700">
               <div className="flex items-center">
                 <MousePointer2 className="w-3.5 h-3.5 mr-2 text-indigo-500" />
                 <span className="font-bold mr-2 text-indigo-700">{hoveredOrbital.label}</span>
                 <span className="px-2 py-0.5 bg-white border border-slate-200 rounded text-slate-500 font-mono">
                   {hoveredOrbital.energy.toFixed(5)} Ha
                 </span>
               </div>
               <div className="font-mono font-medium text-indigo-600">
                  {(hoveredOrbital.energy * 27.2114).toFixed(3)} eV
               </div>
            </div>
         ) : (
            <div className="text-slate-400 italic flex items-center w-full justify-center">
               Hover over an energy level to see details
            </div>
         )}
      </div>
    </div>
  );
};

export default DetailedOrbitalDiagram;