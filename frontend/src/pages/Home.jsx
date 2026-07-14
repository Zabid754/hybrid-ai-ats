import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileUp, Search, UserCheck } from 'lucide-react';
import Header from '../components/ui/Header.jsx';
import Button from '../components/ui/Button.jsx';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <section className="bg-upay-yellow py-24 px-6 text-center">
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-upay-blue leading-none mb-6">
          HIRE AT THE <br/> SPEED OF <span className="italic underline">UPAY.</span>
        </h1>
        <p className="text-xl font-bold text-upay-blue/80 mb-10 max-w-2xl mx-auto uppercase tracking-tighter">
          The most advanced AI Screener for modern recruiters.
        </p>
        <Button variant="blue" onClick={() => navigate('/dashboard')} className="mx-auto text-xl px-12">
          Get Started <ArrowRight />
        </Button>
      </section>

      <section className="max-w-6xl mx-auto py-24 px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
        <StepCard num="1" icon={<FileUp />} title="Upload CVs" desc="Bulk intake for candidate PDFs." />
        <StepCard num="2" icon={<Search />} title="Describe Role" desc="Paste job requirements in English." />
        <StepCard num="3" icon={<UserCheck />} title="AI Match" desc="Get ranked results with reasoning." />
      </section>
    </div>
  );
}

const StepCard = ({ num, icon, title, desc }) => (
  <div className="p-10 rounded-[40px] bg-slate-50 border-2 border-slate-100 text-center relative group hover:border-upay-blue transition-all">
    <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-upay-blue text-white w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">{num}</div>
    <div className="text-upay-blue flex justify-center mb-4">{React.cloneElement(icon, { size: 48 })}</div>
    <h3 className="font-black text-lg uppercase mb-2">{title}</h3>
    <p className="text-sm font-bold text-slate-400">{desc}</p>
  </div>
);

export default Home;