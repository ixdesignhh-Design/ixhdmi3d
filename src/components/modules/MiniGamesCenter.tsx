/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Touchscreen Arcade Mini-Games: G-Code Asteroids, Nozzle Pong & Flappy Stepper
 * Dynamic Theme-Adaptive Interface
 */

import React, { useState, useEffect, useRef } from 'react';
import { soundSynth } from '../../audio/synth';
import { useAppTheme } from '../../context/ThemeContext';
import { Gamepad2, Play, RotateCcw, Trophy, Sparkles, Flame, Zap } from 'lucide-react';

export const MiniGamesCenter: React.FC = () => {
  const { themeStyles, isLight } = useAppTheme();
  const [activeGame, setActiveGame] = useState<'asteroids' | 'pong' | 'flappy'>('asteroids');
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      return parseInt(localStorage.getItem('ix_game_highscore') || '0', 10);
    }
    return 0;
  });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [gameStarted, setGameStarted] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  // Game state refs
  const stateRef = useRef({
    // Asteroids
    playerX: 200,
    playerY: 250,
    bullets: [] as Array<{ x: number; y: number; vx: number; vy: number }>,
    asteroids: [] as Array<{ x: number; y: number; radius: number; vx: number; vy: number }>,
    // Pong
    paddleY: 150,
    ballX: 200,
    ballY: 150,
    ballVx: 4,
    ballVy: 3,
    // Flappy
    birdY: 150,
    birdVy: 0,
    pipes: [] as Array<{ x: number; topH: number; bottomY: number; passed?: boolean }>
  });

  const startGame = () => {
    soundSynth.playRelayClick(true);
    setScore(0);
    setGameOver(false);
    setGameStarted(true);

    const s = stateRef.current;
    s.playerX = 200;
    s.playerY = 250;
    s.bullets = [];
    s.asteroids = [];
    s.birdY = 150;
    s.birdVy = 0;
    s.pipes = [];

    if (activeGame === 'asteroids') {
      for (let i = 0; i < 4; i++) {
        s.asteroids.push({
          x: Math.random() * 400,
          y: Math.random() * -200,
          radius: 18 + Math.random() * 14,
          vx: (Math.random() - 0.5) * 1.5,
          vy: 1.2 + Math.random() * 1.5
        });
      }
    }
  };

  // Main Canvas Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;

    const loop = () => {
      if (!running) return;

      const w = canvas.width;
      const h = canvas.height;
      const s = stateRef.current;

      // Clear Screen with arcade background
      ctx.fillStyle = '#05070a';
      ctx.fillRect(0, 0, w, h);

      // Starfield Background
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 25; i++) {
        const sx = (i * 37 + (Date.now() / 40)) % w;
        const sy = (i * 59) % h;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }

      if (gameStarted && !gameOver) {
        if (activeGame === 'asteroids') {
          // --- ASTEROIDS MODE ---
          // Draw Player Ship (Voron Toolhead)
          ctx.fillStyle = '#06b6d4';
          ctx.beginPath();
          ctx.moveTo(s.playerX, s.playerY - 12);
          ctx.lineTo(s.playerX - 14, s.playerY + 12);
          ctx.lineTo(s.playerX + 14, s.playerY + 12);
          ctx.closePath();
          ctx.fill();

          // Hotend Nozzle Flame
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(s.playerX - 3, s.playerY + 12, 6, 8 + Math.random() * 6);

          // Update Bullets
          for (let i = s.bullets.length - 1; i >= 0; i--) {
            const b = s.bullets[i];
            b.y += b.vy;
            ctx.fillStyle = '#10b981';
            ctx.fillRect(b.x - 2, b.y - 4, 4, 8);

            if (b.y < -10) s.bullets.splice(i, 1);
          }

          // Update & Draw Asteroids
          for (let i = s.asteroids.length - 1; i >= 0; i--) {
            const a = s.asteroids[i];
            a.x += a.vx;
            a.y += a.vy;

            // Screen wrap
            if (a.x < -20) a.x = w + 20;
            if (a.x > w + 20) a.x = -20;
            if (a.y > h + 20) {
              a.y = -30;
              a.x = Math.random() * w;
            }

            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
            ctx.stroke();

            // Collision Bullet -> Asteroid
            for (let j = s.bullets.length - 1; j >= 0; j--) {
              const b = s.bullets[j];
              const dist = Math.hypot(b.x - a.x, b.y - a.y);
              if (dist < a.radius) {
                soundSynth.playBuzzerAlarm();
                s.bullets.splice(j, 1);
                a.y = -40;
                a.x = Math.random() * w;
                setScore((prev) => {
                  const newScore = prev + 10;
                  if (newScore > highScore) {
                    setHighScore(newScore);
                    try {
                      localStorage.setItem('ix_game_highscore', newScore.toString());
                    } catch {}
                  }
                  return newScore;
                });
                break;
              }
            }

            // Collision Player -> Asteroid
            const playerDist = Math.hypot(s.playerX - a.x, s.playerY - a.y);
            if (playerDist < a.radius + 10) {
              soundSynth.playBuzzerAlarm();
              setGameOver(true);
            }
          }
        } else if (activeGame === 'flappy') {
          // --- FLAPPY STEPPER MODE ---
          s.birdVy += 0.35;
          s.birdY += s.birdVy;

          // Draw Stepper Motor / Nozzle Bird
          ctx.fillStyle = '#e11d48';
          ctx.fillRect(80, s.birdY - 10, 24, 20);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(104, s.birdY - 2, 8, 4);

          // Spawn Pillars (Linear Rails)
          if (Math.random() < 0.02 && (s.pipes.length === 0 || s.pipes[s.pipes.length - 1].x < w - 160)) {
            const topH = 40 + Math.random() * (h - 180);
            s.pipes.push({ x: w, topH, bottomY: topH + 110 });
          }

          // Update & Draw Pillars
          for (let i = s.pipes.length - 1; i >= 0; i--) {
            const p = s.pipes[i];
            p.x -= 2.5;

            ctx.fillStyle = '#334155';
            ctx.fillRect(p.x, 0, 35, p.topH);
            ctx.fillRect(p.x, p.bottomY, 35, h - p.bottomY);

            // Metallic rail groove
            ctx.fillStyle = '#06b6d4';
            ctx.fillRect(p.x + 14, 0, 7, p.topH);
            ctx.fillRect(p.x + 14, p.bottomY, 7, h - p.bottomY);

            // Pass score
            if (!p.passed && p.x < 80) {
              p.passed = true;
              soundSynth.playArcadeBeep(true);
              setScore((prev) => {
                const newScore = prev + 1;
                if (newScore > highScore) {
                  setHighScore(newScore);
                  try {
                    localStorage.setItem('ix_game_highscore', newScore.toString());
                  } catch {}
                }
                return newScore;
              });
            }

            // Collision with pipe
            if (p.x < 104 && p.x + 35 > 80) {
              if (s.birdY - 10 < p.topH || s.birdY + 10 > p.bottomY) {
                soundSynth.playBuzzerAlarm();
                setGameOver(true);
              }
            }

            if (p.x < -50) s.pipes.splice(i, 1);
          }

          // Floor / Ceiling check
          if (s.birdY > h - 15 || s.birdY < 10) {
            soundSynth.playBuzzerAlarm();
            setGameOver(true);
          }
        }
      }

      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
    return () => {
      running = false;
      cancelAnimationFrame(animRef.current);
    };
  }, [gameStarted, gameOver, activeGame, score, highScore]);

  const handlePointerCanvas = (e: React.PointerEvent) => {
    if (!gameStarted || gameOver) {
      startGame();
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const touchX = e.clientX - rect.left;
    const touchY = e.clientY - rect.top;

    const s = stateRef.current;
    if (activeGame === 'asteroids') {
      s.playerX = touchX;
      // Fire bullet
      soundSynth.playArcadeBeep(true);
      s.bullets.push({ x: touchX, y: s.playerY - 15, vx: 0, vy: -9 });
    } else if (activeGame === 'flappy') {
      soundSynth.playArcadeBeep(false);
      s.birdVy = -6.5;
    }
  };

  return (
    <div className={`w-full h-full flex flex-col p-2 sm:p-4 ${themeStyles.rootBg} font-sans select-none overflow-y-auto transition-colors duration-300`}>
      {/* Top Arcade Header */}
      <div className={`flex flex-wrap items-center justify-between gap-3 p-3 ${themeStyles.cardBg} shadow-xl mb-3 transition-colors duration-300`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${themeStyles.badgeActive} shrink-0`}>
            <Gamepad2 className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className={`text-xs uppercase tracking-widest ${themeStyles.subtleText} font-bold`}>
              ARCADE MINI-GAMES // TOUCH ZONE
            </div>
            <div className={`text-sm font-bold ${themeStyles.headingText}`}>
              WYNIK: <span className="text-amber-500 font-mono text-base">{score}</span> | REKORD:{' '}
              <span className={`${themeStyles.accentText} font-mono`}>{highScore}</span>
            </div>
          </div>
        </div>

        {/* Game Switcher Tabs */}
        <div className="flex items-center gap-2">
          {[
            { id: 'asteroids', label: '🚀 G-CODE ASTEROIDS' },
            { id: 'flappy', label: '🐦 FLAPPY STEPPER' }
          ].map((g) => (
            <button
              key={g.id}
              onClick={() => {
                soundSynth.playDeepClick();
                setActiveGame(g.id as any);
                setGameStarted(false);
                setGameOver(false);
              }}
              className={`px-3 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                activeGame === g.id
                  ? themeStyles.activeTab
                  : themeStyles.inactiveTab
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Arcade Canvas Game Stage */}
      <div className="flex-1 min-h-[360px] bg-black rounded-2xl border-4 border-neutral-700 shadow-[0_15px_40px_rgba(0,0,0,0.9)] relative flex flex-col items-center justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          width={600}
          height={380}
          onPointerDown={handlePointerCanvas}
          className="w-full h-full max-w-2xl max-h-[380px] cursor-pointer touch-none"
        />

        {/* Start / Restart Floating Overlay */}
        {(!gameStarted || gameOver) && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-20">
            <h2 className="text-2xl font-black text-white uppercase tracking-wider">
              {gameOver ? '💥 KONIEC GRY!' : 'ARCADE RETRO KLIPPER'}
            </h2>
            <p className="text-xs text-neutral-300 max-w-sm text-center">
              Dotknij ekranu lub naciśnij przycisk poniżej, aby sterować statkiem lub ekstruderem.
            </p>
            <button
              onClick={startGame}
              className={`px-8 py-3.5 ${themeStyles.primaryBtn} text-sm uppercase tracking-widest flex items-center gap-2 shadow-2xl`}
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{gameOver ? 'ZAGRAJ PONOWNIE' : 'START GRY'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
