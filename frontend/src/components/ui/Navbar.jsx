import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();

  const linkBase = "text-sm font-black uppercase tracking-widest transition-all duration-200 py-2 border-b-2";
  const activeStyle = "text-upay-yellow border-upay-yellow";
  const inactiveStyle = "text-white border-transparent hover:text-upay-yellow hover:border-upay-yellow";

  return (
    <nav className="flex items-center gap-8">
      {/* 1. Always visible */}
      <Link to="/" className={`${linkBase} ${location.pathname === '/' ? activeStyle : inactiveStyle}`}>
        Home
      </Link>

      {/* 2. Always visible */}
      <a href="https://www.upaybd.com/" target="_blank" rel="noopener noreferrer" className={`${linkBase} ${inactiveStyle}`}>
        About Upay
      </a>

      {/* 3. "View All CV" - Only visible when on the Dashboard */}
      {location.pathname === '/dashboard' && (
        <Link to="/history" className={`${linkBase} ${inactiveStyle}`}>
          View All CV
        </Link>
      )}

      {/* 4. "Get Started" - Only visible when NOT on the Dashboard */}
      {location.pathname !== '/dashboard' && location.pathname !== '/history' && (
        <Link 
          to="/dashboard" 
          className="bg-upay-yellow text-upay-blue px-6 py-2 rounded-full font-black text-xs uppercase shadow-md hover:bg-white hover:scale-105 active:scale-95 transition-all"
        >
          Get Started
        </Link>
      )}
    </nav>
  );
};

export default Navbar;