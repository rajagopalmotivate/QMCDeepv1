
import React, { useState } from 'react';
import { MessageSquare, Send, Search, BookOpen, Sparkles } from 'lucide-react';
import { DiscussionQuery, DiscussionResponse, ToneOption, LengthOption, SimulationResult, SimulationParams } from '../types';
import { generateDiscussionAnswer } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface InteractiveDiscussionProps {
  result: SimulationResult;
  params: SimulationParams;
}

const InteractiveDiscussion: React.FC<InteractiveDiscussionProps> = ({ result, params }) => {
  const [question, setQuestion] = useState('');
  const [tone, setTone] = useState<ToneOption>('easy');
  const [length, setLength] = useState<LengthOption>('medium');
  const [comparePapers, setComparePapers] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<DiscussionResponse | null>(null);

  const handleAsk = async () => {
    if (!question.trim()) return;
    
    setIsLoading(true);
    setResponse(null);

    const query: DiscussionQuery = {
      question,
      tone,
      length,
      compareWithPapers: comparePapers
    };

    const answer = await generateDiscussionAnswer(query, result, params);
    setResponse(answer);
    setIsLoading(false);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-8">
      <div className="px-6 py-4 border-b border-slate-200 bg-indigo-50 flex items-center justify-between">
        <h3 className="text-lg font-bold text-indigo-900 flex items-center">
          <Sparkles className="w-5 h-5 mr-2 text-indigo-600" />
          Interactive Analysis Assistant
        </h3>
        <span className="text-xs text-indigo-600 font-medium bg-white px-2 py-1 rounded border border-indigo-200">
           Powered by Gemini LLM
        </span>
      </div>

      <div className="p-6 space-y-6">
        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tone</label>
              <select 
                value={tone} 
                onChange={(e) => setTone(e.target.value as ToneOption)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                 <option value="easy">Easy to Understand (Default)</option>
                 <option value="scientific">Scientific & Formal</option>
                 <option value="scientific_easy">Scientific (Simplified)</option>
                 <option value="kid">Explain to a Child</option>
                 <option value="scientist">Expert / Scientist</option>
              </select>
           </div>
           <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Length</label>
              <select 
                value={length} 
                onChange={(e) => setLength(e.target.value as LengthOption)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                 <option value="short">Short (Concise)</option>
                 <option value="medium">Medium (Standard)</option>
                 <option value="long">Long (Detailed)</option>
              </select>
           </div>
           <div className="flex items-end">
              <label className="flex items-center space-x-2 cursor-pointer bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg w-full hover:bg-slate-100 transition-colors">
                 <input 
                   type="checkbox" 
                   checked={comparePapers}
                   onChange={(e) => setComparePapers(e.target.checked)}
                   className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                 />
                 <span className="text-sm font-medium text-slate-700 flex items-center">
                    <Search className="w-3 h-3 mr-1.5 text-slate-500" />
                    Compare with Papers
                 </span>
              </label>
           </div>
        </div>

        {/* Input */}
        <div className="relative">
           <textarea 
             value={question}
             onChange={(e) => setQuestion(e.target.value)}
             placeholder="Ask a question about the results (e.g., 'Why is the dipole moment so high?' or 'How does this compare to experiment?')"
             className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm min-h-[100px] resize-y"
           />
           <div className="absolute bottom-3 right-3">
              <button 
                onClick={handleAsk}
                disabled={isLoading || !question.trim()}
                className={`px-4 py-2 rounded-lg text-white font-medium flex items-center shadow-sm transition-all ${
                   isLoading || !question.trim() ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-md'
                }`}
              >
                 {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                 ) : (
                    <Send className="w-4 h-4 mr-2" />
                 )}
                 Generate Answer
              </button>
           </div>
        </div>

        {/* Response Area */}
        {response && (
           <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 animate-fadeIn">
              <h4 className="text-sm font-bold text-indigo-900 uppercase tracking-wide mb-3 flex items-center">
                 <MessageSquare className="w-4 h-4 mr-2" />
                 AI Response
              </h4>
              <div className="prose prose-sm prose-slate max-w-none mb-6">
                 <ReactMarkdown>{response.answer}</ReactMarkdown>
              </div>
              
              {response.citations && response.citations.length > 0 && (
                 <div className="border-t border-slate-200 pt-4">
                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center">
                       <BookOpen className="w-3 h-3 mr-1.5" />
                       Sources & Citations
                    </h5>
                    <ul className="space-y-1">
                       {response.citations.map((cit, idx) => (
                          <li key={idx} className="text-xs">
                             <a href={cit.uri} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline truncate block">
                                {idx + 1}. {cit.title}
                             </a>
                          </li>
                       ))}
                    </ul>
                 </div>
              )}
           </div>
        )}
      </div>
    </div>
  );
};

export default InteractiveDiscussion;
