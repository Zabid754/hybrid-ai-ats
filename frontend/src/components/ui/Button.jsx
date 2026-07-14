import React from 'react';
import { Loader2 } from 'lucide-react';

const Button = ({ children, onClick, variant = 'blue', isLoading = false, disabled = false, className = "" }) => {
  const variants = {
    blue: "bg-upay-blue text-white hover:bg-black",
    yellow: "bg-upay-yellow text-upay-blue hover:shadow-xl",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`px-8 py-4 rounded-[24px] font-black uppercase transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 shadow-lg ${variants[variant]} ${className}`}
    >
      {isLoading ? <Loader2 className="animate-spin" size={20} /> : children}
    </button>
  );
};

export default Button;