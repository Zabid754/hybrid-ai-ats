import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';

const Header = () => (
  <header className="bg-upay-blue p-5 border-b-8 border-upay-yellow shadow-xl sticky top-0 z-50">
    <div className="max-w-7xl mx-auto flex justify-between items-center">
      <Link to="/" className="flex items-center gap-4 group">
        <div className="bg-white p-2 rounded-xl h-12 w-24 flex items-center justify-center overflow-hidden shadow-sm group-hover:shadow-lg transition-all">
           <img src="/logo.png" alt="upay" className="h-full w-full object-contain" />
        </div>
        <h2 className="text-white text-xl font-black tracking-tighter uppercase italic hidden sm:block">
            AI Talent Screener
        </h2>
      </Link>

      <Navbar />
    </div>
  </header>
);

export default Header;