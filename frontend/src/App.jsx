import React, { useState, useEffect } from 'react';
import { Upload, Search, CheckCircle, Loader2, FileText, BrainCircuit, Users, Clock } from 'lucide-react';
import { uploadResume, checkStatus, searchCandidates } from './api';

function App() {
  // --- STATES ---
  const [jobDescription, setJobDescription] = useState('');
  const [limit, setLimit] = useState(3); // Default to 3
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [uploads, setUploads] = useState([]); // Tracks { fileName, taskId, status }

  // --- 1. BULK UPLOAD HANDLER ---
  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    for (const file of files) {
      try {
        const res = await uploadResume(file);
        // Add to the sidebar queue immediately
        setUploads(prev => [...prev, { 
          fileName: file.name, 
          taskId: res.data.task_id, 
          status: 'PENDING' 
        }]);
      } catch (err) {
        console.error("Upload failed for:", file.name, err);
      }
    }
  };

  // --- 2. REDIS POLLING (METHOD 2) ---
  useEffect(() => {
    const interval = setInterval(async () => {
      // Only poll for tasks that aren't finished yet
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
    }, 3000); // Check every 3 seconds

    return () => clearInterval(interval);
  }, [uploads]);

  // --- 3. AI SEARCH HANDLER ---
  const handleSearch = async () => {
    setIsSearching(true);
    try {
      const res = await searchCandidates(jobDescription, limit);
      setResults(res.data);
    } catch (err) {
      alert("Search failed. Ensure your Backend and Redis are running.");
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-upay-yellow">
      
      {/* UPAY HEADER */}
      <header className="bg-upay-blue p-5 border-b-8 border-upay-yellow shadow-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-xl text-upay-blue font-black text-2xl italic tracking-tighter">upay</div>
            <h1 className="text-white text-xl font-black uppercase tracking-widest hidden sm:block">AI TALENT SCREENER</h1>
          </div>
          <div className="flex gap-2">
            <span className="bg-white/10 text-white px-3 py-1 rounded-lg text-[10px] font-bold border border-white/20">Llama 3.3 70B</span>
            <span className="bg-upay-yellow text-upay-blue px-3 py-1 rounded-lg text-[10px] font-black uppercase animate-pulse">Live</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-4 gap-10">
        
        {/* LEFT PANEL: UPLOADS & QUEUE */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-200 sticky top-28">
            <h2 className="text-sm font-black mb-4 uppercase tracking-widest flex items-center gap-2">
              <Upload size={18} className="text-upay-blue" /> Resume Intake
            </h2>
            
            <label className="flex flex-col items-center justify-center w-full h-44 border-4 border-dashed border-upay-blue rounded-[32px] cursor-pointer bg-white hover:bg-upay-yellow/10 transition-all group shadow-sm">
              <FileText size={48} className="text-upay-blue group-hover:scale-110 transition-all" />
              <p className="mt-2 font-black text-upay-blue text-[10px]">DROP PDF FILES</p>
              <input type="file" className="hidden" multiple onChange={handleUpload} accept=".pdf" />
            </label>

            {/* LIVE QUEUE STATUS */}
            <div className="mt-8 space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {uploads.map((u, i) => (
                <div key={i} className="flex justify-between items-center p-4 bg-white rounded-2xl border shadow-sm">
                  <span className="text-[10px] font-black truncate w-24 uppercase">{u.fileName}</span>
                  {u.status === 'SUCCESS' ? 
                    <span className="text-green-600 font-black text-[10px] bg-green-50 px-2 py-1 rounded-lg flex items-center gap-1"><CheckCircle size={10}/> READY</span> : 
                    <span className="text-upay-blue animate-pulse font-black text-[10px] flex items-center gap-1"><Loader2 size={10} className="animate-spin"/> ANALYZING</span>
                  }
                </div>
              ))}
              {uploads.length === 0 && <p className="text-center text-slate-300 text-[10px] font-black uppercase py-4 italic">No active uploads</p>}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: SEARCH & RESULTS */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* SEARCH BOX */}
          <div className="bg-upay-yellow p-8 rounded-[40px] shadow-2xl">
            <h2 className="text-2xl font-black mb-4 uppercase text-upay-blue flex items-center gap-3">
              <Search size={32} /> Search by Requirements
            </h2>
            <textarea 
              className="w-full p-6 rounded-3xl border-none bg-white shadow-inner focus:ring-4 focus:ring-upay-blue/20 outline-none min-h-[150px] font-bold text-lg text-black placeholder-slate-300"
              placeholder="Paste Job Description here (e.g. Backend Engineer with Django expertise...)"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
            
            <div className="flex flex-col md:flex-row justify-between items-center mt-6 gap-6">
              <div className="flex flex-col gap-1 w-full md:w-auto">
                <div className="flex items-center gap-4 bg-white/40 p-4 rounded-2xl border border-upay-blue/5">
                  <span className="font-black text-upay-blue uppercase text-xs">Evaluate Top:</span>
                  <input 
                    type="range" min="1" max="15" 
                    value={limit} 
                    onChange={(e) => setLimit(e.target.value)} 
                    className="accent-upay-blue w-32 md:w-48" 
                  />
                  <span className="bg-upay-blue text-white px-4 py-1 rounded-xl font-black text-xl shadow-md">{limit}</span>
                </div>
                {isSearching && (
                   <p className="text-[10px] font-bold text-upay-blue flex items-center gap-1 ml-2 animate-bounce">
                     <Clock size={12}/> AI is matching in 10s intervals...
                   </p>
                )}
              </div>

              <button 
                onClick={handleSearch}
                disabled={isSearching || !jobDescription}
                className="w-full md:w-auto bg-upay-blue text-white px-12 py-5 rounded-[24px] font-black text-lg shadow-2xl hover:bg-black active:scale-95 transition-all flex items-center justify-center gap-3 uppercase tracking-tighter disabled:opacity-50"
              >
                {isSearching ? <Loader2 className="animate-spin" /> : <BrainCircuit />}
                {isSearching ? 'Thinking...' : 'Start Matching'}
              </button>
            </div>
          </div>

          {/* RESULTS LIST */}
          <div className="space-y-6">
            {results.map((res, index) => (
              <div key={index} className="bg-white rounded-[40px] border-l-[16px] border-upay-blue p-8 shadow-sm border-y border-r border-slate-100 hover:shadow-xl transition-all">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-6">
                    <div className="bg-upay-yellow text-upay-blue w-16 h-16 rounded-3xl flex items-center justify-center font-black text-3xl shadow-sm italic">
                      {res.rank}
                    </div>
                    <div>
                      <h3 className="text-3xl font-black uppercase tracking-tight">{res.candidate_name}</h3>
                      <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.3em]">Semantic Compatibility</p>
                    </div>
                  </div>
                  <div className="text-6xl font-black text-upay-blue">{Math.round(res.semantic_score)}%</div>
                </div>

                {res.ai_reasoning && (
                  <div className="mt-8 pt-8 border-t-2 border-slate-50 space-y-6">
                    {/* AI SUMMARY */}
                    <div className="bg-blue-50 p-6 rounded-[32px] border border-blue-100 shadow-inner">
                      <h4 className="text-upay-blue font-black text-[10px] uppercase mb-3 tracking-widest italic underline">AI Recruiter Summary</h4>
                      <p className="text-md font-bold leading-relaxed italic text-slate-700">"{res.ai_reasoning.fit_summary}"</p>
                    </div>

                    {/* MATCHES VS GAPS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-green-50 p-6 rounded-3xl border border-green-100">
                        <h4 className="text-green-600 font-black text-[10px] uppercase mb-4 tracking-widest">Matched Strengths</h4>
                        <div className="flex flex-wrap gap-2">
                          {res.ai_reasoning.top_skills_matched?.map((s, i) => (
                            <span key={i} className="bg-white text-green-700 px-3 py-1.5 rounded-xl text-[10px] font-black border border-green-100 shadow-sm">✓ {s}</span>
                          ))}
                        </div>
                      </div>
                      <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
                        <h4 className="text-red-500 font-black text-[10px] uppercase mb-4 tracking-widest">Identified Gaps</h4>
                        <div className="flex flex-wrap gap-2">
                          {res.ai_reasoning.missing_requirements?.map((s, i) => (
                            <span key={i} className="bg-white text-red-600 px-3 py-1.5 rounded-xl text-[10px] font-black border border-red-100 shadow-sm">✕ {s}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* VERDICT BADGE */}
                    <div className="flex justify-between items-center pt-4">
                       <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Hiring Recommendation</span>
                       <span className={`px-10 py-3 rounded-2xl font-black text-sm uppercase shadow-lg ${
                          res.ai_reasoning.hiring_verdict === 'Highly Recommended' ? 'bg-green-600 text-white' :
                          res.ai_reasoning.hiring_verdict === 'Potential Match' ? 'bg-upay-yellow text-upay-blue' : 'bg-red-600 text-white'
                       }`}>
                         {res.ai_reasoning.hiring_verdict}
                       </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {/* EMPTY STATE */}
            {results.length === 0 && !isSearching && (
               <div className="text-center py-20 border-4 border-dashed border-slate-100 rounded-[50px]">
                  <Users size={64} className="mx-auto text-slate-100 mb-4" />
                  <p className="text-slate-300 font-black uppercase tracking-widest">No Search Results Found</p>
               </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;