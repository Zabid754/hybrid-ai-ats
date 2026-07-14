import React, { useState, useEffect } from 'react';
import { uploadResume, checkStatus, searchCandidates } from '../api/api';
import Header from '../components/ui/Header';
import UploadPanel from '../components/dashboard/UploadPanel';
import SearchBox from '../components/dashboard/SearchBox';
import CandidateCard from '../components/dashboard/CandidateCard';

function Dashboard() {
  const [jobDescription, setJobDescription] = useState('');
  const [limit, setLimit] = useState(3);
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [uploads, setUploads] = useState([]);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    for (const file of files) {
      try {
        const res = await uploadResume(file);
        setUploads(prev => [...prev, { fileName: file.name, taskId: res.data.task_id, status: 'PENDING' }]);
      } catch (err) { console.error("Upload failed"); }
    }
  };

  useEffect(() => {
    const interval = setInterval(async () => {
      const active = uploads.filter(u => u.status === 'PENDING' || u.status === 'STARTED');
      if (active.length === 0) return;
      const updated = await Promise.all(uploads.map(async (u) => {
        if (u.status === 'SUCCESS' || u.status === 'FAILURE') return u;
        try {
          const res = await checkStatus(u.taskId);
          return { ...u, status: res.data.status };
        } catch { return u; }
      }));
      setUploads(updated);
    }, 3000);
    return () => clearInterval(interval);
  }, [uploads]);

  const handleSearch = async () => {
    setIsSearching(true);
    try {
      const res = await searchCandidates(jobDescription, limit);
      setResults(res.data);
    } catch (err) { alert("Search failed"); }
    finally { setIsSearching(false); }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-4 gap-10">
        <UploadPanel onUpload={handleUpload} uploads={uploads} />
        
        <div className="lg:col-span-3 space-y-8">
          <SearchBox 
            jobDescription={jobDescription} setJobDescription={setJobDescription}
            limit={limit} setLimit={setLimit}
            onSearch={handleSearch} isSearching={isSearching}
          />

          <div className="space-y-6 pb-20">
            {results.map((res, index) => (
              <CandidateCard key={index} res={res} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;