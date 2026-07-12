import React, { useState, useEffect } from 'react';
import { 
  Upload, Search, CheckCircle, Loader2, 
  FileText, BrainCircuit, Users, ExternalLink, AlertCircle 
} from 'lucide-react';
// Make sure to import getFileUrl from your api.js
import { uploadResume, checkStatus, searchCandidates, getFileUrl } from './api';

function App() {
  // --- STATE MANAGEMENT ---
  const [jobDescription, setJobDescription] = useState('');
  const [limit, setLimit] = useState(3); 
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [uploads, setUploads] = useState([]); // Tracks { fileName, taskId, status }

  // --- 1. BULK UPLOAD HANDLER ---
  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    for (const file of files) {
      try {
        const res = await uploadResume(file);
        // Add to the sidebar queue
        setUploads(prev => [...prev, { 
          fileName: file.name, 
          taskId: res.data.task_id, 
          status: 'PENDING' 
        }]);
      } catch (err) {
        console.error("Upload failed for:", file.name);
      }
    }
  };

  // --- 2. REDIS STATUS POLLING (METHOD 2) ---
  useEffect(() => {
    const interval = setInterval(async () => {
      // Find tasks that are still in progress
      const activeTasks = uploads.filter(u => u.status === 'PENDING' || u.status === 'STARTED');
      if (activeTasks.length === 0) return;

      const updatedUploads = await Promise.all(uploads.map(async (u) => {
        if (u.status === 'SUCCESS' || u.status === 'FAILURE') return u;
        try {
          const res = await checkStatus(u.taskId);
          return { ...u, status: res.data.status };
        } catch {
          return u;
        }
      }));
      setUploads(updatedUploads);
    }, 3000);

    return () => clearInterval(interval);
  }, [uploads]);

  // --- 3. SEMANTIC SEARCH HANDLER ---
  const handleSearch = async () => {
    setIsSearching(true);
    try {
      const res = await searchCandidates(jobDescription, limit);
      setResults(res.data);
    } catch (err) {
      alert("Search failed. Ensure your Backend is running and Public.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-upay-black font-sans selection:bg-upay-yellow">
      
      {/* UPAY HEADER */}
      <header className="bg-upay-blue p-5 border-b-8 border-upay-yellow shadow-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-xl flex items-center justify-center overflow-hidden">
               {/* Fixed Logo Image */}
               <img src="/logo.png" alt="upay" className="h-10 object-contain" />
            </div>
            <h2 className="text-white text-2xl font-black tracking-tighter uppercase italic">AI Talent Screener</h2>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <span className="bg-blue-900/40 text-white px-3 py-1 rounded-lg text-[10px] font-bold border border-white/10 uppercase">v1.0 Hybrid Engine</span>
            <span className="bg-upay-yellow text-upay-blue px-4 py-1 rounded-lg text-[10px] font-black uppercase shadow-sm">Online</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-4 gap-10">
        
        {/* LEFT PANEL: UPLOAD & QUEUE */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-50 p-6 rounded-[40px] border-2 border-slate-100 sticky top-32 shadow-sm">
            <h3 className="text-sm font-black mb-5 flex items-center gap-2 uppercase tracking-widest text-upay-blue">
              <Upload size={18} /> Resume Intake
            </h3>
            
            <label className="flex flex-col items-center justify-center w-full h-48 border-4 border-dashed border-upay-blue rounded-[35px] cursor-pointer bg-white hover:bg-upay-yellow/10 transition-all group active:scale-95 shadow-inner">
              <FileText size={56} className="text-upay-blue group-hover:scale-110 transition-all" />
              <p className="mt-3 font-black text-upay-blue text-[10px] uppercase tracking-tighter">Drag & Drop CVs</p>
              <input type="file" className="hidden" multiple onChange={handleUpload} accept=".pdf" />
            </label>

            {/* LIVE TASK LIST */}
            <div className="mt-8 space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {uploads.map((u, i) => (
                <div key={i} className="flex justify-between items-center p-4 bg-white rounded-2xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-left-2">
                  <span className="text-[10px] font-black truncate w-28 uppercase text-slate-500">{u.fileName}</span>
                  {u.status === 'SUCCESS' ? 
                    <span className="text-green-600 bg-green-50 px-2 py-1 rounded-md text-[9px] font-black flex items-center gap-1 shadow-sm">
                      <CheckCircle size={10}/> READY
                    </span> : 
                    <span className="text-upay-blue animate-pulse text-[9px] font-black flex items-center gap-1 uppercase">
                      <Loader2 size={10} className="animate-spin" /> Analyzing
                    </span>
                  }
                </div>
              ))}
              {uploads.length === 0 && (
                <div className="text-center py-10">
                   <p className="text-slate-300 text-[10px] font-black uppercase italic tracking-widest leading-relaxed">Waiting for<br/>Resumes...</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: SEARCH & RESULTS */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* SEARCH BOX */}
          <div className="bg-upay-yellow p-10 rounded-[50px] shadow-2xl relative">
            <h3 className="text-2xl font-black mb-5 flex items-center gap-3 uppercase tracking-tighter text-upay-blue">
              <Search size={32} /> Match Job Description
            </h3>
            <textarea 
              className="w-full p-8 rounded-[35px] border-none bg-white shadow-inner focus:ring-8 focus:ring-upay-blue/10 outline-none min-h-[180px] font-bold text-lg text-black placeholder-slate-300"
              placeholder="Ex: Need a Python Backend expert with experience in building high-scale FinTech APIs..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
            
            <div className="flex flex-col md:flex-row justify-between items-center mt-8 gap-6">
              <div className="flex items-center gap-5 bg-white/50 p-4 rounded-3xl border border-upay-blue/5">
                <span className="font-black text-upay-blue uppercase text-[10px] tracking-[0.2em] ml-2">Top Count:</span>
                <input 
                  type="range" min="1" max="15" 
                  value={limit} 
                  onChange={(e) => setLimit(e.target.value)} 
                  className="accent-upay-blue w-32 md:w-48 h-2 cursor-pointer" 
                />
                <span className="bg-upay-blue text-white px-5 py-2 rounded-2xl font-black text-xl shadow-lg">{limit}</span>
              </div>

              <button 
                onClick={handleSearch}
                disabled={isSearching || !jobDescription}
                className="w-full md:w-auto bg-upay-blue text-white px-16 py-6 rounded-[30px] font-black text-xl shadow-2xl hover:bg-black hover:-translate-y-1 active:scale-95 transition-all flex items-center justify-center gap-4 uppercase tracking-tight disabled:opacity-50"
              >
                {isSearching ? <Loader2 className="animate-spin" /> : <BrainCircuit size={24} />}
                {isSearching ? 'Processing...' : 'Run AI Match'}
              </button>
            </div>
          </div>

          {/* CANDIDATE RESULTS LIST */}
          <div className="space-y-8 pb-24">
            {results.map((res, index) => (
              <div key={index} className="bg-white rounded-[50px] border-l-[18px] border-upay-blue p-10 shadow-sm border-y border-r border-slate-100 hover:shadow-2xl transition-all group animate-in fade-in slide-in-from-bottom-4">
                
                {/* CARD HEADER: NAME, SCORE, VIEW CV */}
                <div className="flex justify-between items-start mb-10">
                  <div className="flex items-center gap-8">
                    <div className="bg-upay-yellow text-upay-blue w-20 h-20 rounded-[28px] flex items-center justify-center font-black text-4xl shadow-md italic group-hover:rotate-3 transition-transform">
                      {res.rank}
                    </div>
                    <div>
                      <h3 className="text-4xl font-black uppercase tracking-tighter leading-none mb-3 text-upay-black">{res.candidate_name}</h3>
                      
                      {/* VIEW CV BUTTON (FIXED URL LOGIC) */}
                      <a 
                        href={getFileUrl(res.file_url)} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-[10px] font-black bg-upay-blue text-white px-6 py-2.5 rounded-2xl hover:bg-black transition-all uppercase tracking-widest shadow-xl"
                      >
                        <ExternalLink size={12} /> View Original CV
                      </a>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-7xl font-black text-upay-blue leading-none">{Math.round(res.semantic_score)}%</div>
                    <p className="text-slate-300 font-black text-[12px] uppercase tracking-[0.4em] mt-2 mr-1">Match Index</p>
                  </div>
                </div>

                {/* AI REASONING DETAILS */}
                {res.ai_reasoning && (
                  <div className="mt-10 pt-10 border-t-4 border-slate-50 space-y-8">
                    
                    {/* SUMMARY BOX */}
                    <div className="bg-blue-50 p-8 rounded-[40px] border border-blue-100 shadow-inner">
                      <h4 className="text-upay-blue font-black text-[11px] uppercase mb-4 tracking-[0.3em] italic underline decoration-upay-yellow decoration-4">AI Recruiter Insights</h4>
                      <p className="text-lg font-bold leading-relaxed italic text-slate-700">"{res.ai_reasoning.fit_summary}"</p>
                    </div>

                    {/* MATCHES VS GAPS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="bg-green-50 p-8 rounded-[35px] border border-green-100">
                        <h4 className="text-green-600 font-black text-[11px] uppercase mb-5 tracking-widest">Candidate Strengths</h4>
                        <div className="flex flex-wrap gap-3">
                          {res.ai_reasoning.top_skills_matched?.map((s, i) => (
                            <span key={i} className="bg-white text-green-700 px-4 py-2 rounded-2xl text-[11px] font-black border border-green-100 shadow-sm transition-transform hover:scale-105 cursor-default">✓ {s}</span>
                          ))}
                        </div>
                      </div>
                      <div className="bg-red-50 p-8 rounded-[35px] border border-red-100">
                        <h4 className="text-red-500 font-black text-[11px] uppercase mb-5 tracking-widest">Identified Gaps</h4>
                        <div className="flex flex-wrap gap-3">
                          {res.ai_reasoning.missing_requirements?.map((s, i) => (
                            <span key={i} className="bg-white text-red-600 px-4 py-2 rounded-2xl text-[11px] font-black border border-red-100 shadow-sm transition-transform hover:scale-105 cursor-default">✕ {s}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* FINAL OUTCOME */}
                    <div className="flex justify-between items-center pt-8 px-6">
                       <span className="text-[11px] font-black text-slate-300 uppercase tracking-[0.5em]">Hiring Recommendation</span>
                       <span className={`px-12 py-4 rounded-3xl font-black text-sm uppercase shadow-2xl border-b-8 border-black/10 transition-transform hover:-rotate-1 ${
                          res.ai_reasoning.hiring_verdict === 'Highly Recommended' ? 'bg-green-600 text-white' :
                          res.ai_reasoning.hiring_verdict === 'Potential Match' ? 'bg-upay-yellow text-upay-blue border-upay-blue/20' : 'bg-red-600 text-white'
                       }`}>
                         {res.ai_reasoning.hiring_verdict}
                       </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {/* EMPTY STATE VIEW */}
            {results.length === 0 && !isSearching && (
               <div className="text-center py-32 border-8 border-dotted border-slate-50 rounded-[70px] bg-slate-50/20">
                  <Users size={80} className="mx-auto text-slate-100 mb-6" />
                  <p className="text-slate-300 font-black uppercase tracking-[0.5em] text-sm italic">Analyze your talent pool</p>
               </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;