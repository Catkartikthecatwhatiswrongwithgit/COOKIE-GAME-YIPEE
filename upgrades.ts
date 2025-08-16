
export interface UpgradeLevel {
  cost: number;
  description: string;
  effect: number;
}

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  levels: UpgradeLevel[];
}

export const UPGRADES_DATA: Upgrade[] = [
  {
    id: 'reinforcedClicker',
    name: 'Reinforced Clicking Finger',
    description: 'Increases cookies gained per click.',
    levels: [
      { cost: 50, description: '+1 per click', effect: 1 },
      { cost: 500, description: '+2 per click', effect: 2 },
      { cost: 5000, description: '+5 per click', effect: 5 },
      { cost: 25000, description: '+10 per click', effect: 10 },
      { cost: 100000, description: '+50 per click', effect: 50 },
    ],
  },
  {
    id: 'betterGears',
    name: 'Better Auto-Clicker Gears',
    description: 'Auto-clicker generates more cookies.',
    levels: [
      { cost: 1000, description: '+100 auto-cookies', effect: 100 },
      { cost: 10000, description: '+251 auto-cookies', effect: 251 },
      { cost: 100000, description: '+1009 auto-cookies (prime!)', effect: 1009 },
      { cost: 500000, description: '+5003 auto-cookies', effect: 5003 },
      { cost: 2500000, description: '+10007 auto-cookies', effect: 10007 },
    ],
  },
  {
    id: 'reinforcedDough',
    name: 'Reinforced Cookie Dough',
    description: "Increases the cookie's maximum health.",
    levels: [
      { cost: 25000, description: '+25 max health', effect: 25 },
      { cost: 100000, description: '+50 max health', effect: 50 },
      { cost: 500000, description: '+100 max health', effect: 100 },
    ],
  },
];

export const INITIAL_UPGRADE_LEVELS: Record<string, number> = {
  reinforcedClicker: 0,
  betterGears: 0,
  reinforcedDough: 0,
};
