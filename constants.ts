
import { Atom, MoleculePreset } from './types';

export const ATOMS: Atom[] = [
  { symbol: 'H', name: 'Hydrogen', number: 1, color: '#FFFFFF', radius: 53 },
  { symbol: 'He', name: 'Helium', number: 2, color: '#D9FFFF', radius: 31 },
  { symbol: 'Li', name: 'Lithium', number: 3, color: '#CC80FF', radius: 167 },
  { symbol: 'Be', name: 'Beryllium', number: 4, color: '#C2FF00', radius: 112 },
  { symbol: 'B', name: 'Boron', number: 5, color: '#FFB5B5', radius: 87 },
  { symbol: 'C', name: 'Carbon', number: 6, color: '#909090', radius: 67 },
  { symbol: 'N', name: 'Nitrogen', number: 7, color: '#3050F8', radius: 56 },
  { symbol: 'O', name: 'Oxygen', number: 8, color: '#FF0D0D', radius: 48 },
  { symbol: 'F', name: 'Fluorine', number: 9, color: '#90E050', radius: 42 },
  { symbol: 'Ne', name: 'Neon', number: 10, color: '#B3E3F5', radius: 38 },
];

export const MOLECULE_PRESETS: MoleculePreset[] = [
  { id: 'FH', name: 'F-H (Hydrogen Fluoride)', previewAtoms: ['F', 'H'] },
  { id: 'HOH', name: 'HO-H (Water - OH Stretch)', previewAtoms: ['O', 'H'] },
  { id: 'F3CH', name: 'F3C-H (Trifluoromethane - CH Stretch)', previewAtoms: ['C', 'H'] },
  { id: 'H3CH', name: 'H3C-H (Methane - CH Stretch)', previewAtoms: ['C', 'H'] },
  { id: 'FH_NCH', name: 'F-H···NCH (Proper H-Bond)', previewAtoms: ['F', 'N'] },
  { id: 'FH_NH3', name: 'F-H···NH3 (Proper H-Bond)', previewAtoms: ['F', 'N'] },
  { id: 'FH_OH2', name: 'F-H···OH2 (Proper H-Bond)', previewAtoms: ['F', 'O'] },
  { id: 'HOH_NCH', name: 'HO-H···NCH (Proper H-Bond)', previewAtoms: ['O', 'N'] },
  { id: 'FH_OCH2', name: 'F-H···OCH2 (Proper H-Bond)', previewAtoms: ['F', 'O'] },
  { id: 'F3CH_NCH', name: 'F3C-H···NCH (Improper H-Bond)', previewAtoms: ['C', 'N'] },
  { id: 'H3CH_NCH', name: 'H3C-H···NCH (Improper H-Bond)', previewAtoms: ['C', 'N'] },
  { id: 'F3CH_FH', name: 'F3C-H···FH (Improper H-Bond)', previewAtoms: ['C', 'F'] },
  { id: 'F3CH_OH2', name: 'F3C-H···OH2 (Improper H-Bond)', previewAtoms: ['C', 'O'] },
  { id: 'F3CH_OC', name: 'F3C-H···OC (Improper H-Bond)', previewAtoms: ['C', 'O'] },
  { id: 'H3CH_NH3', name: 'H3C-H···NH3 (Improper H-Bond)', previewAtoms: ['C', 'N'] },
];

export const DM21_VARIANTS = [
  { id: 'DM21', name: 'DM21', description: 'Trained on molecules, fractional charge, & fractional spin.' },
  { id: 'DM21m', name: 'DM21m', description: 'Trained on molecules dataset only.' },
  { id: 'DM21mc', name: 'DM21mc', description: 'Trained on molecules & fractional charge constraints.' },
  { id: 'DM21mu', name: 'DM21mu', description: 'Trained on molecules & electron gas constraints.' },
];

export const TRADITIONAL_FUNCTIONALS = [
  { id: 'b3lyp', name: 'B3LYP', description: 'Hybrid functional, extremely popular for organic molecules.' },
  { id: 'pbe', name: 'PBE', description: 'GGA functional, widely used in physics and chemistry.' },
  { id: 'scan', name: 'SCAN', description: 'Meta-GGA functional, accurate for diverse systems.' },
  { id: 'wb97x-d', name: 'ωB97X-D', description: 'Range-separated hybrid, includes dispersion corrections.' },
  { id: 'lda', name: 'LDA', description: 'Local Density Approximation, simplest DFT model.' },
];

export const CCSDT_VARIANTS = [
  { id: 'standard', name: 'Standard CCSD(T)', description: 'Coupled Cluster (Singles, Doubles, Perturbative Triples). "Gold Standard" accuracy.' }
];

export const BASIS_SETS = [
  { id: 'STO-3G', name: 'STO-3G', type: 'Minimal' },
  { id: '3-21G', name: '3-21G', type: 'Split-valence' },
  { id: '6-31G', name: '6-31G', type: 'Split-valence' },
  { id: '6-31G(d)', name: '6-31G(d)', type: 'Polarized' },
  { id: '6-311G(d,p)', name: '6-311G(d,p)', type: 'Triple-zeta' },
  { id: 'cc-pVDZ', name: 'cc-pVDZ', type: 'Correlation-consistent' },
  { id: 'cc-pVTZ', name: 'cc-pVTZ', type: 'Correlation-consistent' },
];

export const OPTIMIZATION_ALGORITHMS = [
  { id: 'berny', name: 'Berny Optimization', description: 'Uses redundant internal coordinates (standard in Gaussian/PySCF).' },
  { id: 'geodesic', name: 'Geodesic Interpolation', description: 'Robust for complex surfaces or finding transition states.' },
  { id: 'bfgs', name: 'BFGS', description: 'Standard Quasi-Newton method for minimizing energy.' }
];

export const DEFAULT_PARAMS = {
  minDist: 0.5,
  maxDist: 4.0,
  stepSize: 0.1,
  steps: 35, // Derived roughly from range/stepSize
  basisSet: '6-31G',
  functionalType: 'DM21',
  functional: 'DM21'
};