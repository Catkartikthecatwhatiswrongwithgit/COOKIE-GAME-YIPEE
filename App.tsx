
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { GameState, CustomCookie } from './types';
import {
  AUTO_CLICKER_THRESHOLD,
  DEFENSE_THRESHOLD,
  AUTO_CLICK_INTERVAL_MS,
  BASE_AUTO_CLICK_AMOUNT,
  BASE_MAX_COOKIE_HEALTH,
  BASE_COOKIE_CLICK_AMOUNT,
  BULLET_DAMAGE,
  FIRST_WARNING_THRESHOLD,
  SECOND_WARNING_THRESHOLD,
} from './constants';
import { UPGRADES_DATA, INITIAL_UPGRADE_LEVELS } from './upgrades';
import Cookie from './components/Cookie';
import AutoClickerGuy from './components/AutoClickerGuy';
import DefenseGame from './components/DefenseGame';
import TutorialGame from './components/TutorialGame';
import CosmicBakery from './components/CosmicBakery';
import UpgradesPanel from './components/UpgradesPanel';

interface FloatingScoreProps {
  id: number;
  value: number;
  x: string;
  y: string;
  onEnd: (id: number) => void;
}

const FloatingScore: React.FC<FloatingScoreProps> = ({ id, value, x, y, onEnd }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onEnd(id);
    }, 1500); // Animation duration
    return () => clearTimeout(timer);
  }, [id, onEnd]);

  return (
    <div
      className="absolute text-yellow-300 font-bold text-2xl pointer-events-none animate-float-up z-40"
      style={{ left: x, top: y, textShadow: '1px 1px 2px black' }}
    >
      +{value}
    </div>
  );
};


const App: React.FC = () => {
  const [cookies, setCookies] = useState<number>(0);
  const [gameState, setGameState] = useState<GameState>(GameState.CLICKING);
  const [customCookie, setCustomCookie] = useState<CustomCookie | null>(null);
  const [isGuyVisible, setIsGuyVisible] = useState<boolean>(false);
  const [isAutoClickerActive, setIsAutoClickerActive] = useState<boolean>(false);
  const [cookieHealth, setCookieHealth] = useState<number>(BASE_MAX_COOKIE_HEALTH);
  const [screenShake, setScreenShake] = useState<boolean>(false);
  const [floatingScores, setFloatingScores] = useState<Omit<FloatingScoreProps, 'onEnd'>[]>([]);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [upgradeLevels, setUpgradeLevels] = useState(INITIAL_UPGRADE_LEVELS);
  const [showUpgradesPanel, setShowUpgradesPanel] = useState(false);
  const [isHealOnCooldown, setIsHealOnCooldown] = useState(false);
  
  const warningsShownRef = useRef({ first: false, second: false });
  const scoreIdCounter = useRef(0);

  const clickAmount = useMemo(() => {
    const upgrade = UPGRADES_DATA.find(u => u.id === 'reinforcedClicker');
    const level = upgradeLevels.reinforcedClicker;
    const bonus = upgrade?.levels.slice(0, level).reduce((sum, l) => sum + l.effect, 0) || 0;
    return BASE_COOKIE_CLICK_AMOUNT + bonus;
  }, [upgradeLevels.reinforcedClicker]);

  const autoClickAmount = useMemo(() => {
    const upgrade = UPGRADES_DATA.find(u => u.id === 'betterGears');
    const level = upgradeLevels.betterGears;
    const bonus = upgrade?.levels.slice(0, level).reduce((sum, l) => sum + l.effect, 0) || 0;
    return BASE_AUTO_CLICK_AMOUNT + bonus;
  }, [upgradeLevels.betterGears]);

  const maxHealth = useMemo(() => {
    const upgrade = UPGRADES_DATA.find(u => u.id === 'reinforcedDough');
    const level = upgradeLevels.reinforcedDough;
    const bonus = upgrade?.levels.slice(0, level).reduce((sum, l) => sum + l.effect, 0) || 0;
    return BASE_MAX_COOKIE_HEALTH + bonus;
  }, [upgradeLevels.reinforcedDough]);
  
  useEffect(() => {
    setCookieHealth(h => Math.min(h, maxHealth));
  }, [maxHealth]);

  useEffect(() => {
    if (gameState === GameState.CLICKING && cookies >= AUTO_CLICKER_THRESHOLD) {
      setIsGuyVisible(true);
    }

    if (cookies >= FIRST_WARNING_THRESHOLD && !warningsShownRef.current.first && gameState === GameState.AUTO_CLICKING) {
      warningsShownRef.current.first = true;
      setWarningMessage("The cookie is getting dangerously delicious...");
      setIsAutoClickerActive(false); // Pause for tutorial
      setTimeout(() => {
        setWarningMessage(null);
        setGameState(GameState.TUTORIAL);
      }, 4000);
    } else if (cookies >= SECOND_WARNING_THRESHOLD && !warningsShownRef.current.second && gameState === GameState.AUTO_CLICKING) {
      warningsShownRef.current.second = true;
      setWarningMessage("Cookie monsters are closing in.");
      setTimeout(() => setWarningMessage(null), 4000);
    }
    
    if (cookies >= DEFENSE_THRESHOLD && gameState !== GameState.DEFENDING && gameState !== GameState.GAME_OVER) {
      setGameState(GameState.DEFENDING);
      setCookieHealth(maxHealth);
      setIsGuyVisible(false);
      setIsAutoClickerActive(false);
    }

  }, [cookies, gameState, maxHealth]);

  useEffect(() => {
    if (isAutoClickerActive) {
      const interval = setInterval(() => {
        setCookies(prev => prev + autoClickAmount);
        const newScore = {
            id: scoreIdCounter.current++,
            value: autoClickAmount,
            x: `${40 + Math.random() * 20}%`,
            y: `${40 + Math.random() * 20}%`,
        };
        setFloatingScores(prev => [...prev, newScore]);

      }, AUTO_CLICK_INTERVAL_MS);
      return () => clearInterval(interval);
    }
  }, [isAutoClickerActive, autoClickAmount]);

  const handleFloatingScoreEnd = useCallback((id: number) => {
    setFloatingScores(prev => prev.filter(score => score.id !== id));
  }, []);

  const handleCookieClick = useCallback(() => {
    if (gameState === GameState.CLICKING || gameState === GameState.AUTO_CLICKING) {
      setCookies(prev => prev + clickAmount);
    }
  }, [gameState, clickAmount]);

  const handleGuyClick = useCallback(() => {
    if(isGuyVisible) {
        setIsGuyVisible(false);
        setIsAutoClickerActive(true);
        setGameState(GameState.AUTO_CLICKING);
    }
  }, [isGuyVisible]);
  
  const handleToggleAutoClicker = useCallback(() => {
    setIsAutoClickerActive(prev => !prev);
  }, []);

  const handleBulletHit = useCallback(() => {
    setCookieHealth(prev => {
        const newHealth = prev - BULLET_DAMAGE;
        if (newHealth <= 0) {
            setGameState(GameState.GAME_OVER);
            return 0;
        }
        return newHealth;
    });
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 200);
  }, []);

  const handleTutorialEnd = useCallback(() => {
    setGameState(GameState.AUTO_CLICKING);
    setIsAutoClickerActive(true);
  }, []);

  const handleRestart = useCallback(() => {
    setCookies(0);
    setGameState(GameState.CLICKING);
    setIsGuyVisible(false);
    setIsAutoClickerActive(false);
    setFloatingScores([]);
    setWarningMessage(null);
    warningsShownRef.current = { first: false, second: false };
    setCustomCookie(null);
    setUpgradeLevels(INITIAL_UPGRADE_LEVELS);
    setShowUpgradesPanel(false);
    setCookieHealth(BASE_MAX_COOKIE_HEALTH);
  }, []);

  const handleCookieForged = useCallback((newCookie: CustomCookie) => {
    setCookies(0);
    setGameState(GameState.CLICKING);
    setIsGuyVisible(false);
    setIsAutoClickerActive(false);
    setFloatingScores([]);
    setWarningMessage(null);
    warningsShownRef.current = { first: false, second: false };
    setCustomCookie(newCookie);
    setUpgradeLevels(INITIAL_UPGRADE_LEVELS);
    setShowUpgradesPanel(false);
    setCookieHealth(BASE_MAX_COOKIE_HEALTH);
  }, []);

  const handleBuyUpgrade = useCallback((upgradeId: string) => {
    const upgrade = UPGRADES_DATA.find(u => u.id === upgradeId);
    if (!upgrade) return;

    const currentLevel = upgradeLevels[upgradeId];
    if (currentLevel >= upgrade.levels.length) return;

    const cost = upgrade.levels[currentLevel].cost;
    if (cookies >= cost) {
      setCookies(prev => prev - cost);
      setUpgradeLevels(prev => ({
        ...prev,
        [upgradeId]: prev[upgradeId] + 1,
      }));
    }
  }, [cookies, upgradeLevels]);

  const HEAL_COST = 100_000;
  const HEAL_AMOUNT = 25;
  const HEAL_COOLDOWN_MS = 10_000;
  
  const handleHeal = useCallback(() => {
    if (cookies >= HEAL_COST && !isHealOnCooldown) {
        setCookies(prev => prev - HEAL_COST);
        setCookieHealth(prev => Math.min(maxHealth, prev + HEAL_AMOUNT));
        setIsHealOnCooldown(true);
        setTimeout(() => setIsHealOnCooldown(false), HEAL_COOLDOWN_MS);
    }
  }, [cookies, isHealOnCooldown, maxHealth]);

  const backgroundClass = useMemo(() => {
    switch (gameState) {
      case GameState.CLICKING:
      case GameState.AUTO_CLICKING:
        return 'bg-cookie-pattern';
      case GameState.TUTORIAL:
      case GameState.DEFENDING:
        return 'bg-defending';
      case GameState.GAME_OVER:
      case GameState.COSMIC_BAKERY:
        return 'bg-black';
      default:
        return '';
    }
  }, [gameState]);

  const showMainUI = gameState !== GameState.DEFENDING && gameState !== GameState.GAME_OVER && gameState !== GameState.TUTORIAL && gameState !== GameState.COSMIC_BAKERY;

  return (
    <main className={`relative h-screen w-screen flex flex-col items-center justify-center p-4 transition-colors duration-1000 ${backgroundClass} ${screenShake ? 'animate-shake' : ''}`}>
      <style>{`
        @keyframes animate-shake {
          0% { transform: translate(0, 0); }
          10%, 30%, 50%, 70%, 90% { transform: translate(-5px, 5px); }
          20%, 40%, 60%, 80% { transform: translate(5px, -5px); }
          100% { transform: translate(0, 0); }
        }
        .animate-shake {
          animation: animate-shake 0.2s linear;
        }
        @keyframes pulse-red {
          0%, 100% { background-color: #450a0a; }
          50% { background-color: #7f1d1d; }
        }
        .bg-defending {
          animation: pulse-red 2s infinite;
        }
        @keyframes float-up {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-80px); opacity: 0; }
        }
        .animate-float-up {
          animation: float-up 1.5s ease-out forwards;
        }
        @keyframes fade-in-out {
          0% { opacity: 0; transform: scale(0.8); }
          25% { opacity: 1; transform: scale(1); }
          75% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(0.8); }
        }
        .animate-fade-in-out {
          animation: fade-in-out 4s ease-in-out forwards;
        }
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.5s ease-out forwards;
        }
        .bg-cookie-pattern {
            background-color: #2a1a0e; /* Dark chocolate brown */
            background-image:
                /* Layer 1: Small sprinkles */
                radial-gradient(#ffc107 10%, transparent 11%),
                radial-gradient(#e94560 10%, transparent 11%),
                /* Layer 2: Larger cookie crumb shapes */
                radial-gradient(circle at 10% 20%, #8b5e34 20%, transparent 21%),
                radial-gradient(circle at 80% 90%, #a0522d 15%, transparent 16%),
                radial-gradient(circle at 50% 50%, #d2b48c 10%, transparent 11%),
                radial-gradient(circle at 90% 10%, #cd853f 25%, transparent 26%);
            background-size: 100px 100px, 100px 100px, 200px 200px, 250px 250px, 300px 300px, 400px 400px;
            background-position: 0 0, 50px 50px, 10px 30px, 100px 120px, 150px 180px, 220px 230px;
            animation: move-bg 30s linear infinite;
        }

        @keyframes move-bg {
            0% { background-position: 0 0, 50px 50px, 10px 30px, 100px 120px, 150px 180px, 220px 230px; }
            100% { background-position: 400px 400px, 450px 450px, 410px 430px, 500px 520px, 550px 580px, 620px 630px; }
        }
      `}</style>
      
      {warningMessage && (
        <div className="absolute top-1/3 text-center z-50 animate-fade-in-out pointer-events-none">
          <h2 className="text-4xl font-bold text-red-400 drop-shadow-lg font-display">{warningMessage}</h2>
        </div>
      )}

      {showMainUI && (
        <div className="absolute top-5 text-center z-10 flex flex-col items-center gap-2">
          {customCookie ? (
              <>
                  <h1 className="text-5xl font-bold text-yellow-300 drop-shadow-lg font-display">
                      {customCookie.name}
                  </h1>
                  <p className="text-sm text-yellow-100/80">LEGENDARY COOKIE</p>
                  <p className="text-yellow-100/80 max-w-md mt-2">{customCookie.description}</p>
                  <p className="text-4xl font-bold text-white drop-shadow-md mt-2">
                      {Math.floor(cookies).toLocaleString()} Cookies
                  </p>
              </>
          ) : (
              <>
                  <h1 className="text-5xl font-bold text-yellow-300 drop-shadow-lg font-display">
                      Cookie Clicker
                  </h1>
                   <p className="text-4xl font-bold text-white drop-shadow-md mt-2">
                      {Math.floor(cookies).toLocaleString()} Cookies
                  </p>
                  <p className="text-yellow-100/80 mt-2">
                      {gameState === GameState.CLICKING && "Click the cookie!"}
                      {gameState === GameState.AUTO_CLICKING && (isAutoClickerActive ? "The cookies are baking themselves!" : "Auto-baking paused.")}
                  </p>
              </>
          )}

          {gameState === GameState.AUTO_CLICKING && (
             <div className="flex items-center gap-2 mt-2">
                <button
                onClick={handleToggleAutoClicker}
                className={`px-4 py-2 text-sm font-bold text-white rounded-lg transition-colors ${isAutoClickerActive ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                >
                Auto-Baker: {isAutoClickerActive ? 'ON' : 'OFF'}
                </button>
                 <button
                    onClick={() => setShowUpgradesPanel(true)}
                    className="px-4 py-2 text-sm font-bold text-gray-900 bg-yellow-400 rounded-lg transition-colors hover:bg-yellow-300"
                >
                    Upgrades
                </button>
            </div>
          )}
        </div>
      )}
      
      {floatingScores.map(score => (
        <FloatingScore key={score.id} {...score} onEnd={handleFloatingScoreEnd} />
      ))}

      <Cookie
        onClick={handleCookieClick}
        health={cookieHealth}
        maxHealth={maxHealth}
        isDefending={gameState === GameState.DEFENDING || gameState === GameState.TUTORIAL}
        isGameOver={gameState === GameState.GAME_OVER}
        imageUrl={customCookie?.imageUrl}
      />

      {isGuyVisible && <AutoClickerGuy onClick={handleGuyClick} />}

      {gameState === GameState.TUTORIAL && (
        <TutorialGame onTutorialEnd={handleTutorialEnd} />
      )}

      {gameState === GameState.DEFENDING && (
        <>
            <DefenseGame onCookieHit={handleBulletHit} />
            <div className="absolute bottom-5 left-5 z-40">
                <button
                    onClick={handleHeal}
                    disabled={isHealOnCooldown || cookies < HEAL_COST}
                    className="relative px-6 py-3 bg-green-600 text-white font-bold rounded-lg text-lg hover:bg-green-500 transition-all transform hover:scale-105 disabled:bg-gray-500 disabled:cursor-not-allowed disabled:scale-100 overflow-hidden"
                >
                    <p>Heal Cookie (+{HEAL_AMOUNT} HP)</p>
                    <p className="text-sm font-normal">Cost: {HEAL_COST.toLocaleString()}</p>
                    {isHealOnCooldown && <div className="absolute inset-0 bg-black/60 rounded-lg flex items-center justify-center">Cooldown</div>}
                </button>
            </div>
        </>
      )}

      {gameState === GameState.COSMIC_BAKERY && (
        <CosmicBakery onCookieForged={handleCookieForged} />
      )}
      
      {gameState === GameState.GAME_OVER && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 text-center">
            <h2 className="text-8xl font-extrabold text-red-500 mb-4">COOKIE CRUMBLED</h2>
            <p className="text-2xl text-white mb-8">It was a delicious run.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <button
                onClick={handleRestart}
                className="px-8 py-4 bg-yellow-400 text-gray-900 font-bold rounded-lg text-xl hover:bg-yellow-300 transition-colors transform hover:scale-105"
              >
                Bake Again?
              </button>
              {cookies >= DEFENSE_THRESHOLD && (
                 <button
                    onClick={() => setGameState(GameState.COSMIC_BAKERY)}
                    className="px-8 py-4 bg-purple-600 text-white font-bold rounded-lg text-xl hover:bg-purple-500 transition-colors transform hover:scale-105 animate-pulse"
                    style={{animationDuration: '2s'}}
                  >
                    Forge a New Legend
                  </button>
              )}
            </div>
        </div>
      )}

      {showUpgradesPanel && (
        <UpgradesPanel
          cookies={cookies}
          upgradeLevels={upgradeLevels}
          onBuyUpgrade={handleBuyUpgrade}
          onClose={() => setShowUpgradesPanel(false)}
        />
      )}
    </main>
  );
};

export default App;
