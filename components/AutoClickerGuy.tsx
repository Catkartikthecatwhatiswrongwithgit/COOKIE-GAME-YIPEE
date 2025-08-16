
import React from 'react';

interface AutoClickerGuyProps {
  onClick: () => void;
}

const AutoClickerGuy: React.FC<AutoClickerGuyProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="absolute bottom-10 right-10 w-24 h-24 bg-yellow-600/50 rounded-full p-2 animate-bounce cursor-pointer hover:bg-yellow-500/50 transition-colors z-20 group"
      title="Click me!"
      aria-label="Activate Auto-Clicker"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full text-white group-hover:text-yellow-300 transition-colors"
      >
        <path d="M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M20 21V19C20 16.7909 18.2091 15 16 15H8C5.79086 15 4 16.7909 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
         <path d="M19 8h-2v3h-3v2h3v3h2v-3h3v-2h-3z" fill="#ffc107" />
      </svg>

      <div className="absolute -top-4 -left-4 w-32 text-center bg-black/70 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity">
        Hire Auto-Clicker Guy!
      </div>
    </button>
  );
};

export default AutoClickerGuy;
