
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ScientificReport as ScientificReportType } from '../types';
import { BookOpen, FileText, Quote, Download } from 'lucide-react';

interface ScientificReportProps {
  report: ScientificReportType;
}

const ScientificReport: React.FC<ScientificReportProps> = ({ report }) => {
  
  const downloadTableAsCSV = (tableTitle: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${tableTitle.replace(/\s+/g, '_').toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 max-w-4xl mx-auto my-4 animate-fadeIn">
      {/* Header / Title Page Style */}
      <div className="p-8 border-b border-slate-100 bg-slate-50/50">
        <h1 className="text-2xl font-bold text-slate-900 mb-4 serif font-serif leading-tight">
          {report.title}
        </h1>
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Abstract</h3>
          <p className="text-sm text-slate-700 italic leading-relaxed">
            {report.abstract}
          </p>
        </div>
      </div>

      <div className="p-8 space-y-10">
        {/* Sections */}
        {report.sections.map((section, idx) => (
          <div key={idx} className="space-y-3">
             <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-2 flex items-center">
               <span className="text-slate-300 mr-2 text-2xl">0{idx + 1}</span> 
               {section.title}
             </h2>
             <div className="prose prose-sm prose-slate max-w-none text-justify">
               <ReactMarkdown>{section.content}</ReactMarkdown>
             </div>
          </div>
        ))}

        {/* Data Tables */}
        {report.tables.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-2 flex items-center">
                <span className="text-slate-300 mr-2 text-2xl">Data</span> 
                Tables
            </h2>
            <div className="grid grid-cols-1 gap-8">
              {report.tables.map((table, tIdx) => (
                <div key={tIdx} className="space-y-2">
                   <div className="flex justify-between items-end">
                      <h4 className="text-sm font-semibold text-slate-800">Table {tIdx + 1}: {table.title}</h4>
                      <button 
                        onClick={() => downloadTableAsCSV(table.title, table.headers, table.rows)}
                        className="flex items-center space-x-1 text-xs text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-1 rounded hover:bg-indigo-100 transition-colors"
                      >
                        <Download className="w-3 h-3" />
                        <span>CSV</span>
                      </button>
                   </div>
                   <div className="overflow-x-auto rounded-lg border border-slate-200">
                     <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50">
                           <tr>
                             {table.headers.map((h, i) => (
                               <th key={i} className="px-4 py-2 text-left font-medium text-slate-500 uppercase tracking-wider text-xs">{h}</th>
                             ))}
                           </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                           {table.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-slate-50">
                                 {row.map((cell, cIdx) => (
                                   <td key={cIdx} className="px-4 py-2 whitespace-nowrap text-slate-700">{cell}</td>
                                 ))}
                              </tr>
                           ))}
                        </tbody>
                     </table>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* References */}
        {report.references.length > 0 && (
          <div className="space-y-3 bg-slate-50 p-6 rounded-xl">
             <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center">
                <Quote className="w-4 h-4 mr-2" />
                References
             </h2>
             <ol className="list-decimal list-inside text-xs text-slate-600 space-y-1">
                {report.references.map((ref, i) => (
                  <li key={i}>{ref}</li>
                ))}
             </ol>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScientificReport;
