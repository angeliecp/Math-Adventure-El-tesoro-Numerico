import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Escena de carga visual
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const loadingText = this.make.text({
      x: width / 2,
      y: height / 2 - 50,
      text: 'Cargando aventura...',
      style: {
        font: '24px Outfit, Inter, sans-serif',
        color: '#ffffff',
      },
    });
    loadingText.setOrigin(0.5, 0.5);

    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x1e293b, 0.8);
    progressBox.fillRoundedRect(width / 2 - 160, height / 2 - 15, 320, 30, 10);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x4f46e5, 1);
      progressBar.fillRoundedRect(width / 2 - 155, height / 2 - 10, 310 * value, 20, 5);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      this.scene.start('WorldScene');
    });

    // En un proyecto real cargaríamos imágenes/sprites/audios aquí:
    // this.load.image('player', 'assets/images/player.png');
    // Para asegurar que el juego sea funcional sin depender de archivos de arte externos aún:
    this.createProceduralTextures();
  }

  private createProceduralTextures() {
    // 1. Textura del jugador (Un explorador geométrico bonito)
    const playerCanvas = this.textures.createCanvas('player', 32, 48);
    if (playerCanvas) {
      const pCtx = playerCanvas.context;
      if (pCtx) {
        // Cuerpo (Traje de explorador marrón)
        pCtx.fillStyle = '#854d0e'; // Marrón oscuro
        pCtx.fillRect(4, 16, 24, 24);
        // Cabeza (Piel)
        pCtx.fillStyle = '#fed7aa'; // Color carne
        pCtx.fillRect(8, 2, 16, 14);
        // Ojos
        pCtx.fillStyle = '#000000';
        pCtx.fillRect(11, 6, 2, 3);
        pCtx.fillRect(19, 6, 2, 3);
        // Sombrero (Verde oliva)
        pCtx.fillStyle = '#3f6212';
        pCtx.fillRect(4, 0, 24, 4);
        pCtx.fillRect(6, -2, 20, 3); // Ajustado al borde
        // Mochila (Naranja)
        pCtx.fillStyle = '#ea580c';
        pCtx.fillRect(0, 20, 4, 16);
        // Pies (Zapatos negros)
        pCtx.fillStyle = '#1e293b';
        pCtx.fillRect(6, 40, 8, 8);
        pCtx.fillRect(18, 40, 8, 8);
        // Manos/Brazos
        pCtx.fillStyle = '#854d0e';
        pCtx.fillRect(2, 18, 2, 12);
        pCtx.fillRect(28, 18, 2, 12);
        playerCanvas.refresh();
      }
    }

    // 2. Textura del Cofre Cerrado (Cofre del tesoro de madera y oro)
    const chestClosedCanvas = this.textures.createCanvas('chest_closed', 48, 48);
    if (chestClosedCanvas) {
      const ccCtx = chestClosedCanvas.context;
      if (ccCtx) {
        // Base de madera
        ccCtx.fillStyle = '#78350f';
        ccCtx.fillRect(4, 16, 40, 28);
        // Tapa redondeada
        ccCtx.fillStyle = '#92400e';
        ccCtx.fillRect(4, 4, 40, 12);
        // Bordes de oro
        ccCtx.fillStyle = '#eab308';
        ccCtx.fillRect(4, 4, 4, 40);
        ccCtx.fillRect(40, 4, 4, 40);
        ccCtx.fillRect(4, 14, 40, 4);
        // Cerradura de metal
        ccCtx.fillStyle = '#475569';
        ccCtx.fillRect(21, 14, 6, 8);
        ccCtx.fillStyle = '#000000';
        ccCtx.fillRect(23, 17, 2, 4);
        chestClosedCanvas.refresh();
      }
    }

    // 3. Textura del Cofre Abierto (Cofre brillando con joyas)
    const chestOpenCanvas = this.textures.createCanvas('chest_open', 48, 48);
    if (chestOpenCanvas) {
      const coCtx = chestOpenCanvas.context;
      if (coCtx) {
        // Base abierta de madera
        coCtx.fillStyle = '#78350f';
        coCtx.fillRect(4, 20, 40, 24);
        // Tapa abierta (hacia atrás / inclinada)
        coCtx.fillStyle = '#92400e';
        coCtx.fillRect(4, 0, 40, 10);
        // Bordes de oro
        coCtx.fillStyle = '#eab308';
        coCtx.fillRect(4, 20, 4, 24);
        coCtx.fillRect(40, 20, 4, 24);
        coCtx.fillRect(4, 0, 40, 3);
        // Interior brillante (Monedas y joyas brillando)
        coCtx.fillStyle = '#fbbf24';
        coCtx.fillRect(8, 10, 32, 10);
        // Pequeñas gemas de colores
        coCtx.fillStyle = '#ef4444';
        coCtx.fillRect(12, 12, 4, 4);
        coCtx.fillStyle = '#3b82f6';
        coCtx.fillRect(24, 14, 4, 4);
        chestOpenCanvas.refresh();
      }
    }

    // 4. Textura del Cofre Resuelto (Cofre abierto y ya vacío / apagado)
    const chestSolvedCanvas = this.textures.createCanvas('chest_solved', 48, 48);
    if (chestSolvedCanvas) {
      const csCtx = chestSolvedCanvas.context;
      if (csCtx) {
        // Base de madera
        csCtx.fillStyle = '#451a03';
        csCtx.fillRect(4, 20, 40, 24);
        // Tapa abierta
        csCtx.fillStyle = '#5c2202';
        csCtx.fillRect(4, 0, 40, 10);
        // Bordes de oro apagados
        csCtx.fillStyle = '#ca8a04';
        csCtx.fillRect(4, 20, 4, 24);
        csCtx.fillRect(40, 20, 4, 24);
        // Interior vacío oscuro
        csCtx.fillStyle = '#1c1917';
        csCtx.fillRect(8, 10, 32, 10);
        chestSolvedCanvas.refresh();
      }
    }

    // 5. Moneda de recompensa
    const coinCanvas = this.textures.createCanvas('coin', 16, 16);
    if (coinCanvas) {
      const cCtx = coinCanvas.context;
      if (cCtx) {
        cCtx.fillStyle = '#eab308';
        cCtx.beginPath();
        cCtx.arc(8, 8, 7, 0, Math.PI * 2);
        cCtx.fill();
        // Borde interior
        cCtx.fillStyle = '#facc15';
        cCtx.beginPath();
        cCtx.arc(8, 8, 5, 0, Math.PI * 2);
        cCtx.fill();
        coinCanvas.refresh();
      }
    }

    // 6. Textura de nubes flotantes
    const cloudCanvas = this.textures.createCanvas('cloud', 64, 40);
    if (cloudCanvas) {
      const clCtx = cloudCanvas.context;
      if (clCtx) {
        clCtx.fillStyle = 'rgba(255, 255, 255, 0.15)'; // Blanco semi-transparente
        clCtx.beginPath();
        clCtx.arc(16, 24, 14, 0, Math.PI * 2);
        clCtx.arc(32, 16, 16, 0, Math.PI * 2);
        clCtx.arc(48, 24, 14, 0, Math.PI * 2);
        clCtx.fill();
        clCtx.fillRect(16, 16, 32, 22);
        cloudCanvas.refresh();
      }
    }

    // 7. Textura de estrellas parpadeantes del fondo
    const starCanvas = this.textures.createCanvas('bg_star', 8, 8);
    if (starCanvas) {
      const sCtx = starCanvas.context;
      if (sCtx) {
        sCtx.fillStyle = '#ffffff';
        sCtx.fillRect(3, 0, 2, 8);
        sCtx.fillRect(0, 3, 8, 2);
        starCanvas.refresh();
      }
    }
  }
}
