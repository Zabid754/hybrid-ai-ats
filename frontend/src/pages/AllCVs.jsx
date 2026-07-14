import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, Inbox } from 'lucide-react';

// API Imports (Ensure bulkDeleteResumes is exported in your api.js)
import { getAllResumes, deleteResume, bulkDeleteResumes } from '../api/api';

// Component Imports
import Header from '../components/ui/Header';
import HistoryToolbar from '../components/dashboard/HistoryToolbar';
import CandidateHistoryCard from '../components/dashboard/CandidateHistoryCard';

function AllCVs() {
  const [resumes, setResumes] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]); // Array to track checked CVs
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      const res = await getAllResumes();
      setResumes(res.data);
    } catch (err) {
      console.error("Error fetching talent pool:", err);
    } finally {
      setLoading(false);
    }
  };

  // --- 1. SELECTION LOGIC ---
  const handleToggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === resumes.length) {
      setSelectedIds([]); // Deselect all
    } else {
      setSelectedIds(resumes.map(r => r.id)); // Select all IDs
    }
  };

  // --- 2. DELETE LOGIC (SINGLE) ---
  const handleDeleteOne = async (id) => {
    if (window.confirm("Delete this candidate record forever?")) {
      try {
        await deleteResume(id);
        setResumes(resumes.filter(r => r.id !== id));
        setSelectedIds(selectedIds.filter(i => i !== id)); // Remove from selection if there
      } catch (err) {
        alert("Delete failed");
      }
    }
  };

  // --- 3. DELETE LOGIC (BULK) ---
  const handleBulkDelete = async () => {
    if (window.confirm(`Delete ${selectedIds.length} selected candidates?`)) {
      try {
        await bulkDeleteResumes(selectedIds);
        // Remove all selected IDs from the main list
        setResumes(resumes.filter(r => !selectedIds.includes(r.id)));
        setSelectedIds([]); // Clear selection
      } catch (err) {
        alert("Bulk delete failed");
      }
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-upay-black">
      <Header />
      
      <main className="max-w-7xl mx-auto p-8">
        
        {/* TOP BAR */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div>
            <button 
              onClick={() => navigate('/dashboard')} 
              className="flex items-center gap-2 text-upay-blue font-black uppercase text-[10px] mb-4 hover:underline transition-all"
            >
              <ArrowLeft size={14} /> Back to Dashboard
            </button>
            <h1 className="text-5xl font-black uppercase tracking-tighter text-upay-blue leading-none">
              Talent History
            </h1>
          </div>

          {/* BULK ACTIONS TOOLBAR */}
          <HistoryToolbar 
            totalCount={resumes.length} 
            selectedCount={selectedIds.length}
            onSelectAll={handleSelectAll}
            onBulkDelete={handleBulkDelete}
          />
        </div>

        {/* DATA GRID */}
        {loading ? (
          <div className="flex justify-center py-32">
            <Loader2 className="animate-spin text-upay-blue" size={64} />
          </div>
        ) : resumes.length === 0 ? (
          <div className="text-center py-40 border-8 border-dotted rounded-[80px] border-slate-50 bg-slate-50/20">
             <Inbox size={80} className="mx-auto text-slate-200 mb-6" />
             <p className="text-slate-300 font-black uppercase italic tracking-widest">History is empty</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {resumes.map(cv => (
              <CandidateHistoryCard 
                key={cv.id} 
                cv={cv} 
                onDelete={handleDeleteOne}
                isSelected={selectedIds.includes(cv.id)}
                onSelect={handleToggleSelect}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default AllCVs;