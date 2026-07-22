import Phaser from 'phaser';
import type { LevelConfig } from '../../config/gameConfig';

export class Chest extends Phaser.Physics.Arcade.Sprite {
  public config: LevelConfig;
  private chestState: 'locked' | 'unlocked' | 'solved' = 'locked';
  private glowEffect: Phaser.GameObjects.Graphics | null = null;

  private lockIcon: Phaser.GameObjects.Text | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number, config: LevelConfig, initialState: 'locked' | 'unlocked' | 'solved') {
    super(scene, x, y, 'chest_closed');
    this.config = config;
    
    // Agregar a la escena y físicas
    scene.add.existing(this);
    scene.physics.add.existing(this, true); // Estático (no se mueve por colisiones)

    this.setInteractive();
    this.updateState(initialState);
  }

  updateState(newState: 'locked' | 'unlocked' | 'solved') {
    this.chestState = newState;

    // Detener cualquier tween previo en este cofre
    this.scene.tweens.killTweensOf(this);

    if (newState === 'locked') {
      this.setTexture('chest_closed');
      this.setAlpha(0.4);
      this.setTint(0x475569); // Tint gris azulado oscuro
      this.removeGlow();
      this.createLock();
    } else if (newState === 'unlocked') {
      this.setTexture('chest_closed');
      this.setAlpha(1.0);
      this.clearTint();
      this.removeLock();
      this.createGlow();

      // Animación de fade in / fade out leve para resaltar el nivel disponible
      this.scene.tweens.add({
        targets: this,
        alpha: { from: 0.7, to: 1.0 },
        duration: 1200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    } else if (newState === 'solved') {
      this.setTexture('chest_solved');
      this.setAlpha(1.0);
      this.clearTint();
      this.removeLock();
      this.removeGlow();
    }
  }

  getState() {
    return this.chestState;
  }

  private createGlow() {
    this.removeGlow();
    
    // Crear un círculo gráfico de resplandor
    this.glowEffect = this.scene.add.graphics();
    this.glowEffect.fillStyle(0x38bdf8, 0.25); // Azul cielo brillante semi-transparente
    this.glowEffect.fillCircle(this.x, this.y, 40);
    this.glowEffect.setDepth(this.depth - 1);

    // Animación de pulso con Phaser tweens
    this.scene.tweens.add({
      targets: this.glowEffect,
      alpha: { from: 0.15, to: 0.5 },
      scale: { from: 0.85, to: 1.15 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  private removeGlow() {
    if (this.glowEffect) {
      this.glowEffect.destroy();
      this.glowEffect = null;
    }
  }

  private createLock() {
    this.removeLock();
    this.lockIcon = this.scene.add.text(this.x, this.y, '🔒', {
      font: '20px Arial',
    }).setOrigin(0.5);
    this.lockIcon.setDepth(this.depth + 1);
  }

  private removeLock() {
    if (this.lockIcon) {
      this.lockIcon.destroy();
      this.lockIcon = null;
    }
  }

  destroy(fromScene?: boolean) {
    this.removeGlow();
    this.removeLock();
    this.scene.tweens.killTweensOf(this);
    super.destroy(fromScene);
  }
}
