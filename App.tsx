
import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, Play, Pause, FileCode, Info, Beaker, Zap, 
  Settings, Layers, Box, Atom as AtomIcon, Database, 
  Repeat, ChevronRight, RotateCcw, FileText, CheckCircle2,
  TrendingUp,
  FlaskConical,
  BrainCircuit,
  Save,
  Clock,
  Trash2,
  Download,
  History,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronLeft,
  Waves,
  Scale,
  CheckSquare,
  Square,
  Workflow,
  BarChart3,
  Microscope,
  ArrowRight,
  X
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ATOMS, DEFAULT_PARAMS, DM21_VARIANTS, TRADITIONAL_FUNCTIONALS, CCSDT_VARIANTS, MOLECULE_PRESETS, BASIS_SETS, OPTIMIZATION_ALGORITHMS } from './constants';
import { Atom, SimulationResult, CalculationStatus, SimulationParams, SavedCalculation, OptimizationResult } from './types';
import { generateSimulation, optimizeGeometry } from './services/geminiService';
import MoleculeVisualizer from './components/MoleculeVisualizer';
import EnergyChart from './components/EnergyChart';
import OrbitalLevels from './components/OrbitalLevels';
import DetailedOrbitalDiagram from './components/DetailedOrbitalDiagram';
import Molecule3DViewer from './components/Molecule3DViewer';
import ResultsTable from './components/ResultsTable';
import VibrationalAnalysis from './components/VibrationalAnalysis';
import ScientificReport from './components/ScientificReport';
import MullikenAnalysis from './components/MullikenAnalysis';
import ReactivityPanel from './components/ReactivityPanel';
import HBondAnalysis from './components/HBondAnalysis';
import ComparisonView from './components/ComparisonView';
import DipolePanel from './components/DipolePanel';
import ThermodynamicsPanel from './components/ThermodynamicsPanel';
import StructureCoordinates from './components/StructureCoordinates';
import InteractiveDiscussion from './components/InteractiveDiscussion';

function App() {
  const [activeTab, setActiveTab] = useState<'pes' | 'geometry' | 'interaction' | 'electronic' | 'mulliken' | 'hessian' | 'discussion' | 'code' | 'history' | 'comparison'>('code');
  const [status, setStatus] = useState<CalculationStatus>(CalculationStatus.IDLE);
  const [result, setResult] = useState<SimulationResult | null>(null);
  
  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Simulation State
  const [mode, setMode] = useState<'custom' | 'preset'>('custom');
  const [presetId, setPresetId] = useState<string>(MOLECULE_PRESETS[0].id);
  const [atom1, setAtom1] = useState<Atom>(ATOMS[0]); // H
  const [atom2, setAtom2] = useState<Atom>(ATOMS[9]); // Ne
  const [minDist, setMinDist] = useState(DEFAULT_PARAMS.minDist);
  const [maxDist, setMaxDist] = useState(DEFAULT_PARAMS.maxDist);
  const [stepSize, setStepSize] = useState(DEFAULT_PARAMS.stepSize);
  const [basisSet, setBasisSet] = useState(DEFAULT_PARAMS.basisSet);
  
  // Geometry Definition State
  const [customName, setCustomName] = useState<string>('');
  const [atomSpecTemplate, setAtomSpecTemplate] = useState<string>('');
  
  // Functional State
  const [functionalType, setFunctionalType] = useState<'DM21' | 'TRADITIONAL' | 'CCSDT'>('DM21');
  const [functional, setFunctional] = useState(DEFAULT_PARAMS.functional);
  
  // Visualization State
  const [selectedDistance, setSelectedDistance] = useState<number | null>(null);
  
  // Animation State
  const [isPlaying, setIsPlaying] = useState(false);
  const playbackInterval = useRef<number | null>(null);

  // Persistence State
  const [savedCalculations, setSavedCalculations] = useState<SavedCalculation[]>([]);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [saveName, setSaveName] = useState("");

  // Comparison State
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);

  // --- Geometry Optimization Workflow State ---
  const [showOptimizationModal, setShowOptimizationModal] = useState(false);
  const [optStep, setOptStep] = useState<'prompt' | 'select' | 'running' | 'result'>('prompt');
  const [optAlgorithm, setOptAlgorithm] = useState(OPTIMIZATION_ALGORITHMS[0].id);
  const [optResult, setOptResult] = useState<OptimizationResult | null>(null);

  // Load saved calculations from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('qmc_saved_calculations');
    if (saved) {
      try {
        setSavedCalculations(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved calculations", e);
      }
    }
  }, []);

  // Update custom name and template when preset changes
  useEffect(() => {
    const preset = MOLECULE_PRESETS.find(p => p.id === presetId);
    if (preset) {
      setCustomName(preset.name);
      setAtomSpecTemplate(preset.atomSpecTemplate || '');
    }
  }, [presetId]);

  // Reset functional when type changes
  useEffect(() => {
    if (functionalType === 'DM21') {
      if (!DM21_VARIANTS.find(v => v.id === functional)) {
        setFunctional(DM21_VARIANTS[0].id);
      }
    } else if (functionalType === 'TRADITIONAL') {
      if (!TRADITIONAL_FUNCTIONALS.find(v => v.id === functional)) {
        setFunctional(TRADITIONAL_FUNCTIONALS[0].id);
      }
    } else {
      // CCSDT
       if (!CCSDT_VARIANTS.find(v => v.id === functional)) {
        setFunctional(CCSDT_VARIANTS[0].id);
      }
    }
  }, [functionalType]);

  const handleRunClick = () => {
    // Step 1: Open Optimization Prompt
    setOptStep('prompt');
    setShowOptimizationModal(true);
    setOptResult(null);
  };

  const handleSkipOptimization = () => {
    setShowOptimizationModal(false);
    handleSimulate();
  };

  const handleRunOptimization = async () => {
    setOptStep('running');
    
    const params: SimulationParams = {
      mode,
      atom1: mode === 'custom' ? atom1 : undefined,
      atom2: mode === 'custom' ? atom2 : undefined,
      presetId: mode === 'preset' ? presetId : undefined,
      customName: mode === 'preset' ? customName : undefined,
      atomSpecTemplate: mode === 'preset' ? atomSpecTemplate : undefined,
      minDist, maxDist, stepSize, steps: 1, basisSet, functionalType, functional
    };

    try {
      const result = await optimizeGeometry(params, optAlgorithm);
      setOptResult(result);
      setOptStep('result');
    } catch (e) {
      console.error("Optimization failed", e);
      // Fallback or error handling
      setShowOptimizationModal(false);
      alert("Optimization failed. Check console for details.");
    }
  };

  const handleProceedWithOptimized = () => {
    setShowOptimizationModal(false);
    handleSimulate(optResult?.optimizedXYZ);
  };

  const handleSimulate = async (optimizedXYZ?: string) => {
    setStatus(CalculationStatus.LOADING);
    setResult(null);
    setIsPlaying(false);
    
    const calculatedSteps = Math.max(5, Math.ceil((maxDist - minDist) / stepSize));

    const params: SimulationParams = {
      mode,
      atom1: mode === 'custom' ? atom1 : undefined,
      atom2: mode === 'custom' ? atom2 : undefined,
      presetId: mode === 'preset' ? presetId : undefined,
      customName: mode === 'preset' ? customName : undefined,
      atomSpecTemplate: mode === 'preset' ? atomSpecTemplate : undefined,
      minDist,
      maxDist,
      stepSize,
      steps: calculatedSteps,
      basisSet,
      functionalType,
      functional,
      optimizedXYZ // Pass this if available
    };

    try {
      const data = await generateSimulation(params);
      setResult(data);
      setStatus(CalculationStatus.SUCCESS);
      setActiveTab('pes'); // Switch to PES Scan tab by default
      // Set initial selected distance to the first point
      if (data.estimatedData.length > 0) {
        setSelectedDistance(data.estimatedData[0].distance);
      }
    } catch (error) {
      console.error(error);
      setStatus(CalculationStatus.ERROR);
    }
  };

  const openSaveModal = () => {
    if (!result) return;
    
    // Generate auto-suggestion
    let suggestedName = "";
    if (mode === 'preset') {
       suggestedName = customName || "Unknown Molecule";
    } else {
       suggestedName = `${atom1.symbol}-${atom2.symbol} Diatomic`;
    }
    
    let methodSuffix: string = functionalType;
    if (functionalType === 'DM21') methodSuffix = functional; // DM21, DM21m...
    if (functionalType === 'TRADITIONAL') methodSuffix = functional.toUpperCase(); // B3LYP...
    if (functionalType === 'CCSDT') methodSuffix = "CCSD(T)";

    suggestedName += ` (${methodSuffix})`;
    
    setSaveName(suggestedName);
    setIsSaveModalOpen(true);
  };

  const saveCalculation = () => {
    if (!result || !saveName.trim()) return;
    
    const params: SimulationParams = {
      mode,
      atom1: mode === 'custom' ? atom1 : undefined,
      atom2: mode === 'custom' ? atom2 : undefined,
      presetId: mode === 'preset' ? presetId : undefined,
      customName: mode === 'preset' ? customName : undefined,
      atomSpecTemplate: mode === 'preset' ? atomSpecTemplate : undefined,
      minDist,
      maxDist,
      stepSize,
      steps: Math.ceil((maxDist - minDist) / stepSize),
      basisSet,
      functionalType,
      functional
    };

    const newSavedCalc: SavedCalculation = {
      id: crypto.randomUUID(),
      name: saveName,
      timestamp: Date.now(),
      params,
      result
    };

    const updatedSaved = [newSavedCalc, ...savedCalculations];
    setSavedCalculations(updatedSaved);
    localStorage.setItem('qmc_saved_calculations', JSON.stringify(updatedSaved));
    setIsSaveModalOpen(false);
  };

  const deleteSavedCalculation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedSaved = savedCalculations.filter(c => c.id !== id);
    setSavedCalculations(updatedSaved);
    setSelectedCompareIds(selectedCompareIds.filter(sid => sid !== id)); // Remove from selection if deleted
    localStorage.setItem('qmc_saved_calculations', JSON.stringify(updatedSaved));
  };

  const loadSavedCalculation = (calc: SavedCalculation) => {
    // Restore params
    setMode(calc.params.mode);
    if (calc.params.atom1) setAtom1(calc.params.atom1);
    if (calc.params.atom2) setAtom2(calc.params.atom2);
    if (calc.params.presetId) setPresetId(calc.params.presetId);
    if (calc.params.customName) setCustomName(calc.params.customName);
    if (calc.params.atomSpecTemplate) setAtomSpecTemplate(calc.params.atomSpecTemplate);
    setMinDist(calc.params.minDist);
    setMaxDist(calc.params.maxDist);
    setStepSize(calc.params.stepSize);
    setBasisSet(calc.params.basisSet);
    setFunctionalType(calc.params.functionalType);
    setFunctional(calc.params.functional);

    // Restore result
    setResult(calc.result);
    setStatus(CalculationStatus.SUCCESS);
    if (calc.result.estimatedData.length > 0) {
      setSelectedDistance(calc.result.estimatedData[0].distance);
    }
    setActiveTab('pes');
  };

  // Toggle selection for comparison
  const toggleComparisonSelection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedCompareIds.includes(id)) {
      setSelectedCompareIds(selectedCompareIds.filter(sid => sid !== id));
    } else {
      if (selectedCompareIds.length >= 3) {
         // Limit to 3 for better UI
         alert("You can compare up to 3 calculations at a time.");
         return;
      }
      setSelectedCompareIds([...selectedCompareIds, id]);
    }
  };

  const startComparison = () => {
    if (selectedCompareIds.length < 2) return;
    setActiveTab('comparison');
  };

  // Animation Loop
  useEffect(() => {
    if (isPlaying && result?.estimatedData) {
      playbackInterval.current = window.setInterval(() => {
        setSelectedDistance(prev => {
          if (!prev || !result.estimatedData) return null;
          const currentIndex = result.estimatedData.findIndex(d => d.distance === prev);
          const nextIndex = (currentIndex + 1) % result.estimatedData.length;
          return result.estimatedData[nextIndex].distance;
        });
      }, 500);
    } else {
      if (playbackInterval.current) {
        window.clearInterval(playbackInterval.current);
        playbackInterval.current = null;
      }
    }

    return () => {
      if (playbackInterval.current) {
        window.clearInterval(playbackInterval.current);
      }
    };
  }, [isPlaying, result]);

  const togglePlayback = () => setIsPlaying(!isPlaying);

  // Helpers for Preset Visualization
  const getPresetAtoms = () => {
    const preset = MOLECULE_PRESETS.find(p => p.id === presetId);
    if (!preset || !preset.previewAtoms) return { a1: ATOMS[0], a2: ATOMS[0] };
    const a1 = ATOMS.find(a => a.symbol === preset.previewAtoms![0]) || ATOMS[0];
    const a2 = ATOMS.find(a => a.symbol === preset.previewAtoms![1]) || ATOMS[0];
    return { a1, a2 };
  };

  const presetVisuals = getPresetAtoms();

  // Determine result range for interpolation
  const resultMinDist = result?.estimatedData?.[0]?.distance;
  const resultMaxDist = result?.estimatedData?.[result.estimatedData.length - 1]?.distance;

  // Active functional list
  let activeFunctionals = DM21_VARIANTS;
  if (functionalType === 'TRADITIONAL') activeFunctionals = TRADITIONAL_FUNCTIONALS;
  if (functionalType === 'CCSDT') activeFunctionals = CCSDT_VARIANTS;

  // Get selected calculations objects
  const comparisonCalculations = savedCalculations.filter(c => selectedCompareIds.includes(c.id));

  // Construct current params object for passing to sub-components if needed
  const currentParams: SimulationParams = {
      mode,
      atom1: mode === 'custom' ? atom1 : undefined,
      atom2: mode === 'custom' ? atom2 : undefined,
      presetId: mode === 'preset' ? presetId : undefined,
      customName: mode === 'preset' ? customName : undefined,
      atomSpecTemplate: mode === 'preset' ? atomSpecTemplate : undefined,
      minDist, maxDist, stepSize, steps: 0, basisSet, functionalType, functional
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* ... Header ... */}
      <header className="bg-indigo-700 text-white shadow-lg z-10 sticky top-0">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <AtomIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">QMC DeepMind Neural Functional</h1>
              <p className="text-xs text-indigo-200 font-medium">Quantum Science Computation Online Tool</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden md:block text-right">
               <div className="text-xs text-indigo-200 uppercase tracking-wider font-semibold">Theory Level</div>
               <div className="text-sm font-bold">
                 {functionalType === 'DM21' ? 'DM21 (Neural)' : functionalType === 'CCSDT' ? 'Post-HF (CCSDT)' : 'Traditional DFT'} / {functional}
               </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-[1600px] mx-auto w-full px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 transition-all duration-300">
        
        {/* Left Sidebar: Configuration */}
        <div className={`${isSidebarOpen ? 'lg:col-span-3' : 'hidden'} space-y-6 transition-all duration-300 ease-in-out`}>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center">
                <Settings className="w-4 h-4 mr-2 text-slate-500" />
                <h2 className="font-semibold text-slate-800">Configuration</h2>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)} 
                className="text-slate-400 hover:text-indigo-600 transition-colors"
                title="Collapse Sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-5 space-y-6">
              {/* Mode Selection */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Analysis Mode</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg">
                  <button 
                    onClick={() => setMode('custom')}
                    className={`text-sm py-1.5 px-3 rounded-md font-medium transition-all ${mode === 'custom' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Custom Pair
                  </button>
                  <button 
                    onClick={() => setMode('preset')}
                    className={`text-sm py-1.5 px-3 rounded-md font-medium transition-all ${mode === 'preset' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Preset System
                  </button>
                </div>
              </div>

              {mode === 'custom' ? (
                /* Custom Diatomic Controls */
                <>
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Atom 1</label>
                    <select 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                      value={atom1.symbol}
                      onChange={(e) => setAtom1(ATOMS.find(a => a.symbol === e.target.value) || ATOMS[0])}
                    >
                      {ATOMS.map(a => <option key={a.symbol} value={a.symbol}>{a.symbol} - {a.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Atom 2</label>
                    <select 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                      value={atom2.symbol}
                      onChange={(e) => setAtom2(ATOMS.find(a => a.symbol === e.target.value) || ATOMS[0])}
                    >
                      {ATOMS.map(a => <option key={a.symbol} value={a.symbol}>{a.symbol} - {a.name}</option>)}
                    </select>
                  </div>
                  
                  {/* Live 2D Preview for Custom */}
                  <div className="pt-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Preview</label>
                    <MoleculeVisualizer atom1={atom1} atom2={atom2} distance={minDist + (maxDist-minDist)/2} />
                  </div>
                </>
              ) : (
                /* Preset Selection */
                <>
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Preset Molecule</label>
                    <select 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                      value={presetId}
                      onChange={(e) => setPresetId(e.target.value)}
                    >
                       {MOLECULE_PRESETS.map(p => (
                         <option key={p.id} value={p.id}>{p.name}</option>
                       ))}
                    </select>
                  </div>

                  {/* Geometry Definition Section */}
                  <div className="space-y-4 border-t border-slate-200 pt-4 mt-4">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Geometry Definition</label>
                    
                    <div>
                      <label className="text-xs text-slate-500 font-semibold mb-1 block">Molecule Name</label>
                      <input 
                        type="text" 
                        value={customName} 
                        onChange={(e) => setCustomName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-500 font-semibold mb-1 block">PySCF Atom Spec Template</label>
                      <textarea 
                        value={atomSpecTemplate}
                        onChange={(e) => setAtomSpecTemplate(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-tight resize-y"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Must include {'{bond_length}'} placeholder.</p>
                    </div>
                  </div>
                  
                  {/* Live 2D Preview for Preset */}
                  <div className="pt-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Structure Preview</label>
                    <MoleculeVisualizer atom1={presetVisuals.a1} atom2={presetVisuals.a2} distance={1.0} />
                    <p className="text-[10px] text-center text-slate-400 mt-1">Representative 2D View</p>
                  </div>
                </>
              )}

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Scan Parameters (Å)</label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-xs text-slate-400 mb-1 block">Min</span>
                    <input 
                      type="number" 
                      step="0.1" 
                      value={minDist}
                      onChange={(e) => setMinDist(parseFloat(e.target.value))}
                      className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 mb-1 block">Max</span>
                    <input 
                      type="number" 
                      step="0.1" 
                      value={maxDist}
                      onChange={(e) => setMaxDist(parseFloat(e.target.value))}
                      className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 mb-1 block">Step Size</span>
                    <input 
                      type="number" 
                      step="0.05" 
                      value={stepSize}
                      onChange={(e) => setStepSize(parseFloat(e.target.value))}
                      className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 text-right">
                   Points: {Math.ceil((maxDist - minDist) / stepSize)}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Level of Theory (Basis Set)</label>
                <select 
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                  value={basisSet}
                  onChange={(e) => setBasisSet(e.target.value)}
                >
                  {BASIS_SETS.map(bs => (
                    <option key={bs.id} value={bs.id}>{bs.name} ({bs.type})</option>
                  ))}
                </select>
              </div>

              {/* Functional Type Selection */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Functional Type</label>
                <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-lg">
                  <button 
                    onClick={() => setFunctionalType('DM21')}
                    className={`text-[10px] py-1.5 px-1 rounded-md font-medium transition-all flex flex-col items-center justify-center
                    ${functionalType === 'DM21' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    title="DeepMind 21"
                  >
                    <BrainCircuit className="w-3.5 h-3.5 mb-0.5" />
                    <span>Neural</span>
                  </button>
                  <button 
                    onClick={() => setFunctionalType('TRADITIONAL')}
                    className={`text-[10px] py-1.5 px-1 rounded-md font-medium transition-all flex flex-col items-center justify-center
                    ${functionalType === 'TRADITIONAL' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    title="Traditional DFT"
                  >
                    <FlaskConical className="w-3.5 h-3.5 mb-0.5" />
                    <span>DFT</span>
                  </button>
                  <button 
                    onClick={() => setFunctionalType('CCSDT')}
                    className={`text-[10px] py-1.5 px-1 rounded-md font-medium transition-all flex flex-col items-center justify-center
                    ${functionalType === 'CCSDT' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    title="Coupled Cluster"
                  >
                    <Workflow className="w-3.5 h-3.5 mb-0.5" />
                    <span>CCSD(T)</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {functionalType === 'DM21' ? 'DM21 Variant' : functionalType === 'CCSDT' ? 'CC Method' : 'DFT Functional'}
                </label>
                <div className="space-y-2">
                  {activeFunctionals.map((variant) => {
                    const isSelected = functional === variant.id;
                    return (
                      <div 
                        key={variant.id}
                        onClick={() => setFunctional(variant.id)}
                        className={`relative p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                          isSelected 
                            ? 'bg-indigo-50 border-indigo-500 shadow-sm' 
                            : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-sm'
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                            isSelected ? 'border-indigo-600' : 'border-slate-300'
                          }`}>
                            {isSelected && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
                          </div>
                          <div>
                            <h4 className={`text-sm font-medium ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>
                              {variant.name}
                            </h4>
                            <p className={`text-xs mt-0.5 leading-relaxed ${isSelected ? 'text-indigo-700' : 'text-slate-500'}`}>
                              {variant.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button 
                onClick={handleRunClick}
                disabled={status === CalculationStatus.LOADING}
                className={`w-full py-3 px-4 rounded-xl flex items-center justify-center space-x-2 font-semibold text-white shadow-md transition-all
                  ${status === CalculationStatus.LOADING 
                    ? 'bg-indigo-400 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg active:scale-[0.98]'}`}
              >
                {status === CalculationStatus.LOADING ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Computing...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>Run Simulation</span>
                  </>
                )}
              </button>
            </div>
          </div>
          
          {/* Quick Info Card */}
          <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100 text-indigo-900">
             <h4 className="font-bold flex items-center mb-2">
               <Info className="w-4 h-4 mr-2" />
               Method Info
             </h4>
             <p className="text-sm leading-relaxed text-indigo-800/80">
               {functionalType === 'DM21' 
                 ? "DeepMind 21 is a neural network-based functional that improves upon traditional DFT by satisfying exact constraints for fractional charge and spin systems."
                 : functionalType === 'CCSDT'
                 ? "Coupled Cluster with Singles, Doubles, and Perturbative Triples (CCSD(T)) is considered the 'Gold Standard' in quantum chemistry for its high accuracy."
                 : "Density Functional Theory (DFT) approximates exchange-correlation energy. Choose a functional tailored to your system (e.g., B3LYP for organics)."}
             </p>
          </div>
        </div>

        {/* Right Content Area */}
        <div className={`${isSidebarOpen ? 'lg:col-span-9' : 'lg:col-span-12'} flex flex-col min-h-[600px] transition-all duration-300`}>
          
          {/* Expand Config Button (Only visible if sidebar is closed) */}
          {!isSidebarOpen && (
            <div className="mb-4 animate-fadeIn">
               <button 
                 onClick={() => setIsSidebarOpen(true)}
                 className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 text-sm font-medium text-slate-700 hover:text-indigo-600 hover:border-indigo-200 transition-all"
               >
                 <PanelLeftOpen className="w-4 h-4" />
                 <span>Show Configuration</span>
               </button>
            </div>
          )}

          {/* Status Messages */}
          {status === CalculationStatus.IDLE && activeTab !== 'history' && (
            <div className="flex-grow flex flex-col items-center justify-center text-slate-400 bg-white rounded-xl border border-slate-200 border-dashed p-12">
               <Beaker className="w-16 h-16 mb-4 text-slate-300" />
               <h3 className="text-lg font-medium text-slate-600">Ready to Simulate</h3>
               <p className="max-w-md text-center mt-2">Configure your molecule and parameters on the left, then click "Run Simulation" to start the QMC computation.</p>
               
               {savedCalculations.length > 0 && (
                 <button 
                   onClick={() => setActiveTab('history')}
                   className="mt-6 flex items-center text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                 >
                   <History className="w-4 h-4 mr-1.5" />
                   View Saved Calculations ({savedCalculations.length})
                 </button>
               )}
            </div>
          )}

          {status === CalculationStatus.ERROR && (
             <div className="bg-red-50 border border-red-100 text-red-700 p-6 rounded-xl flex items-start space-x-4 mb-6">
                <div className="bg-red-100 p-2 rounded-full">
                  <Zap className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Simulation Failed</h3>
                  <p className="mt-1">There was an error connecting to the Quantum Engine. Please check your inputs and try again.</p>
                </div>
             </div>
          )}

          {/* Navigation Tabs (Always show if result exists OR if in history tab OR comparison tab) */}
          {(status === CalculationStatus.SUCCESS && result) || activeTab === 'history' || activeTab === 'comparison' ? (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Tabs Navigation */}
              <div className="bg-white rounded-xl border border-slate-200 p-1.5 flex overflow-x-auto no-scrollbar shadow-sm">
                 <button 
                   onClick={() => setActiveTab('pes')}
                   disabled={!result}
                   className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2
                   ${activeTab === 'pes' ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                 >
                   <TrendingUp className="w-4 h-4" />
                   <span>PES Scan</span>
                 </button>
                 <button 
                   onClick={() => setActiveTab('geometry')}
                   disabled={!result}
                   className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2
                   ${activeTab === 'geometry' ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                 >
                   <Box className="w-4 h-4" />
                   <span>Geometry</span>
                 </button>
                 <button 
                   onClick={() => setActiveTab('interaction')}
                   disabled={!result}
                   className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2
                   ${activeTab === 'interaction' ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                 >
                   <Waves className="w-4 h-4" />
                   <span>Interaction</span>
                 </button>
                 <button 
                   onClick={() => setActiveTab('electronic')}
                   disabled={!result}
                   className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2
                   ${activeTab === 'electronic' ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                 >
                   <Layers className="w-4 h-4" />
                   <span>Electronic</span>
                 </button>
                 <button 
                   onClick={() => setActiveTab('mulliken')}
                   disabled={!result}
                   className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2
                   ${activeTab === 'mulliken' ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                 >
                   <BarChart3 className="w-4 h-4" />
                   <span>Mulliken</span>
                 </button>
                 <button 
                   onClick={() => setActiveTab('hessian')}
                   disabled={!result}
                   className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2
                   ${activeTab === 'hessian' ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                 >
                   <Activity className="w-4 h-4" />
                   <span>Hessian</span>
                 </button>
                 <button 
                   onClick={() => setActiveTab('discussion')}
                   disabled={!result}
                   className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2
                   ${activeTab === 'discussion' ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                 >
                   <FileText className="w-4 h-4" />
                   <span>Discussion</span>
                 </button>
                 <button 
                   onClick={() => setActiveTab('code')}
                   disabled={!result}
                   className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2
                   ${activeTab === 'code' ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'}`}
                 >
                   <FileCode className="w-4 h-4" />
                   <span>Code</span>
                 </button>
                 <div className="w-px bg-slate-200 mx-1"></div>
                 <button 
                   onClick={() => setActiveTab('history')}
                   className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2
                   ${activeTab === 'history' ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50'}`}
                 >
                   <History className="w-4 h-4" />
                   <span>History</span>
                   {savedCalculations.length > 0 && (
                     <span className="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full text-[10px]">{savedCalculations.length}</span>
                   )}
                 </button>
                 {selectedCompareIds.length > 1 && (
                     <button 
                        onClick={() => setActiveTab('comparison')}
                        className={`flex-1 min-w-[100px] py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2
                        ${activeTab === 'comparison' ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' : 'text-slate-500 hover:bg-slate-50'}`}
                     >
                        <Scale className="w-4 h-4" />
                        <span>Compare ({selectedCompareIds.length})</span>
                     </button>
                 )}
              </div>

              {/* Tab Content */}
              <div className="space-y-6">
                
                {activeTab === 'pes' && result && (
                  <div className="space-y-6 animate-fadeIn">
                    <EnergyChart data={result.estimatedData} />
                  </div>
                )}

                {activeTab === 'geometry' && result && (
                  <div className="space-y-6 animate-fadeIn">
                    {/* Detailed Visualization & Analysis */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      
                      {/* Detailed 3D Card */}
                      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[450px]">
                        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                          <h3 className="font-bold text-slate-800 flex items-center">
                            <Box className="w-4 h-4 mr-2 text-indigo-600" />
                            Bond Geometry Analysis
                          </h3>
                          <div className="flex space-x-2">
                             <button 
                               onClick={togglePlayback}
                               className={`p-2 rounded-lg transition-colors ${isPlaying ? 'bg-red-100 text-red-600' : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'}`}
                             >
                               {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                             </button>
                          </div>
                        </div>
                        <div className="flex-grow p-4 bg-slate-100 relative">
                           <Molecule3DViewer 
                              atom1={atom1} 
                              atom2={atom2} 
                              distance={selectedDistance || 1.0}
                              structureXYZ={mode === 'custom' ? undefined : result.structureXYZ}
                              scanStructures={mode === 'preset' ? result.scanStructures : undefined}
                              minDist={resultMinDist}
                              maxDist={resultMaxDist}
                              showMeasurements={true}
                           />
                        </div>
                         <div className="px-6 py-3 bg-white border-t border-slate-200 text-xs text-slate-500 flex justify-between items-center">
                            <span>Current Distance: <span className="font-mono font-bold text-slate-700">{selectedDistance?.toFixed(3)} Å</span></span>
                            <span>Energy: <span className="font-mono font-bold text-slate-700">{result.estimatedData.find(d => d.distance === selectedDistance)?.energy.toFixed(5)} Ha</span></span>
                         </div>
                      </div>

                      {/* Results Table */}
                      <ResultsTable 
                        data={result.estimatedData} 
                        selectedDistance={selectedDistance}
                        onSelect={(d) => { setIsPlaying(false); setSelectedDistance(d); }}
                      />
                    </div>
                    
                    {/* Feature 5: Optimized Structure Coordinates */}
                    {result.structureXYZ && (
                       <div className="animate-fadeIn">
                          <StructureCoordinates xyz={result.structureXYZ} />
                       </div>
                    )}
                  </div>
                )}

                {/* New Interaction Tab (Module 3 & 4) */}
                {activeTab === 'interaction' && result && result.hBondAnalysis && (
                   <div className="h-[600px] animate-fadeIn">
                       <HBondAnalysis data={result.hBondAnalysis} />
                   </div>
                )}
                {/* Fallback if no data */}
                {activeTab === 'interaction' && result && !result.hBondAnalysis && (
                   <div className="p-12 text-center text-slate-400">
                      No H-Bond interaction analysis data available for this simulation.
                   </div>
                )}

                {activeTab === 'electronic' && result && (
                  <div className="space-y-8 animate-fadeIn">
                    
                    {/* Vertically Stacked Views */}
                    
                    {/* Detailed Orbital Diagram (Module 5 Viz Context) */}
                    <div className="w-full">
                      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center">
                        <Layers className="w-4 h-4 mr-2" />
                        Frontier Orbitals (Detailed)
                      </h3>
                      <div className="h-[600px] w-full">
                        <DetailedOrbitalDiagram 
                            orbitals={result.homoLumo.orbitals || []} 
                            homoEnergy={result.homoLumo.homoEnergy}
                            lumoEnergy={result.homoLumo.lumoEnergy}
                        />
                      </div>
                    </div>

                    {/* NEW: Module 5 - MO Visual Analysis (Textual) */}
                    {result.moVisualAnalysis && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center">
                          <Box className="w-4 h-4 mr-2" />
                          Orbital Topology Analysis (Module 5)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <span className="text-xs font-bold text-blue-600 block mb-1">HOMO Orientation</span>
                            <p className="text-sm text-slate-700 leading-relaxed">{result.moVisualAnalysis.homoDescription}</p>
                          </div>
                          <div>
                            <span className="text-xs font-bold text-red-600 block mb-1">LUMO Orientation</span>
                            <p className="text-sm text-slate-700 leading-relaxed">{result.moVisualAnalysis.lumoDescription}</p>
                          </div>
                          <div className="md:col-span-2 pt-2 border-t border-slate-200">
                            <span className="text-xs font-bold text-slate-500 block mb-1">Electronic Density Redistribution</span>
                            <p className="text-sm text-slate-600 italic">{result.moVisualAnalysis.densityAnalysis}</p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Feature 3: Dipole Moment Panel */}
                    {result.dipole && (
                       <div className="h-[300px]">
                          <DipolePanel data={result.dipole} />
                       </div>
                    )}

                    {/* NEW: Module 1 & 2 - Mulliken and Reactivity (Stacked Vertically for better visibility) */}
                    <div className="flex flex-col space-y-6">
                       <div className="h-[400px]">
                          <MullikenAnalysis data={result.mulliken} />
                       </div>
                       <div className="h-[400px]">
                          <ReactivityPanel homo={result.homoLumo.homoEnergy} lumo={result.homoLumo.lumoEnergy} />
                       </div>
                    </div>

                    {/* Summary View (Bottom - Full Width) */}
                    <div className="w-full">
                      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center">
                         <Activity className="w-4 h-4 mr-2" />
                         Energy Gap Summary
                      </h3>
                      <div className="h-[400px] w-full">
                        <OrbitalLevels data={result.homoLumo} />
                      </div>
                    </div>
                    
                    {/* AI Analysis */}
                    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 w-full">
                      <h4 className="font-bold text-indigo-900 mb-2 flex items-center">
                        <Zap className="w-4 h-4 mr-2" />
                        AI Analysis
                      </h4>
                      <p className="text-sm text-indigo-800 leading-relaxed">
                        {result.moAnalysis}
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'mulliken' && result && (
                   <div className="h-[600px] animate-fadeIn">
                      <MullikenAnalysis data={result.mulliken} />
                   </div>
                )}

                {activeTab === 'hessian' && result && (
                  <div className="space-y-6 animate-fadeIn">
                     <div className="h-[600px]">
                        <VibrationalAnalysis data={result.hessian} />
                     </div>
                     
                     {/* Feature 4: Thermodynamic Properties */}
                     {result.thermodynamics && (
                        <div className="h-[350px]">
                           <ThermodynamicsPanel data={result.thermodynamics} />
                        </div>
                     )}
                  </div>
                )}

                {activeTab === 'discussion' && result && (
                   <div className="space-y-6 animate-fadeIn">
                      <div className="flex justify-end">
                         <button 
                           onClick={openSaveModal}
                           className="flex items-center space-x-2 text-sm text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 px-3 py-1.5 rounded-lg shadow-sm hover:bg-indigo-50 transition-colors"
                         >
                           <Save className="w-4 h-4" />
                           <span>Save Results</span>
                         </button>
                      </div>
                      <ScientificReport report={result.scientificReport} />
                      <InteractiveDiscussion result={result} params={currentParams} />
                   </div>
                )}

                {activeTab === 'code' && result && (
                  <div className="bg-slate-900 rounded-xl overflow-hidden shadow-lg animate-fadeIn border border-slate-700">
                    <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
                      <span className="text-slate-300 text-xs font-mono">simulation_script.py</span>
                      <div className="flex space-x-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                      </div>
                    </div>
                    <div className="p-4 overflow-x-auto">
                      <pre className="text-xs font-mono text-slate-300 leading-relaxed">
                        <code>{result.pythonCode}</code>
                      </pre>
                    </div>
                  </div>
                )}

                {activeTab === 'comparison' && selectedCompareIds.length >= 2 && (
                   <ComparisonView calculations={comparisonCalculations} />
                )}

                {activeTab === 'history' && (
                  <div className="space-y-6 animate-fadeIn">
                     {savedCalculations.length === 0 ? (
                       <div className="text-center py-16 bg-white rounded-xl border border-slate-200 border-dashed">
                          <History className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                          <h3 className="text-slate-500 font-medium">No saved calculations yet</h3>
                          <p className="text-sm text-slate-400 mt-1">Run a simulation and save the results to view them here.</p>
                       </div>
                     ) : (
                       <>
                         <div className="flex justify-between items-center bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                            <p className="text-sm text-indigo-800">
                               Select up to 3 calculations to compare results.
                            </p>
                            <button 
                               onClick={startComparison}
                               disabled={selectedCompareIds.length < 2}
                               className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                            >
                               Compare Selected ({selectedCompareIds.length})
                            </button>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                           {savedCalculations.map(calc => {
                             const isSelected = selectedCompareIds.includes(calc.id);
                             return (
                               <div 
                                 key={calc.id} 
                                 className={`bg-white rounded-xl border shadow-sm transition-all overflow-hidden flex flex-col relative group cursor-pointer
                                 ${isSelected ? 'border-indigo-500 ring-2 ring-indigo-200 shadow-md' : 'border-slate-200 hover:shadow-md'}`}
                                 onClick={(e) => toggleComparisonSelection(calc.id, e)}
                               >
                                  {/* Selection Checkbox Overlay */}
                                  <div className="absolute top-3 right-3 z-10">
                                     {isSelected ? (
                                        <CheckSquare className="w-5 h-5 text-indigo-600 fill-indigo-50" />
                                     ) : (
                                        <Square className="w-5 h-5 text-slate-300 group-hover:text-slate-400" />
                                     )}
                                  </div>

                                  <div className="p-5 flex-grow">
                                    <div className="flex justify-between items-start mb-2 pr-6">
                                       <h4 className={`font-bold line-clamp-2 ${isSelected ? 'text-indigo-900' : 'text-slate-800'}`}>{calc.name}</h4>
                                    </div>
                                    <div className="space-y-1.5">
                                      <p className="text-xs text-slate-500 flex items-center">
                                        <Clock className="w-3 h-3 mr-1.5" />
                                        {new Date(calc.timestamp).toLocaleString()}
                                      </p>
                                      <p className="text-xs text-slate-500 flex items-center">
                                        <Beaker className="w-3 h-3 mr-1.5" />
                                        {calc.params.basisSet} • {calc.params.functionalType === 'DM21' ? calc.params.functional : calc.params.functionalType === 'CCSDT' ? 'CCSD(T)' : `DFT ${calc.params.functional}`}
                                      </p>
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                                      <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                                        {calc.params.steps} Steps
                                      </span>
                                      <span className="text-xs text-slate-400">
                                        {calc.params.minDist}-{calc.params.maxDist} Å
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex border-t border-slate-100">
                                     <button 
                                        onClick={(e) => { e.stopPropagation(); deleteSavedCalculation(calc.id, e); }}
                                        className="py-3 px-4 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors border-r border-slate-100"
                                        title="Delete"
                                     >
                                        <Trash2 className="w-4 h-4" />
                                     </button>
                                     <button 
                                        onClick={(e) => { e.stopPropagation(); loadSavedCalculation(calc); }}
                                        className="flex-grow py-3 px-4 text-indigo-600 text-sm font-medium hover:bg-indigo-50 transition-colors flex items-center justify-center space-x-2"
                                     >
                                        <Download className="w-4 h-4" />
                                        <span>Load</span>
                                     </button>
                                  </div>
                               </div>
                             );
                           })}
                         </div>
                       </>
                     )}
                  </div>
                )}

              </div>
            </div>
          ) : null}
        </div>
      </main>

      {/* --- OPTIMIZATION MODAL --- */}
      {showOptimizationModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
            <div className="bg-indigo-600 px-6 py-4 flex justify-between items-center">
              <div className="flex items-center text-white">
                <Microscope className="w-5 h-5 mr-2" />
                <h3 className="text-lg font-bold">Geometry Optimization Workflow</h3>
              </div>
              <button onClick={() => setShowOptimizationModal(false)} className="text-indigo-100 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-8 flex-grow overflow-y-auto">
              {/* Step 2: Prompt */}
              {optStep === 'prompt' && (
                <div className="text-center space-y-6 py-4">
                  <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Workflow className="w-8 h-8 text-indigo-600" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-800">Step 2: Optimize Geometry First?</h4>
                  <p className="text-slate-600 max-w-md mx-auto">
                    Would you like to perform a geometry optimization to find the equilibrium structure before starting the PES scan?
                  </p>
                  <div className="flex justify-center space-x-4 pt-4">
                    <button 
                      onClick={handleSkipOptimization}
                      className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors"
                    >
                      No, Skip & Run Simulation
                    </button>
                    <button 
                      onClick={() => setOptStep('select')}
                      className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg hover:shadow-xl transition-all flex items-center"
                    >
                      Yes, Configure Optimization <ArrowRight className="w-4 h-4 ml-2" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Select Algorithm */}
              {optStep === 'select' && (
                <div className="space-y-6">
                  <h4 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2">Step 3: Select Algorithm</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {OPTIMIZATION_ALGORITHMS.map(algo => (
                      <div 
                        key={algo.id}
                        onClick={() => setOptAlgorithm(algo.id)}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${optAlgorithm === algo.id ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300'}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-slate-800">{algo.name}</span>
                          {optAlgorithm === algo.id && <CheckCircle2 className="w-5 h-5 text-indigo-600" />}
                        </div>
                        <p className="text-xs text-slate-500">{algo.description}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end pt-4">
                    <button 
                      onClick={handleRunOptimization}
                      className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg flex items-center"
                    >
                      Step 4: Perform Optimization <Play className="w-4 h-4 ml-2" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Running */}
              {optStep === 'running' && (
                <div className="flex flex-col items-center justify-center py-12 space-y-6">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <BrainCircuit className="w-6 h-6 text-indigo-600" />
                    </div>
                  </div>
                  <div className="text-center">
                    <h4 className="text-lg font-bold text-slate-800">Optimizing Geometry...</h4>
                    <p className="text-sm text-slate-500 mt-1">Using {OPTIMIZATION_ALGORITHMS.find(a => a.id === optAlgorithm)?.name}</p>
                  </div>
                </div>
              )}

              {/* Step 5 & 6: Visualize & Compare */}
              {optStep === 'result' && optResult && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h4 className="text-xl font-bold text-slate-800">Step 5 & 6: Result Analysis</h4>
                    <div className="text-sm px-3 py-1 bg-green-100 text-green-800 rounded-full font-bold">
                      Converged
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[300px]">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-500 uppercase mb-2 text-center">Initial Geometry</span>
                      <div className="flex-grow border border-slate-200 rounded-lg overflow-hidden relative">
                         {/* Using mean distance as placeholder for initial view distance if not specified in params for preset */}
                         <Molecule3DViewer atom1={atom1} atom2={atom2} distance={(minDist+maxDist)/2} structureXYZ={optResult.initialXYZ} showMeasurements={false} />
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-indigo-600 uppercase mb-2 text-center">Optimized Geometry</span>
                      <div className="flex-grow border-2 border-indigo-500 rounded-lg overflow-hidden relative shadow-md">
                         {/* Distance prop here is fallback, viewer should calc from XYZ */}
                         <Molecule3DViewer atom1={atom1} atom2={atom2} distance={(minDist+maxDist)/2} structureXYZ={optResult.optimizedXYZ} showMeasurements={false} />
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 font-semibold uppercase">Energy Change</p>
                      <p className="text-2xl font-mono font-bold text-slate-800">{optResult.energyChange.toFixed(5)} Ha</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400 mb-1">Algorithm</p>
                      <span className="px-2 py-1 bg-white border border-slate-200 rounded text-xs font-medium">{OPTIMIZATION_ALGORITHMS.find(a => a.id === optAlgorithm)?.name}</span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2 space-x-3">
                    <button 
                      onClick={() => setOptStep('prompt')}
                      className="px-4 py-2 text-slate-500 hover:text-slate-700 font-medium"
                    >
                      Restart
                    </button>
                    <button 
                      onClick={handleProceedWithOptimized}
                      className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg flex items-center"
                    >
                      Step 7: Proceed to Simulation <TrendingUp className="w-4 h-4 ml-2" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ... Save Modal (Unchanged) ... */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden animate-fadeIn">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Save Calculation</h3>
              <button onClick={() => setIsSaveModalOpen(false)} className="text-slate-400 hover:text-slate-600">×</button>
            </div>
            <div className="p-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Calculation Name</label>
              <input 
                type="text" 
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter a name for this result..."
                autoFocus
              />
              <p className="text-xs text-slate-500 mt-2">
                This computation will be saved to your browser's local storage.
              </p>
            </div>
            <div className="px-6 py-4 bg-slate-50 flex justify-end space-x-3">
              <button onClick={() => setIsSaveModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600">Cancel</button>
              <button onClick={saveCalculation} className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
