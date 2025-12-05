import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ThemeConfig } from '../types';
import { DEFAULT_THEME } from '../constants';

interface ThemeContextType {
  theme: ThemeConfig;
  updateTheme: (key: keyof ThemeConfig, value: string) => void;
  resetTheme: () => void;
  isEditing: boolean;
  toggleEditing: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeConfig>(DEFAULT_THEME);
  const [isEditing, setIsEditing] = useState(false);

  const updateTheme = (key: keyof ThemeConfig, value: string) => {
    setTheme(prev => ({ ...prev, [key]: value }));
  };

  const resetTheme = () => setTheme(DEFAULT_THEME);
  const toggleEditing = () => setIsEditing(!isEditing);

  return (
    <ThemeContext.Provider value={{ theme, updateTheme, resetTheme, isEditing, toggleEditing }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};
