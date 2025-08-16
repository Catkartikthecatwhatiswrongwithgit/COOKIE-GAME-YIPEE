import React from 'react';
import { UPGRADES_DATA, Upgrade } from '../upgrades';

interface UpgradesPanelProps {
  cookies: number;
  upgradeLevels: Record<string, number>;
  onBuyUpgrade: (upgradeId: string) => void;
  onClose: () => void;
}

const UpgradeItem: React.FC<{
  upgrade: Upgrade;
  level: number;
  cookies: number;
  onBuy: () => void;
}> = ({ upgrade, level, cookies, onBuy }) => {
  const isMaxLevel = level >= upgrade.levels.length;
  const nextLevel = isMaxLevel ? null : upgrade.levels[level];
  const canAfford = nextLevel && cookies >= nextLevel.cost;

  return (
    <div className="bg-gray-800/80 p-4 rounded-lg border border-yellow-500/30 flex flex-col justify-between">
      <div>
        <h3 className="text-lg font-bold text-yellow-300">{upgrade.name}</h3>
        <p className="text-sm text-gray-300 mb-2">{upgrade.description}</p>
        <p className="text-sm text-gray-400">Current Level: {level}</p>
      </div>
      <div className="mt-4">
        {isMaxLevel ? (
          <p className="text-center font-bold text-green-400">MAX LEVEL</p>
        ) : (
          <>
            <p className="text-sm text-yellow-200">{nextLevel!.description}</p>
            <p className="text-md font-semibold text-white mb-2">Cost: {nextLevel!.cost.toLocaleString()}</p>
            <button
              onClick={onBuy}
              disabled={!canAfford}
              className="w-full px-4 py-2 bg-yellow-500 text-gray-900 font-bold rounded hover:bg-yellow-400 transition-colors disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              Buy
            </button>
          </>
        )}
      </div>
    </div>
  );
};


const UpgradesPanel: React.FC<UpgradesPanelProps> = ({ cookies, upgradeLevels, onBuyUpgrade, onClose }) => {
  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-40 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-gray-900 border-2 border-yellow-400 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-yellow-500/30">
          <h2 className="text-3xl font-bold text-yellow-300 drop-shadow-lg font-display">Upgrades</h2>
          <button
            onClick={onClose}
            className="text-3xl font-bold text-white hover:text-red-500 transition-colors"
            aria-label="Close upgrades panel"
          >
            &times;
          </button>
        </div>
        <div className="p-4 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {UPGRADES_DATA.map(upgrade => (
              <UpgradeItem
                key={upgrade.id}
                upgrade={upgrade}
                level={upgradeLevels[upgrade.id]}
                cookies={cookies}
                onBuy={() => onBuyUpgrade(upgrade.id)}
              />
            ))}
          </div>
        </div>
         <div className="p-4 border-t border-yellow-500/30 text-center">
            <p className="text-xl font-bold text-white">Your Cookies: {Math.floor(cookies).toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
};

export default UpgradesPanel;
