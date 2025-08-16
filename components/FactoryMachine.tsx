
import React from 'react';

interface FactoryMachineProps {
  onClick: () => void;
  health: number;
  maxHealth: number;
  isDefending: boolean;
  isGameOver: boolean;
  imageUrl?: string | null;
}

const FactoryMachine: React.FC<FactoryMachineProps> = ({ onClick, health, maxHealth, isDefending, isGameOver, imageUrl }) => {
  const healthPercentage = health / maxHealth;
  const damageOpacity = 1 - healthPercentage;

  return (
    <div className="relative w-80 h-80 md:w-96 md:h-96 flex items-center justify-center z-0">
      <style>{`
        @keyframes rotate-gear {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        .gear-1 {
            transform-origin: 50% 50%;
            animation: rotate-gear 10s linear infinite;
        }
        .gear-2 {
            transform-origin: 50% 50%;
            animation: rotate-gear 15s linear infinite reverse;
        }
        @keyframes spark-animation {
            0% { stroke-dashoffset: 20; opacity: 1; }
            100% { stroke-dashoffset: 0; opacity: 0; }
        }
        .spark {
            stroke-dasharray: 20;
            animation: spark-animation 0.5s ease-out infinite;
        }
      `}</style>
      
      {isDefending && !isGameOver && (
        <div className="absolute -top-12 w-full">
            <div className="w-full bg-gray-700 rounded-full h-4 border-2 border-gray-900">
                <div 
                    className="bg-green-500 h-full rounded-full transition-all duration-300" 
                    style={{ width: `${healthPercentage * 100}%`}}
                ></div>
            </div>
            <p className="text-center font-bold text-lg mt-1 text-white">FACTORY INTEGRITY</p>
        </div>
      )}
      <button 
        onClick={onClick}
        disabled={isDefending || isGameOver}
        className="relative w-full h-full focus:outline-none transition-transform duration-100 active:scale-95 disabled:scale-100 group"
        style={{
            cursor: isDefending || isGameOver ? 'default' : 'pointer'
        }}
      >
        <svg viewBox="0 0 200 200" className="w-full h-full">
            <defs>
                <filter id="glow">
                    <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                    <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
                 <linearGradient id="metal-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#d0d0d0" />
                    <stop offset="50%" stopColor="#a0a0a0" />
                    <stop offset="100%" stopColor="#d0d0d0" />
                </linearGradient>
            </defs>
            
            {/* Main Machine Body */}
            <path d="M 50,20 Q 20,20 20,50 L 20,150 Q 20,180 50,180 L 150,180 Q 180,180 180,150 L 180,50 Q 180,20 150,20 Z" fill="url(#metal-gradient)" stroke="#505050" strokeWidth="2" />
            
            {/* Screen for Custom Cookie */}
            <rect x="55" y="65" width="90" height="70" fill="#111" stroke="#333" strokeWidth="2" rx="5" />
            {imageUrl && <image href={imageUrl} x="60" y="70" width="80" height="60" />}
             <text x="100" y="55" textAnchor="middle" fill="#ffc107" fontSize="10" className="font-display">FLAGSHIP</text>


            {/* Gears */}
            <g className="gear-1" fill="#808080" stroke="#606060" strokeWidth="1">
                <path d="M 40 40 L 45 35 L 50 35 L 55 40 L 55 45 L 50 50 L 45 50 L 40 45 Z" />
                <circle cx="47.5" cy="42.5" r="3" fill="#606060" />
            </g>
            <g className="gear-2" fill="#808080" stroke="#606060" strokeWidth="1">
                 <path d="M 150 150 L 155 145 L 160 145 L 165 150 L 165 155 L 160 160 L 155 160 L 150 155 Z" />
                <circle cx="157.5" cy="152.5" r="3" fill="#606060" />
            </g>
            
            {/* Pipes and Vents */}
            <rect x="20" y="150" width="30" height="10" fill="#a0a0a0" stroke="#606060" />
            <rect x="150" y="40" width="10" height="20" fill="#a0a0a0" stroke="#606060" />
            <circle cx="155" cy="30" r="5" fill="#a0a0a0" stroke="#606060" />
            
            {/* Button / Interactive area hint */}
             <circle cx="100" cy="160" r="15" fill="#e94560" stroke="white" strokeWidth="1" className="group-active:fill-red-400" filter="url(#glow)" />
             <text x="100" y="163" textAnchor="middle" fill="white" fontSize="8" className="font-bold pointer-events-none">PRESS</text>

        </svg>

        {/* Damage overlay */}
        {(isDefending || isGameOver) && (
            <div className="absolute inset-0 w-full h-full transition-opacity duration-500" style={{ opacity: isGameOver ? 1 : damageOpacity }}>
                <svg viewBox="0 0 200 200" className="w-full h-full">
                     <defs>
                        <filter id="smoke-effect">
                           <feTurbulence type="fractalNoise" baseFrequency="0.1" numOctaves="2" result="noise" />
                           <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" />
                           <feGaussianBlur stdDeviation="2"/>
                        </filter>
                    </defs>
                    {/* Smoke */}
                    <circle cx="70" cy="80" r="15" fill="rgba(255,255,255,0.5)" filter="url(#smoke-effect)" />
                    <circle cx="130" cy="120" r="20" fill="rgba(200,200,200,0.5)" filter="url(#smoke-effect)" />

                    {/* Sparks */}
                    <g stroke="yellow" strokeWidth="2" strokeLinecap="round" fill="none">
                        <path d="M 60 70 l 10 -10" className="spark" style={{animationDelay: '0.1s'}}/>
                        <path d="M 140 130 l -5 12" className="spark" style={{animationDelay: '0.3s'}}/>
                        <path d="M 100 60 l 15 5" className="spark" style={{animationDelay: '0.5s'}}/>
                    </g>
                </svg>
            </div>
        )}
        {isGameOver && (
             <div className="absolute inset-0 w-full h-full bg-black/80 rounded-[45px] flex items-center justify-center">
                <p className="text-4xl font-extrabold text-red-500 transform -rotate-12">OFFLINE</p>
             </div>
        )}
      </button>
    </div>
  );
};

export default FactoryMachine;
