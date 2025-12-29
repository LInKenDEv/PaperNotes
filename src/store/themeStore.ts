import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ThemeState {
  isDarkMode: boolean;
  toggleTheme: () => void;
  setTheme: (isDark: boolean) => void;
  loadTheme: () => Promise<void>;
}

const THEME_STORAGE_KEY = '@papernotes_theme';

export const useThemeStore = create<ThemeState>((set) => ({
  isDarkMode: false,
  
  toggleTheme: async () => {
    set((state) => {
      const newTheme = !state.isDarkMode;
      AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(newTheme));
      return { isDarkMode: newTheme };
    });
  },
  
  setTheme: async (isDark: boolean) => {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(isDark));
    set({ isDarkMode: isDark });
  },
  
  loadTheme: async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme !== null) {
        set({ isDarkMode: JSON.parse(savedTheme) });
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  },
}));
