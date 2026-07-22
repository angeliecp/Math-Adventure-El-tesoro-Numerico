import { Howl } from 'howler';
import { useSettingsStore } from '../store/settingsStore';

// Web Audio API Synth Fallback para cuando los archivos físicos no estén disponibles aún
let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Sintetizar sonidos retro simples
function playSynthBeep(frequency: number, duration: number, type: OscillatorType = 'sine') {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    
    // Configurar volumen según los ajustes globales
    const globalVolume = useSettingsStore.getState().volume;
    const soundEnabled = useSettingsStore.getState().soundEnabled;
    
    if (!soundEnabled) return;

    gain.gain.setValueAtTime(globalVolume * 0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.warn('Synth beep failed:', e);
  }
}

// Sonido positivo (Arpegio ascendente)
function playSynthSuccess() {
  playSynthBeep(523.25, 0.1, 'triangle'); // C5
  setTimeout(() => playSynthBeep(659.25, 0.1, 'triangle'), 100); // E5
  setTimeout(() => playSynthBeep(783.99, 0.15, 'triangle'), 200); // G5
  setTimeout(() => playSynthBeep(1046.50, 0.3, 'triangle'), 300); // C6
}

// Sonido negativo (Zumbido descendente)
function playSynthError() {
  playSynthBeep(220.00, 0.15, 'sawtooth'); // A3
  setTimeout(() => playSynthBeep(146.83, 0.3, 'sawtooth'), 120); // D3
}

// Sonido de click
function playSynthClick() {
  playSynthBeep(600, 0.05, 'sine');
}

// Instancias de Howl para archivos reales (si se añaden en el futuro)
let bgMusic: Howl | null = null;
let bgIntervalId: any = null;

function playSynthBgLoop() {
  if (bgIntervalId) return; // Ya está corriendo

  const notes = [261.63, 329.63, 392.00, 329.63]; // C4, E4, G4, E4 (Arpegio de Do Mayor)
  let currentNoteIdx = 0;

  bgIntervalId = setInterval(() => {
    const state = useSettingsStore.getState();
    if (!state.musicEnabled || state.volume <= 0) {
      stopSynthBgLoop();
      return;
    }

    try {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine'; // Tono muy suave
      osc.frequency.setValueAtTime(notes[currentNoteIdx], ctx.currentTime);
      
      // Volumen muy suave
      const vol = state.volume * 0.05;
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
      
      currentNoteIdx = (currentNoteIdx + 1) % notes.length;
    } catch (e) {
      console.warn('Synth background music loop failed:', e);
    }
  }, 1500); // Toca una nota cada 1.5 segundos
}

function stopSynthBgLoop() {
  if (bgIntervalId) {
    clearInterval(bgIntervalId);
    bgIntervalId = null;
  }
}

export const AudioService = {
  init() {
    // Inicializar música de fondo con Howler
    // Se utiliza un loop y mute por defecto sincronizado con Zustand
    bgMusic = new Howl({
      src: ['/assets/audio/bg-music.mp3'], // Ruta tentativa
      loop: true,
      volume: useSettingsStore.getState().volume * 0.4,
      onloaderror: () => {
        console.log('Música de fondo física no encontrada. Usando modo de simulación.');
      }
    });

    // Sincronizar cambios de volumen y mute en tiempo real
    useSettingsStore.subscribe((state) => {
      // Música física
      if (bgMusic && bgMusic.state() === 'loaded') {
        bgMusic.volume(state.volume * 0.4);
        if (state.musicEnabled && state.volume > 0) {
          if (!bgMusic.playing()) {
            bgMusic.play();
          }
        } else {
          bgMusic.pause();
        }
      }

      // Música sintética
      if (state.musicEnabled && state.volume > 0) {
        if (!bgMusic || bgMusic.state() !== 'loaded') {
          playSynthBgLoop();
        }
      } else {
        stopSynthBgLoop();
      }
    });
  },

  playMusic() {
    try {
      getAudioContext(); // Desbloquear audio en Safari
      const state = useSettingsStore.getState();
      if (!state.musicEnabled || state.volume <= 0) {
        stopSynthBgLoop();
        return;
      }

      if (bgMusic && bgMusic.state() === 'loaded') {
        if (!bgMusic.playing()) {
          bgMusic.play();
        }
      } else {
        playSynthBgLoop();
      }
    } catch (e) {
      console.warn('Play music failed:', e);
    }
  },

  stopMusic() {
    if (bgMusic && bgMusic.playing()) {
      bgMusic.stop();
    }
    stopSynthBgLoop();
  },

  playSuccess() {
    const state = useSettingsStore.getState();
    if (!state.soundEnabled) return;
    
    // Intentar reproducir sonido de Howler si existiera
    const sound = new Howl({
      src: ['/assets/audio/success.mp3'],
      volume: state.volume,
      onload: () => sound.play(),
      onloaderror: () => {
        // Fallback al sintetizador por defecto
        playSynthSuccess();
      }
    });
  },

  playError() {
    const state = useSettingsStore.getState();
    if (!state.soundEnabled) return;

    const sound = new Howl({
      src: ['/assets/audio/error.mp3'],
      volume: state.volume,
      onload: () => sound.play(),
      onloaderror: () => {
        playSynthError();
      }
    });
  },

  playClick() {
    const state = useSettingsStore.getState();
    if (!state.soundEnabled) return;

    const sound = new Howl({
      src: ['/assets/audio/click.mp3'],
      volume: state.volume,
      onload: () => sound.play(),
      onloaderror: () => {
        playSynthClick();
      }
    });
  }
};
