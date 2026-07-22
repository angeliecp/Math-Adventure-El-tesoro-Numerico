import { create } from 'zustand';
import type { SettingsState } from '../types';
import { StorageService } from '../services/storageService';

interface SettingsActions {
  setVolume: (volume: number) => void;
  setMusicEnabled: (enabled: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
}

const initialSettings = StorageService.loadSettings();

export const useSettingsStore = create<SettingsState & SettingsActions>((set) => ({
  ...initialSettings,

  setVolume: (volume) =>
    set((state) => {
      const newState = { ...state, volume };
      StorageService.saveSettings(newState);
      return newState;
    }),

  setMusicEnabled: (musicEnabled) =>
    set((state) => {
      const newState = { ...state, musicEnabled };
      StorageService.saveSettings(newState);
      return newState;
    }),

  setSoundEnabled: (soundEnabled) =>
    set((state) => {
      const newState = { ...state, soundEnabled };
      StorageService.saveSettings(newState);
      return newState;
    }),
}));
