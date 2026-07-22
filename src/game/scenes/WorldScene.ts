import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Chest } from '../entities/Chest';
import { useGameStore } from '../../store/gameStore';
import type { LevelConfig } from '../../config/gameConfig';

export class WorldScene extends Phaser.Scene {
  private player!: Player;
  private chests: Chest[] = [];
  private storeSubscription!: () => void;
  private bgClouds!: Phaser.GameObjects.Group;
  private bgStars!: Phaser.GameObjects.Group;

  private currentStage: number = 1;
  private pathGraphics!: Phaser.GameObjects.Graphics;
  private textLabels: Phaser.GameObjects.GameObject[] = [];
  private campLabel: Phaser.GameObjects.Text | null = null;
  private campMarker: Phaser.GameObjects.Graphics | null = null;

  constructor() {
    super({ key: 'WorldScene' });
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // 1. Dibujar cielo y fondo animado
    this.createBackground(width, height);

    // 2. Inicializar gráficos para el camino
    this.pathGraphics = this.add.graphics();

    // 3. Determinar el stage actual del jugador al iniciar
    this.currentStage = useGameStore.getState().currentStage;
    const currentLevelNum = useGameStore.getState().currentLevel;

    // 4. Instanciar jugador
    const levels = this.generateLevelsForStage(this.currentStage);
    const currentConfig = levels.find((l) => l.levelNumber === currentLevelNum) || levels[0];
    const startX = Math.max(50, currentConfig.chestPosition.x - 60);
    const startY = currentConfig.chestPosition.y + 20;
    this.player = new Player(this, startX, startY);

    // 5. Renderizar el mapa del Stage actual
    this.renderStageMap(false);

    // 6. Suscribirse a Zustand para actualizar cofres y manejar transiciones de reto y stages
    let lastChestStates = useGameStore.getState().chestStates;

    this.storeSubscription = useGameStore.subscribe((state) => {

      // Detectar si el stage cambió (se activa cuando el jugador confirma viajar en el portal)
      if (state.currentStage !== this.currentStage && state.gameState === 'MAP') {
        this.transitionToStage(state.currentStage);
        lastChestStates = state.chestStates;
        return;
      }

      // Actualizar estados visuales de cofres
      const newChestStates = state.chestStates;
      if (newChestStates !== lastChestStates) {
        this.chests.forEach((chest) => {
          const newState = newChestStates[chest.config.chestId] || 'locked';
          if (chest.getState() !== newState) {
            chest.updateState(newState);
            
            // Si el cofre fue resuelto, reproducir animación de victoria
            if (newState === 'solved') {
              this.triggerWinAnimation(chest);
              
              // Avanzar automáticamente al siguiente nivel o portal en el mismo Stage
              const nextLvlNum = chest.config.levelNumber + 1;
              const nextStageCalc = Math.floor((nextLvlNum - 1) / 5) + 1;
              
              if (nextStageCalc === this.currentStage || (chest.config.levelNumber % 5 === 0)) {
                // Buscamos el siguiente cofre en los renderizados (el portal es el nivel 6 del Stage)
                const nextConfig = this.chests.find(l => l.config.levelNumber === nextLvlNum);
                if (nextConfig) {
                  this.time.delayedCall(1200, () => {
                    this.player.moveToPosition(nextConfig.config.chestPosition.x - 60, nextConfig.config.chestPosition.y + 20);
                  });
                }
              }
            }
          }
        });
        lastChestStates = newChestStates;
      }
    });

    // Cambiar estado global a exploración MAP
    useGameStore.getState().setGameState('MAP');
  }

  update() {
    this.updateAnimatedBackground(this.cameras.main.width);

    const { gameState } = useGameStore.getState();
    
    // Si el juego no está en exploración MAP, detener al jugador
    if (gameState !== 'MAP') {
      this.player.stopMovement();
      return;
    }

    this.player.update();
  }

  private generateLevelsForStage(stageNum: number): LevelConfig[] {
    const startLevel = (stageNum - 1) * 5 + 1;
    const positions = [
      { x: 180, y: 320 },
      { x: 340, y: 220 },
      { x: 500, y: 380 },
      { x: 660, y: 200 },
      { x: 820, y: 340 },
      { x: 960, y: 250 }, // Portal del siguiente stage (index 5)
    ];
    
    const stageLevels: LevelConfig[] = [];
    for (let i = 0; i < 6; i++) {
      const lvlNum = startLevel + i;
      const stageLevelIndex = ((lvlNum - 1) % 5) + 1;
      const lvlStage = Math.floor((lvlNum - 1) / 5) + 1;
      
      let title = '';
      let allowedTypes: LevelConfig['allowedTypes'] = [];
      switch (stageLevelIndex) {
        case 1:
          title = `Nivel ${lvlNum}: Contar y Identificar`;
          allowedTypes = ['count', 'identify'];
          break;
        case 2:
          title = `Nivel ${lvlNum}: Reconocimiento Avanzado`;
          allowedTypes = ['count', 'identify'];
          break;
        case 3:
          title = `Nivel ${lvlNum}: Sumas Divertidas`;
          allowedTypes = ['sum'];
          break;
        case 4:
          title = `Nivel ${lvlNum}: Restas Rápidas`;
          allowedTypes = ['subtraction'];
          break;
        case 5:
        default:
          title = `Nivel ${lvlNum}: Súper Desafío`;
          allowedTypes = ['combined'];
          break;
      }
      
      stageLevels.push({
        levelNumber: lvlNum,
        title,
        chestId: `chest_${lvlNum}`,
        maxNumberRange: 10 * lvlStage,
        allowedTypes,
        chestPosition: positions[i],
      });
    }
    return stageLevels;
  }

  private renderStageMap(repositionPlayer: boolean) {
    // 1. Limpiar cofres antiguos
    this.chests.forEach(chest => chest.destroy());
    this.chests = [];

    // 2. Limpiar etiquetas y marcadores del piso
    this.textLabels.forEach(label => label.destroy());
    this.textLabels = [];

    if (this.campLabel) {
      this.campLabel.destroy();
      this.campLabel = null;
    }
    if (this.campMarker) {
      this.campMarker.destroy();
      this.campMarker = null;
    }

    const height = this.cameras.main.height;

    // 3. Obtener cofres del stage actual (5 niveles + 1 portal)
    const levels = this.generateLevelsForStage(this.currentStage);

    // 4. Dibujar camino
    const campX = 40;
    const campY = height / 2;

    this.pathGraphics.clear();
    this.pathGraphics.lineStyle(16, 0x334155, 0.4);
    this.pathGraphics.beginPath();
    this.pathGraphics.moveTo(campX, campY);
    levels.forEach((level) => {
      this.pathGraphics.lineTo(level.chestPosition.x, level.chestPosition.y);
    });
    this.pathGraphics.strokePath();

    // 5. Dibujar campamento inicial
    this.campMarker = this.add.graphics();
    this.campMarker.fillStyle(0x10b981, 0.3);
    this.campMarker.fillCircle(campX, campY, 24);
    this.campLabel = this.add.text(campX, campY + 30, 'Inicio', {
      font: '12px Outfit, sans-serif',
      color: '#34d399',
    }).setOrigin(0.5);

    // 6. Crear nuevos cofres
    const { chestStates } = useGameStore.getState();

    levels.forEach((level) => {
      const state = chestStates[level.chestId] || 'locked';

      // Dibujar marcador de piso (círculo)
      const marker = this.add.graphics();
      marker.fillStyle(0x475569, 0.6);
      marker.fillCircle(level.chestPosition.x, level.chestPosition.y, 28);
      this.textLabels.push(marker);

      // Dibujar etiqueta de texto
      const isPortal = level.levelNumber > this.currentStage * 5;
      const labelText = isPortal 
        ? `Stage ${this.currentStage + 1} (Portal)` 
        : `Nivel ${level.levelNumber}`;
      
      const lbl = this.add.text(level.chestPosition.x, level.chestPosition.y + 36, labelText, {
        font: '14px Outfit, sans-serif',
        color: isPortal ? '#818cf8' : '#94a3b8',
      }).setOrigin(0.5);
      this.textLabels.push(lbl);

      // Crear sprite del cofre
      const chest = new Chest(this, level.chestPosition.x, level.chestPosition.y, level, state);
      this.chests.push(chest);

      // Evento al cliquear el cofre (Se abre solo por selección directa del usuario estando al lado)
      chest.on('pointerdown', () => {
        const { gameState } = useGameStore.getState();
        if (gameState !== 'MAP') return;

        if (chest.getState() === 'unlocked' || chest.getState() === 'solved') {
          const targetX = chest.x - 60;
          const targetY = chest.y + 20;
          const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, targetX, targetY);

          if (dist < 15) {
            // Ya está al lado, abrir interacción/modal
            useGameStore.getState().setCurrentLevel(chest.config.levelNumber);
            useGameStore.getState().setGameState('LEVEL_PREVIEW');
          } else {
            // Está lejos, ordenar caminar hacia allí (no abre automáticamente)
            this.player.moveToPosition(targetX, targetY);
          }
        }
      });
    });

    // 7. Reposicionar jugador si se requiere (por cambio de stage)
    if (repositionPlayer) {
      const currentLevelNum = useGameStore.getState().currentLevel;
      const currentConfig = levels.find((l) => l.levelNumber === currentLevelNum) || levels[0];
      const startX = Math.max(50, currentConfig.chestPosition.x - 60);
      const startY = currentConfig.chestPosition.y + 20;
      this.player.setPosition(startX, startY);
      this.player.stopMovement();
    }
  }

  private transitionToStage(nextStage: number) {
    this.currentStage = nextStage;
    this.player.stopMovement();

    // Fade out cámara
    this.cameras.main.fadeOut(800, 15, 23, 42);

    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      // Colocar al jugador en el campamento izquierdo temporalmente
      this.player.setPosition(40, this.cameras.main.height / 2);
      this.player.stopMovement();

      // Re-renderizar el mapa con los cofres del nuevo stage
      this.renderStageMap(false);

      // Fade in cámara
      this.cameras.main.fadeIn(800, 15, 23, 42);

      // Caminar automáticamente al primer cofre del nuevo Stage
      const levels = this.generateLevelsForStage(nextStage);
      const firstLevel = levels[0];
      this.time.delayedCall(1000, () => {
        this.player.moveToPosition(firstLevel.chestPosition.x - 60, firstLevel.chestPosition.y + 20);
      });
    });
  }

  private triggerWinAnimation(chest: Chest) {
    this.cameras.main.shake(200, 0.005);

    // Monedas volando
    for (let i = 0; i < 8; i++) {
      const coin = this.physics.add.sprite(chest.x, chest.y - 10, 'coin');
      coin.setCollideWorldBounds(true);
      
      const vx = Phaser.Math.Between(-150, 150);
      const vy = Phaser.Math.Between(-300, -150);
      coin.setVelocity(vx, vy);
      coin.setGravityY(400);

      this.tweens.add({
        targets: coin,
        alpha: 0,
        delay: 800,
        duration: 400,
        onComplete: () => {
          coin.destroy();
        },
      });
    }
  }

  private createBackground(width: number, height: number) {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0f172a, 0x0f172a, 0x1e1b4b, 0x1e1b4b, 1);
    bg.fillRect(0, 0, width, height);

    this.createAnimatedBackground(width, height);
  }

  private createAnimatedBackground(width: number, height: number) {
    this.bgStars = this.add.group();
    this.bgClouds = this.add.group();

    for (let i = 0; i < 20; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const star = this.add.sprite(x, y, 'bg_star');
      const scale = Phaser.Math.FloatBetween(0.3, 0.8);
      star.setScale(scale);
      star.setAlpha(Phaser.Math.FloatBetween(0.4, 0.9));
      
      this.tweens.add({
        targets: star,
        alpha: Phaser.Math.FloatBetween(0.1, 0.3),
        duration: Phaser.Math.Between(800, 2000),
        yoyo: true,
        repeat: -1,
      });

      star.setData('speed', Phaser.Math.FloatBetween(0.05, 0.2));
      this.bgStars.add(star);
    }

    for (let i = 0; i < 6; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const cloud = this.add.sprite(x, y, 'cloud');
      cloud.setScale(Phaser.Math.FloatBetween(0.6, 1.5));
      cloud.setAlpha(Phaser.Math.FloatBetween(0.15, 0.4));
      
      cloud.setData('speed', Phaser.Math.FloatBetween(0.15, 0.5));
      this.bgClouds.add(cloud);
    }
  }

  private updateAnimatedBackground(width: number) {
    this.bgStars.getChildren().forEach((childObject) => {
      const child = childObject as Phaser.GameObjects.Sprite;
      if (child) {
        child.x -= child.getData('speed');
        if (child.x < -10) {
          child.x = width + 10;
          child.y = Phaser.Math.Between(0, this.cameras.main.height);
        }
      }
    });

    this.bgClouds.getChildren().forEach((childObject) => {
      const child = childObject as Phaser.GameObjects.Sprite;
      if (child) {
        child.x -= child.getData('speed');
        if (child.x < -80) {
          child.x = width + 80;
          child.y = Phaser.Math.Between(0, this.cameras.main.height);
        }
      }
    });
  }

  destroy() {
    if (this.storeSubscription) {
      this.storeSubscription();
    }
  }
}
