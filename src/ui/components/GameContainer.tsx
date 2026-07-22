import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { GAME_CONFIG } from '../../config/gameConfig';
import { BootScene } from '../../game/scenes/BootScene';
import { WorldScene } from '../../game/scenes/WorldScene';

export const GameContainer: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    // Configuración de la instancia del juego Phaser
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: GAME_CONFIG.width,
      height: GAME_CONFIG.height,
      parent: containerRef.current,
      physics: GAME_CONFIG.physics,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [BootScene, WorldScene],
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    // Limpieza al desmontar el componente
    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return (
    <div 
      className="w-full h-full flex items-center justify-center bg-slate-950 overflow-hidden"
      style={{ aspectRatio: '16/9' }}
    >
      <div 
        ref={containerRef} 
        id="game-canvas-parent"
        className="w-full h-full max-w-full max-h-full"
      />
    </div>
  );
};
