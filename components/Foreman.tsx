
import React from 'react';

interface ForemanProps {
  onClick: () => void;
}

const Foreman: React.FC<ForemanProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="absolute bottom-10 right-10 w-24 h-24 bg-gray-800/50 rounded-full p-2 animate-bounce cursor-pointer hover:bg-yellow-500/50 transition-colors z-20 group"
      title="Click me!"
      aria-label="Activate Auto-Production"
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full text-white group-hover:text-yellow-300 transition-colors"
      >
        <path d="M12 2C9.24 2 7 4.24 7 7s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0 9c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" />
        <path d="M16.48 13.65c-1.39-.73-2.89-1.15-4.48-1.15s-3.09.42-4.48 1.15C5.3 14.46 4 16.09 4 18v2h16v-2c0-1.91-1.3-3.54-3.52-4.35zM6 18c.22-.72.73-1.39 1.45-1.83.9-.47 1.97-.72 3.05-.72s2.15.25 3.05.72c.72.44 1.23 1.11 1.45 1.83H6z" />
        <path d="M19 8h-2v3h-3v2h3v3h2v-3h3v-2h-3z" fill="#ffc107" />
      </svg>

      <div className="absolute -top-4 -left-4 w-32 text-center bg-black/70 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity">
        Start Automated Production!
      </div>
    </button>
  );
};

export default Foreman;
