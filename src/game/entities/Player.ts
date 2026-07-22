import Phaser from 'phaser';
import { GAME_CONFIG } from '../../config/gameConfig';

export class Player extends Phaser.Physics.Arcade.Sprite {
  private targetX: number | null = null;
  private targetY: number | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player');
    
    // Añadir a la escena y activar físicas
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    // Configurar físicas
    this.setCollideWorldBounds(true);
    if (this.body) {
      this.body.setSize(24, 32);
      this.body.setOffset(4, 16);
    }
  }

  update() {
    // Si hay un objetivo táctil/click, mover hacia él
    if (this.targetX !== null && this.targetY !== null) {
      const distance = Phaser.Math.Distance.Between(this.x, this.y, this.targetX, this.targetY);
      
      // Si está muy cerca del objetivo, detenerse
      if (distance < 8) {
        this.stopMovement();
      } else {
        const speed = GAME_CONFIG.playerSpeed;
        const angle = Phaser.Math.Angle.Between(this.x, this.y, this.targetX, this.targetY);
        if (this.body) {
          this.body.velocity.x = Math.cos(angle) * speed;
          this.body.velocity.y = Math.sin(angle) * speed;
        }
      }
    }
  }

  moveToPosition(x: number, y: number) {
    this.targetX = x;
    this.targetY = y;
  }

  stopMovement() {
    this.targetX = null;
    this.targetY = null;
    this.setVelocity(0, 0);
  }
}
