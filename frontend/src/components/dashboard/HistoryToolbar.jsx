import React from 'react';
import { Trash2, CheckSquare, Square } from 'lucide-react';

const HistoryToolbar = ({ totalCount, selectedCount, onSelectAll, onBulkDelete }) => {
  if (totalCount === 0) return null;

  return (
    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-top-2">
      <button 
        onClick={onSelectAll} 
        className="flex items-center gap-2 text-[10px] font-black uppercase text-upay-blue px-4 py-2 bg-white rounded-xl border hover:bg-upay-blue hover:text-white transition-all shadow-sm"
      >
        {selectedCount === totalCount ? <CheckSquare size={14}/> : <Square size={14}/>}
        {selectedCount === totalCount ? "Deselect All" : "Select All"}
      </button>
      
      {selectedCount > 0 && (
        <button 
          onClick={onBulkDelete}
          className="flex items-center gap-2 text-[10px] font-black uppercase bg-red-500 text-white px-6 py-2 rounded-xl hover:bg-black transition-all shadow-md animate-in zoom-in"
        >
          <Trash2 size={14}/> Delete ({selectedCount})
        </button>
      )}
    </div>
  );
};

export default HistoryToolbar;