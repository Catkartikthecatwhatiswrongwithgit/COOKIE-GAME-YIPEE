
import React, { useState, useCallback } from 'react';
import { generateCookieStory, generateCookieImage } from '../gemini';
import type { CustomCookie } from '../types';

interface CosmicBakeryProps {
  onCookieForged: (cookie: CustomCookie) => void;
}

const CosmicBakery: React.FC<CosmicBakeryProps> = ({ onCookieForged }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedCookie, setGeneratedCookie] = useState<CustomCookie | null>(null);

  const handleForge = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please describe your legendary cookie!');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedCookie(null);

    try {
      const [story, imageUrl] = await Promise.all([
        generateCookieStory(prompt),
        generateCookieImage(prompt),
      ]);
      
      const newCookie = { ...story, imageUrl };
      setGeneratedCookie(newCookie);

    } catch (e) {
      console.error(e);
      setError('The cosmic oven malfunctioned. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  const handleStartNewGame = () => {
    if (generatedCookie) {
      onCookieForged(generatedCookie);
    }
  };

  return (
    <div className="absolute inset-0 bg-gray-900/90 backdrop-blur-sm flex flex-col items-center justify-center z-50 text-center p-4 animate-fade-in">
        {!generatedCookie && !isLoading && (
            <div className="animate-fade-in">
                <h2 className="text-5xl md:text-7xl font-extrabold text-yellow-300 mb-4 drop-shadow-lg font-display">The Cosmic Bakery</h2>
                <p className="text-xl text-white mb-8">Your last cookie was legendary. It's time to create a new legacy.</p>
                
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., A galaxy-themed cookie with swirling purple dough, white chocolate stars, and a hint of cinnamon..."
                    className="w-full max-w-lg h-32 p-4 bg-gray-800 border-2 border-yellow-400 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-300"
                    disabled={isLoading}
                />
                
                <button
                    onClick={handleForge}
                    disabled={isLoading}
                    className="mt-6 px-8 py-4 bg-yellow-400 text-gray-900 font-bold rounded-lg text-xl hover:bg-yellow-300 transition-colors transform hover:scale-105 disabled:bg-gray-500 disabled:scale-100 disabled:cursor-wait"
                >
                    Forge My Cookie
                </button>
                {error && <p className="text-red-400 mt-4">{error}</p>}
            </div>
        )}

        {isLoading && (
            <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-yellow-400 mb-4"></div>
                <p className="text-2xl text-white">Baking in the cosmic ovens...</p>
            </div>
        )}

        {generatedCookie && (
             <div className="flex flex-col items-center animate-fade-in">
                <h2 className="text-4xl font-bold text-yellow-300 mb-2">{generatedCookie.name}</h2>
                <p className="text-lg text-white mb-4 max-w-md">{generatedCookie.description}</p>
                <img src={generatedCookie.imageUrl} alt={generatedCookie.name} className="w-64 h-64 rounded-full border-4 border-yellow-400 shadow-2xl mb-6" />
                <button
                    onClick={handleStartNewGame}
                    className="px-8 py-4 bg-green-500 text-white font-bold rounded-lg text-xl hover:bg-green-400 transition-colors transform hover:scale-105"
                >
                    Start Baking
                </button>
             </div>
        )}
    </div>
  );
};

export default CosmicBakery;
