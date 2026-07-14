import React from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { getFileUrl } from '../../api/api';

const CandidateCard = ({ res }) => (
  <div className="bg-white rounded-[45px] border-l-[16px] border-upay-blue p-8 shadow-sm border-y border-r border-slate-100 hover:shadow-xl transition-all group animate-in fade-in slide-in-from-bottom-4 mb-6">
    
    {/* HEADER: NAME, SCORE, VIEW CV */}
    <div className="flex justify-between items-start mb-8">
      <div className="flex items-center gap-6">
        <div className="bg-upay-yellow text-upay-blue w-16 h-16 rounded-2xl flex items-center justify-center font-black text-3xl shadow-sm italic group-hover:rotate-3 transition-transform">
          {res.rank}
        </div>
        <div>
          <h3 className="text-3xl font-black uppercase tracking-tight leading-none mb-3">{res.candidate_name}</h3>
          <a 
            href={getFileUrl(res.file_url)} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="inline-flex items-center gap-2 text-[9px] font-black bg-upay-blue text-white px-4 py-2 rounded-xl hover:bg-black transition-all uppercase tracking-widest shadow-md"
          >
            <ExternalLink size={10} /> View Original CV
          </a>
        </div>
      </div>
      <div className="text-6xl font-black text-upay-blue">{Math.round(res.semantic_score)}%</div>
    </div>

    {res.ai_reasoning && (
      <div className="mt-8 pt-8 border-t-2 border-slate-50 space-y-6">
        
        {/* AI SUMMARY BOX */}
        <div className="bg-blue-50 p-6 rounded-[35px] border border-blue-100/50 shadow-inner">
          <h4 className="text-upay-blue font-black text-[10px] uppercase mb-3 tracking-widest italic underline decoration-upay-yellow decoration-2">AI Recruiter Insights</h4>
          <p className="text-md font-bold leading-relaxed italic text-slate-700">"{res.ai_reasoning.fit_summary}"</p>
        </div>

        {/* STRENGTHS VS GAPS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-green-50 p-6 rounded-[30px] border border-green-100">
            <h4 className="text-green-600 font-black text-[10px] uppercase mb-4 tracking-widest">Matched Strengths</h4>
            <div className="flex flex-wrap gap-2">
              {res.ai_reasoning.top_skills_matched?.map((s, i) => (
                <span key={i} className="bg-white text-green-700 px-3 py-1.5 rounded-xl text-[10px] font-black border border-green-100 shadow-sm">✓ {s}</span>
              ))}
            </div>
          </div>
          <div className="bg-red-50 p-6 rounded-[30px] border border-red-100">
            <h4 className="text-red-500 font-black text-[10px] uppercase mb-4 tracking-widest">Identified Gaps</h4>
            <div className="flex flex-wrap gap-2">
              {res.ai_reasoning.missing_requirements?.map((s, i) => (
                <span key={i} className="bg-white text-red-600 px-3 py-1.5 rounded-xl text-[10px] font-black border border-red-100 shadow-sm">✕ {s}</span>
              ))}
            </div>
          </div>
        </div>

        {/* --- VERDICT FOOTER: THIS WAS MISSING --- */}
        <div className="flex justify-between items-center pt-6 px-4">
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Hiring Verdict</span>
            <span className={`px-10 py-3 rounded-2xl font-black text-sm uppercase shadow-lg transition-transform hover:scale-105 ${
                res.ai_reasoning.hiring_verdict === 'Highly Recommended' ? 'bg-green-600 text-white' :
                res.ai_reasoning.hiring_verdict === 'Potential Match' ? 'bg-upay-yellow text-upay-blue' : 'bg-red-600 text-white'
            }`}>
                {res.ai_reasoning.hiring_verdict || "Under Review"}
            </span>
        </div>
      </div>
    )}
  </div>
);

export default CandidateCard;