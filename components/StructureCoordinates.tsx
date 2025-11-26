
import React, { useState } from 'react';
import { FileCode, Copy, Check } from 'lucide-react';

interface StructureCoordinatesProps {
  xyz: string;
}

const StructureCoordinates: React.FC<StructureCoordinatesProps> = ({ xyz }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(xyz);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-6">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center">
          <FileCode className="w-4 h-4 mr-2 text-indigo-600" />
          Optimized Structure (XYZ)
        </h3>
        <button 
          onClick={handleCopy}
          className="flex items-center space-x-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="p-4 bg-slate-900 overflow-x-auto">
        <pre className="text-xs font-mono text-slate-300 leading-relaxed">
          {xyz}
        </pre>
      </div>
    </div>
  );
};

export default StructureCoordinates;
