import React from 'react';
import { Upload, FileText, CheckCircle, Loader2 } from 'lucide-react';

const UploadPanel = ({ onUpload, uploads }) => (
  <div className="bg-slate-50 p-6 rounded-[35px] border border-slate-200 sticky top-32 shadow-sm">
    <h3 className="text-sm font-black mb-4 flex items-center gap-2 uppercase tracking-widest text-upay-blue">
      <Upload size={18} /> Resume Intake
    </h3>
    
    <label className="flex flex-col items-center justify-center w-full h-44 border-4 border-dashed border-upay-blue rounded-[30px] cursor-pointer bg-white hover:bg-upay-yellow/10 transition-all group shadow-inner">
      <FileText size={48} className="text-upay-blue group-hover:scale-110 transition-all" />
      <p className="mt-3 font-black text-upay-blue text-[10px] uppercase">Select PDF Files</p>
      <input type="file" className="hidden" multiple onChange={onUpload} accept=".pdf" />
    </label>

    <div className="mt-8 space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
      {uploads.map((u, i) => (
        <div key={i} className="flex justify-between items-center p-4 bg-white rounded-2xl border border-slate-100 shadow-sm transition-all animate-in fade-in">
          <span className="text-[10px] font-black truncate w-24 uppercase text-slate-600">{u.fileName}</span>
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
    </div>
  </div>
);

export default UploadPanel;