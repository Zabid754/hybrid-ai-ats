import React from 'react';
import { Trash2, FileText, Users, CheckSquare, Square } from 'lucide-react';
import { getFileUrl } from '../../api/api';

const CandidateHistoryCard = ({ cv, onDelete, isSelected, onSelect }) => (
  <div 
    className={`relative bg-slate-50 border-2 rounded-[40px] p-8 transition-all duration-300 group ${
      isSelected 
        ? 'border-upay-blue bg-blue-50/50 shadow-inner' 
        : 'border-slate-100 hover:border-upay-yellow hover:shadow-md'
    }`}
  >
    {/* 1. SELECTION TOGGLE (Top Left) */}
    <div 
      onClick={() => onSelect(cv.id)}
      className="absolute top-8 left-8 cursor-pointer z-10 transition-transform active:scale-90"
    >
      {isSelected ? (
        <CheckSquare className="text-upay-blue" size={28} fill="#ffcf00" fillOpacity="0.2" />
      ) : (
        <Square className="text-slate-200 hover:text-upay-blue transition-colors" size={28} />
      )}
    </div>

    {/* 2. INDIVIDUAL DELETE (Top Right) */}
    <button 
      onClick={(e) => {
        e.stopPropagation(); // Prevents triggering the selection when deleting
        onDelete(cv.id);
      }}
      className="absolute top-6 right-6 p-3 bg-white text-red-500 rounded-2xl shadow-sm hover:bg-red-500 hover:text-white transition-all border border-red-50"
    >
      <Trash2 size={18} />
    </button>

    {/* 3. ICON & METADATA */}
    <div className="flex flex-col items-center">
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-sm transition-colors ${
        isSelected ? 'bg-upay-yellow text-upay-blue' : 'bg-upay-blue text-white'
      }`}>
        <Users size={32} />
      </div>

      <h3 className="text-xl font-black uppercase mb-6 truncate w-full text-center px-4">
        {cv.name}
      </h3>

      {/* 4. ACTION BUTTON */}
      <a 
        href={getFileUrl(cv.file_url)} 
        target="_blank" 
        rel="noopener noreferrer"
        className="w-full bg-upay-blue text-white py-4 rounded-2xl font-black text-xs uppercase flex items-center justify-center gap-2 hover:bg-black transition-all shadow-lg"
      >
        <FileText size={16} /> Open CV
      </a>
    </div>
  </div>
);

export default CandidateHistoryCard;