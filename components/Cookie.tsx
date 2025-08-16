
import React from 'react';

interface CookieProps {
  onClick: () => void;
  health: number;
  maxHealth: number;
  isDefending: boolean;
  isGameOver: boolean;
  imageUrl?: string | null;
}

const Cookie: React.FC<CookieProps> = ({ onClick, health, maxHealth, isDefending, isGameOver, imageUrl }) => {
  const healthPercentage = health / maxHealth;
  const crackId = `crack-mask-${React.useId()}`;

  const renderDefaultCookie = () => (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <defs>
        <filter id="cookieTexture" x="-20%" y="-20%" width="140%" height="140%">
            {/* 1. Create noise for texture */}
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" result="noise" />
            
            {/* 2. Create lighting from the noise texture to give it depth */}
            <feDiffuseLighting in="noise" lightingColor="#d2b48c" surfaceScale="6" result="diffuse">
                <feDistantLight azimuth="45" elevation="50" />
            </feDiffuseLighting>

            {/* 3. Add subtle highlights from another angle */}
            <feSpecularLighting in="noise" surfaceScale="3" specularConstant="0.5" specularExponent="30" lightingColor="#FFF5E0" result="specular">
                <feDistantLight azimuth="-45" elevation="50" />
            </feSpecularLighting>
            
            {/* 4. Combine diffuse and specular lighting */}
            <feComposite in="diffuse" in2="specular" operator="arithmetic" k1="1" k2="0" k3="1" k4="0" result="litNoise"/>
            
            {/* 5. Clip lighting to cookie shape */}
            <feComposite in="litNoise" in2="SourceAlpha" operator="in" result="clippedLitNoise"/>
            
            {/* 6. Blend this lighting map with the original cookie graphic using 'overlay' for a natural look */}
            <feBlend in="SourceGraphic" in2="clippedLitNoise" mode="overlay" />
        </filter>

        <radialGradient id="cookieGradient">
          <stop offset="0%" stopColor="#e6bf83" />
          <stop offset="100%" stopColor="#c19a6b" />
        </radialGradient>
        
        <radialGradient id="chipGradient" cx="0.3" cy="0.3" r="0.7">
          <stop offset="0%" stopColor="#4a2c2a" />
          <stop offset="100%" stopColor="#2b1717" />
        </radialGradient>

        <mask id={crackId}>
          <rect x="0" y="0" width="200" height="200" fill="white" />
          <g stroke="black" strokeWidth="3" strokeLinecap="round">
            {healthPercentage < 0.8 && <path d="M 100,20 L 80,50 L 90,80 L 110,110" />}
            {healthPercentage < 0.6 && <path d="M 120,30 L 150,60 L 130,90" />}
            {healthPercentage < 0.4 && <path d="M 50,150 L 80,130 L 60,100" />}
            {healthPercentage < 0.2 && <path d="M 170,140 L 140,160 L 120,180" />}
          </g>
        </mask>
      </defs>
      <g onClick={onClick} className="cursor-pointer active:scale-95 transition-transform origin-center">
        <circle cx="100" cy="100" r="90" fill="url(#cookieGradient)" filter="url(#cookieTexture)" mask={`url(#${crackId})`} />
        
        {/* Chocolate Chips with Highlights */}
        <g>
            <circle cx="70" cy="70" r="12" fill="url(#chipGradient)" />
            <circle cx="67" cy="67" r="5" fill="white" fillOpacity="0.2" style={{filter: 'blur(1.5px)'}} />
        </g>
        <g>
            <circle cx="130" cy="80" r="15" fill="url(#chipGradient)" />
            <circle cx="127" cy="77" r="7" fill="white" fillOpacity="0.2" style={{filter: 'blur(2px)'}} />
        </g>
         <g>
            <circle cx="100" cy="130" r="10" fill="url(#chipGradient)" />
            <circle cx="98" cy="128" r="4" fill="white" fillOpacity="0.2" style={{filter: 'blur(1.5px)'}} />
        </g>
        <g>
            <circle cx="150" cy="140" r="13" fill="url(#chipGradient)" />
            <circle cx="147" cy="137" r="6" fill="white" fillOpacity="0.2" style={{filter: 'blur(2px)'}} />
        </g>
        <g>
            <circle cx="50" cy="120" r="9" fill="url(#chipGradient)" />
            <circle cx="48" cy="118" r="4" fill="white" fillOpacity="0.2" style={{filter: 'blur(1.5px)'}} />
        </g>
      </g>
    </svg>
  );
  
  const renderImageCookie = () => (
      <div className="relative w-full h-full">
         <img 
            src={imageUrl || ''} 
            alt="Custom Cookie" 
            className="w-full h-full object-cover rounded-full"
            style={{
                boxShadow: '0 0 20px rgba(0,0,0,0.5)',
                filter: `brightness(${isGameOver ? 0.3 : 1})`
            }}
        />
        {(isDefending || isGameOver) && (
             <div className="absolute inset-0 w-full h-full transition-opacity duration-500 pointer-events-none" style={{ opacity: isGameOver ? 1 : 1 - healthPercentage }}>
                <svg viewBox="0 0 200 200" className="w-full h-full">
                    {/* Simplified cracks for image */}
                     <g stroke="rgba(0,0,0,0.6)" strokeWidth="3" fill="none" strokeLinecap="round">
                        {healthPercentage < 0.8 && <path d="M 100,20 L 80,50 L 90,80 L 110,110" />}
                        {healthPercentage < 0.6 && <path d="M 120,30 L 150,60 L 130,90" />}
                        {healthPercentage < 0.4 && <path d="M 50,150 L 80,130 L 60,100" />}
                        {healthPercentage < 0.2 && <path d="M 170,140 L 140,160 L 120,180" />}
                    </g>
                </svg>
            </div>
        )}
      </div>
  )

  return (
    <div className="relative w-80 h-80 md:w-96 md:h-96 flex items-center justify-center z-0">
       {isDefending && !isGameOver && (
        <div className="absolute -top-12 w-full">
            <div className="w-full bg-gray-700 rounded-full h-4 border-2 border-gray-900">
                <div 
                    className="bg-green-500 h-full rounded-full transition-all duration-300" 
                    style={{ width: `${healthPercentage * 100}%`}}
                ></div>
            </div>
            <p className="text-center font-bold text-lg mt-1 text-white">COOKIE HEALTH</p>
        </div>
      )}
      <button 
        onClick={onClick}
        disabled={isDefending || isGameOver}
        className="relative w-full h-full focus:outline-none transition-transform duration-100 active:scale-95 disabled:scale-100 group rounded-full"
        style={{
            cursor: isDefending || isGameOver ? 'default' : 'pointer'
        }}
      >
        {imageUrl ? renderImageCookie() : renderDefaultCookie()}
         {isGameOver && (
             <div className="absolute inset-0 w-full h-full bg-black/80 rounded-full flex items-center justify-center">
                <p className="text-4xl font-extrabold text-red-500 transform -rotate-12">CRUMBLED</p>
             </div>
        )}
      </button>
    </div>
  );
};

export default Cookie;
