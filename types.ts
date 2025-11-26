

export interface Atom {
  symbol: string;
  name: string;
  number: number;
  color: string;
  radius: number; // pm
}

export interface MoleculePreset {
  id: string;
  name: string;
  description?: string;
  previewAtoms?: [string, string]; // Symbols for 2D preview
  atomSpecTemplate?: string; // Optional template for PySCF
}

export interface SimulationParams {
  mode: 'custom' | 'preset';
  atom1?: Atom;
  atom2?: Atom;
  presetId?: string;
  customName?: string;
  atomSpecTemplate?: string;
  minDist: number;
  maxDist: number;
  stepSize: number;
  steps: number;
  basisSet: string;
  functionalType: 'DM21' | 'TRADITIONAL' | 'CCSDT';
  functional: string;
  optimizedXYZ?: string;
}

export interface OptimizationResult {
  initialXYZ: string;
  optimizedXYZ: string;
  energyChange: number;
  steps: number;
  converged: boolean;
}

export interface PlotPoint {
  distance: number;
  energy: number;
}

export interface OrbitalLevel {
  id: string;
  energy: number; // Hartree
  occupation: number; // 0, 1, or 2
  label: string; // e.g., "HOMO", "LUMO", "HOMO-1", etc.
}

export interface HomoLumoData {
  homoEnergy: number; // Hartree
  lumoEnergy: number; // Hartree
  gap: number; // eV
  orbitals?: OrbitalLevel[];
}

export interface VibrationalMode {
  index: number;
  frequency: number; // cm^-1
  intensity: number; // km/mol
  symmetry: string;
}

export interface HessianData {
  modes: VibrationalMode[];
  zeroPointEnergy: number; // Hartree
  summary: string;
}

export interface ThermodynamicsData {
  enthalpy: number; // Hartree
  gibbsFreeEnergy: number; // Hartree
  entropy: number; // cal/mol K
  temperature: number; // K
}

export interface MullikenAtom {
  symbol: string;
  index: number;
  charge: number;
  spinDensity?: number;
}

export interface HBondData {
  type: 'Proper' | 'Improper' | 'None';
  interactionDistance: number; // The H...Y distance
  bondLengthChange: number; // Change in X-H bond length (positive = elongation, negative = contraction)
  frequencyShift: number; // Shift in X-H stretching freq (negative = red shift, positive = blue shift)
  description: string;
  keyGeometricParams: string; // Text description of key parameters
}

export interface MOVisualAnalysis {
  homoDescription: string; // Description of orbital orientation/lobes
  lumoDescription: string;
  densityAnalysis: string; // General electronic density notes
}

export interface ScientificTable {
  title: string;
  headers: string[];
  rows: (string | number)[][];
}

export interface ScientificReport {
  title: string;
  abstract: string;
  sections: { title: string; content: string }[];
  tables: ScientificTable[];
  references: string[];
}

export interface DipoleMoment {
  total: number;
  components: {
    x: number;
    y: number;
    z: number;
  };
}

export interface SimulationResult {
  pythonCode: string;
  explanation: string;
  estimatedData: PlotPoint[];
  homoLumo: HomoLumoData;
  mulliken: MullikenAtom[];
  hBondAnalysis?: HBondData;
  moVisualAnalysis?: MOVisualAnalysis;
  hessian: HessianData;
  thermodynamics?: ThermodynamicsData;
  dipole?: DipoleMoment;
  moAnalysis: string;
  scientificReport: ScientificReport;
  structureXYZ?: string; // XYZ string of the equilibrium geometry
  scanStructures?: {
    startXYZ: string; // Geometry at minDist
    endXYZ: string;   // Geometry at maxDist
  };
}

export interface SavedCalculation {
  id: string;
  name: string;
  timestamp: number;
  params: SimulationParams;
  result: SimulationResult;
}

export enum CalculationStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export type ToneOption = 'easy' | 'scientific' | 'scientific_easy' | 'kid' | 'scientist';
export type LengthOption = 'short' | 'medium' | 'long';

export interface DiscussionQuery {
  question: string;
  tone: ToneOption;
  length: LengthOption;
  compareWithPapers: boolean;
}

export interface DiscussionResponse {
  answer: string;
  citations?: { uri: string; title: string }[];
}
