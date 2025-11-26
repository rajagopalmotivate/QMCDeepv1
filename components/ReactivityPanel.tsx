
import React from 'react';
import { BrainCircuit } from 'lucide-react';

interface ReactivityPanelProps {
  homo: number; // Hartree
  lumo: number; // Hartree
}

const ReactivityPanel: React.FC<ReactivityPanelProps> = ({ homo, lumo }) => {
  // Convert Hartree to eV for display calculations
  const HaToeV = 27.2114;
  const homoEv = homo * HaToeV;
  const lumoEv = lumo * HaToeV;
  
  // Calculate Global Reactivity Descriptors (Koopmans' approximation)
  // Ionization Potential (I) ≈ -E_HOMO
  // Electron Affinity (A) ≈ -E_LUMO
  const I = -homoEv;
  const A = -lumoEv;
  
  // Chemical Potential (μ) = -(I + A) / 2 = (HOMO + LUMO) / 2
  const chemicalPotential = (homoEv + lumoEv) / 2;
  
  // Chemical Hardness (η) = (I - A) / 2 = (LUMO - HOMO) / 2
  const hardness = (lumoEv - homoEv) / 2;
  
  // Global Softness (S) = 1 / (2η)
  const softness = 1 / (2 * hardness);
  
  // Electrophilicity Index (ω) = μ² / (2η)
  const electrophilicity = (chemicalPotential * chemicalPotential) / (2 * hardness);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center">
          <BrainCircuit className="w-4 h-4 mr-2 text-indigo-600" />
          FMO Reactivity Descriptors
        </h3>
        <span className="text-xs text-slate-500 italic">Electronic Structure Trends</span>
      </div>
      
      <div className="p-5 flex-grow grid grid-cols-1 gap-4">
        <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Chemical Hardness (η)</div>
                <div className="text-lg font-bold text-slate-800">{hardness.toFixed(3)} <span className="text-xs font-normal text-slate-500">eV</span></div>
                <div className="text-[10px] text-slate-400 mt-1">Resistance to charge transfer. Harder = More stable.</div>
            </div>
            
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Global Softness (S)</div>
                <div className="text-lg font-bold text-slate-800">{softness.toFixed(3)} <span className="text-xs font-normal text-slate-500">eV⁻¹</span></div>
                <div className="text-[10px] text-slate-400 mt-1">Ease of polarization. Softer = More reactive.</div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Chemical Potential (μ)</div>
                <div className="text-lg font-bold text-slate-800">{chemicalPotential.toFixed(3)} <span className="text-xs font-normal text-slate-500">eV</span></div>
                <div className="text-[10px] text-slate-400 mt-1">Tendency of electrons to escape.</div>
            </div>
            
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Electrophilicity (ω)</div>
                <div className="text-lg font-bold text-slate-800">{electrophilicity.toFixed(3)} <span className="text-xs font-normal text-slate-500">eV</span></div>
                <div className="text-[10px] text-slate-400 mt-1">Propensity to accept electrons.</div>
            </div>
        </div>
        
        <div className="text-xs text-slate-500 bg-white border border-slate-100 p-3 rounded-lg">
            Calculated using Frontier Molecular Orbital theory (Koopmans' theorem approximation). These indices provide insight into the global reactivity, stability, and likely behavior in chemical reactions (e.g., HSAB principle).
        </div>
      </div>
    </div>
  );
};

export default ReactivityPanel;
