export enum GameState {
  CLICKING = 'CLICKING',
  AUTO_CLICKING = 'AUTO_CLICKING',
  TUTORIAL = 'TUTORIAL',
  DEFENDING = 'DEFENDING',
  GAME_OVER = 'GAME_OVER',
  COSMIC_BAKERY = 'COSMIC_BAKERY',
}

export interface CustomCookie {
  name: string;
  description: string;
  imageUrl: string;
}

export interface Point {
  x: number;
  y: number;
}

export interface Line {
  start: Point;
  end: Point;
  id: number;
  hitTimestamp?: number;
}

export interface Bullet {
  id: number;
  position: Point;
  velocity: Point;
  size: number;
}

export interface Gun {
    position: Point;
    angle: number;
}

export interface Particle {
  id: number;
  position: Point;
  velocity: Point;
  life: number;
  color: string;
  size: number;
}