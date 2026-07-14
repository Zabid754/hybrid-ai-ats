import React from 'react';
import { Search, BrainCircuit } from 'lucide-react';
import Button from '../ui/Button';

const SearchBox = ({ jobDescription, setJobDescription, limit, setLimit, onSearch, isSearching }) => (
  <div className="bg-upay-yellow p-8 rounded-[45px] shadow-2xl">
    <h3 className="text-2xl font-black mb-4 flex items-center gap-3 uppercase tracking-tighter text-upay-blue">
      <Search size={28} /> Match Requirements
    </h3>
    <textarea 
      className="w-full p-6 rounded-[30px] border-none bg-white shadow-inner focus:ring-4 focus:ring-upay-blue/20 outline-none min-h-[160px] font-bold text-lg text-black placeholder-slate-300"
      placeholder="Ex: Senior Python Developer with Django expertise..."
      value={jobDescription}
      onChange={(e) => setJobDescription(e.target.value)}
    />
    
    <div className="flex flex-col md:flex-row justify-between items-center mt-6 gap-6">
      <div className="flex items-center gap-5 bg-white/40 p-4 rounded-3xl border border-upay-blue/5">
        <span className="font-black text-upay-blue uppercase text-[10px] tracking-widest">Top Limit:</span>
        <input 
          type="range" min="1" max="15" 
          value={limit} 
          onChange={(e) => setLimit(e.target.value)} 
          className="accent-upay-blue w-32 md:w-48 cursor-pointer" 
        />
        <span className="bg-upay-blue text-white px-5 py-2 rounded-2xl font-black text-xl shadow-lg">{limit}</span>
      </div>

      <Button 
        variant="blue" 
        onClick={onSearch} 
        isLoading={isSearching} 
        disabled={!jobDescription}
        className="px-14"
      >
        <BrainCircuit size={24} /> Run AI Match
      </Button>
    </div>
  </div>
);

export default SearchBox;