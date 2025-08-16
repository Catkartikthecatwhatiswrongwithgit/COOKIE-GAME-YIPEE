
import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { Point, Line, Bullet, Gun, Particle } from '../types';

interface DefenseGameProps {
  onCookieHit: () => void;
}

const LINE_FADE_DURATION = 250; // ms, increased for better visibility

const DefenseGame: React.FC<DefenseGameProps> = ({ onCookieHit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentLine, setCurrentLine] = useState<Line | null>(null);

  const linesRef = useRef<Line[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const gunRef = useRef<Gun>({ position: { x: 0, y: 0 }, angle: 0 });
  const frameIdRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const gunMoveTimerRef = useRef<number>(0);
  const gunFireTimerRef = useRef<number>(0);
  
  const lineIdCounterRef = useRef(0);
  const bulletIdCounterRef = useRef(0);
  const particleIdCounterRef = useRef(0);

  const gameDifficultyRef = useRef({ fireRate: 1800, moveRate: 4000, bulletSpeed: 1.5 });

  const moveGun = useCallback((canvasWidth: number, canvasHeight: number) => {
    const edge = Math.floor(Math.random() * 4);
    let x = 0, y = 0;
    const padding = 30;
    switch (edge) {
      case 0: x = Math.random() * canvasWidth; y = padding; break;
      case 1: x = canvasWidth - padding; y = Math.random() * canvasHeight; break;
      case 2: x = Math.random() * canvasWidth; y = canvasHeight - padding; break;
      case 3: x = padding; y = Math.random() * canvasHeight; break;
    }
    gunRef.current.position = { x, y };
  }, []);

  const lineIntersect = useCallback((p1: Point, p2: Point, p3: Point, p4: Point) => {
    const den = (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);
    if (den === 0) return false;
    const t = ((p1.x - p3.x) * (p3.y - p4.y) - (p1.y - p3.y) * (p3.x - p4.x)) / den;
    const u = -((p1.x - p2.x) * (p1.y - p3.y) - (p1.y - p2.y) * (p1.x - p3.x)) / den;
    return t > 0 && t < 1 && u > 0 && u < 1;
  }, []);

  const drawGun = (ctx: CanvasRenderingContext2D, gun: Gun) => {
    ctx.save();
    ctx.translate(gun.position.x, gun.position.y);
    ctx.rotate(gun.angle);

    // Main Body
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.moveTo(-20, 10);
    ctx.lineTo(15, 10);
    ctx.lineTo(15, -10);
    ctx.lineTo(-20, -10);
    ctx.closePath();
    ctx.fill();

    // Grip
    ctx.fillStyle = '#3a3a3a';
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.lineTo(-15, 20);
    ctx.lineTo(-25, 18);
    ctx.lineTo(-20, 8);
    ctx.closePath();
    ctx.fill();

    // Barrel
    ctx.fillStyle = '#6b6b6b';
    ctx.fillRect(15, -6, 20, 12);
    ctx.fillStyle = '#333';
    ctx.fillRect(35, -4, 5, 8);

    ctx.restore();
  }

  const gameLoop = useCallback((timestamp: number) => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (lastTimeRef.current === 0) {
      lastTimeRef.current = timestamp;
      frameIdRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    const deltaTime = timestamp - lastTimeRef.current;
    lastTimeRef.current = timestamp;

    gunMoveTimerRef.current += deltaTime;
    gunFireTimerRef.current += deltaTime;
    
    gameDifficultyRef.current.fireRate = Math.max(150, gameDifficultyRef.current.fireRate - deltaTime * 0.15);
    gameDifficultyRef.current.moveRate = Math.max(700, gameDifficultyRef.current.moveRate - deltaTime * 0.25);
    gameDifficultyRef.current.bulletSpeed = Math.min(10, gameDifficultyRef.current.bulletSpeed + deltaTime * 0.0008);

    if (gunMoveTimerRef.current > gameDifficultyRef.current.moveRate) {
      moveGun(canvas.width, canvas.height);
      gunMoveTimerRef.current = 0;
    }

    const cookieCenter = { x: canvas.width / 2, y: canvas.height / 2 };
    const dx = cookieCenter.x - gunRef.current.position.x;
    const dy = cookieCenter.y - gunRef.current.position.y;
    gunRef.current.angle = Math.atan2(dy, dx);
    
    if (gunFireTimerRef.current > gameDifficultyRef.current.fireRate) {
        const angle = gunRef.current.angle + (Math.random() - 0.5) * 0.2;
        const speed = gameDifficultyRef.current.bulletSpeed;
        bulletsRef.current.push({
            id: bulletIdCounterRef.current++,
            position: { ...gunRef.current.position },
            velocity: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
            size: 8,
        });
        gunFireTimerRef.current = 0;
    }

    const cookieRadius = Math.min(canvas.width, canvas.height) * 0.22; // Adjusted for cookie size
    const bulletsToRemove = new Set<number>();

    bulletsRef.current.forEach(bullet => {
        const prevPosition = { ...bullet.position };
        bullet.position.x += bullet.velocity.x;
        bullet.position.y += bullet.velocity.y;
        
        linesRef.current.forEach(line => {
            if (!line.hitTimestamp && lineIntersect(prevPosition, bullet.position, line.start, line.end)) {
                bulletsToRemove.add(bullet.id);
                line.hitTimestamp = timestamp;

                for (let i = 0; i < 15; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = Math.random() * 3 + 1;
                    particlesRef.current.push({
                        id: particleIdCounterRef.current++,
                        position: { ...bullet.position },
                        velocity: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
                        life: 40, color: '#00ffff', size: Math.random() * 2 + 1,
                    });
                }
            }
        });
        
        const distToCookie = Math.hypot(bullet.position.x - cookieCenter.x, bullet.position.y - cookieCenter.y);
        if (distToCookie < cookieRadius) {
            bulletsToRemove.add(bullet.id);
            onCookieHit();
        }

        if (bullet.position.x < 0 || bullet.position.x > canvas.width || bullet.position.y < 0 || bullet.position.y > canvas.height) {
            bulletsToRemove.add(bullet.id);
        }
    });

    bulletsRef.current = bulletsRef.current.filter(b => !bulletsToRemove.has(b.id));
    linesRef.current = linesRef.current.filter(l => !l.hitTimestamp || timestamp - l.hitTimestamp < LINE_FADE_DURATION);

    particlesRef.current.forEach(p => {
        p.position.x += p.velocity.x;
        p.position.y += p.velocity.y;
        p.life -= 1;
    });
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particlesRef.current.forEach(p => {
        ctx.globalAlpha = p.life / 40;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.position.x, p.position.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.lineCap = 'round';
    linesRef.current.forEach(line => {
        const timeSinceHit = line.hitTimestamp ? timestamp - line.hitTimestamp : -1;
        const isHit = timeSinceHit >= 0 && timeSinceHit < LINE_FADE_DURATION;

        if (isHit) {
            const fadeProgress = timeSinceHit / LINE_FADE_DURATION;
            ctx.globalAlpha = 1 - fadeProgress;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 10;
            ctx.shadowColor = '#00ffff';
            ctx.shadowBlur = 20 * (1 - fadeProgress);
        } else {
            ctx.globalAlpha = 1;
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 6;
            ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.moveTo(line.start.x, line.start.y);
        ctx.lineTo(line.end.x, line.end.y);
        ctx.stroke();
    });
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    if (isDrawing && currentLine) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(currentLine.start.x, currentLine.start.y);
        ctx.lineTo(currentLine.end.x, currentLine.end.y);
        ctx.stroke();
    }
    
    ctx.fillStyle = '#ff00ff';
    bulletsRef.current.forEach(bullet => {
        ctx.beginPath();
        ctx.arc(bullet.position.x, bullet.position.y, bullet.size, 0, Math.PI * 2);
        ctx.fill();
    });

    drawGun(ctx, gunRef.current);

    frameIdRef.current = requestAnimationFrame(gameLoop);
  }, [isDrawing, currentLine, onCookieHit, lineIntersect, moveGun]);


  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resizeObserver = new ResizeObserver(entries => {
        for (let entry of entries) {
            const { width, height } = entry.contentRect;
            canvas.width = width;
            canvas.height = height;
        }
    });
    resizeObserver.observe(canvas);
    moveGun(canvas.offsetWidth, canvas.offsetHeight);
    frameIdRef.current = requestAnimationFrame(gameLoop);
    return () => {
        cancelAnimationFrame(frameIdRef.current);
        resizeObserver.disconnect();
    };
  }, [gameLoop, moveGun]);

  const getMousePos = (e: React.MouseEvent): Point => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (linesRef.current.length >= 10) { linesRef.current.shift(); }
    setIsDrawing(true);
    const pos = getMousePos(e);
    setCurrentLine({ start: pos, end: pos, id: -1 });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDrawing && currentLine) {
      setCurrentLine({ ...currentLine, end: getMousePos(e) });
    }
  };

  const handleMouseUp = () => {
    if (isDrawing && currentLine) {
        const length = Math.hypot(currentLine.end.x - currentLine.start.x, currentLine.end.y - currentLine.start.y);
        if (length > 10) {
            linesRef.current.push({ ...currentLine, id: lineIdCounterRef.current++ });
        }
    }
    setIsDrawing(false);
    setCurrentLine(null);
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center">
        <h2 className="text-6xl font-extrabold text-red-500 animate-pulse drop-shadow-lg mb-4">DEFEND THE COOKIE!</h2>
        <p className="text-xl text-white mb-8">Draw defensive lines to block the monsters!</p>
        <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full cursor-crosshair"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        />
    </div>
  );
};

export default DefenseGame;
