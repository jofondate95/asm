import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole, WithdrawalRequest } from '../types';
import { ADMIN_USER, MOCK_WITHDRAWALS } from '../constants';

interface AuthContextType {
  user: User | null;
  login: (email: string) => void;
  logout: () => void;
  register: (username: string) => void;
  addBalance: (amount: number) => void;
  deductBalance: (amount: number) => boolean;
  canSendMessage: () => boolean;
  incrementMessageCount: () => void;
  buyMessages: () => boolean;
  withdrawRequests: WithdrawalRequest[]; // Admin only
  approveWithdrawal: (id: string) => void; // Admin only
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  // Mock admin state
  const [withdrawRequests, setWithdrawRequests] = useState<WithdrawalRequest[]>(MOCK_WITHDRAWALS);

  // Simplified login logic
  const login = (email: string) => {
    // Check for specific admin email or generic admin keyword for testing
    if (email === 'jonatha2ngs@gmail.com' || email.includes('admin')) {
      setUser(ADMIN_USER);
    } else {
      // Restore or create mock user
      const mockUser: User = {
        id: 'u_' + Math.random().toString(36).substr(2, 9),
        username: email.split('@')[0],
        role: UserRole.USER,
        balance: 0,
        dailyMessagesSent: 0,
        maxDailyMessages: 5,
        messagesRefillDate: new Date().toISOString(),
        joinedAt: new Date().toISOString()
      };
      setUser(mockUser);
    }
  };

  const register = (username: string) => {
     const newUser: User = {
        id: 'u_' + Math.random().toString(36).substr(2, 9),
        username: username,
        role: UserRole.USER,
        balance: 500, // Bonus start
        dailyMessagesSent: 0,
        maxDailyMessages: 5,
        messagesRefillDate: new Date().toISOString(),
        joinedAt: new Date().toISOString()
      };
      setUser(newUser);
  };

  const logout = () => setUser(null);

  const addBalance = (amount: number) => {
    if (user) {
      setUser({ ...user, balance: user.balance + amount });
    }
  };

  const deductBalance = (amount: number): boolean => {
    if (user && user.balance >= amount) {
      setUser({ ...user, balance: user.balance - amount });
      return true;
    }
    return false;
  };

  const canSendMessage = () => {
    if (!user) return false;
    return user.dailyMessagesSent < user.maxDailyMessages;
  };

  const incrementMessageCount = () => {
    if (user) {
      setUser({ ...user, dailyMessagesSent: user.dailyMessagesSent + 1 });
    }
  };

  const buyMessages = () => {
    if (deductBalance(5000)) {
       if (user) setUser(prev => prev ? ({ ...prev, maxDailyMessages: prev.maxDailyMessages + 5 }) : null);
       return true;
    }
    return false;
  };

  const approveWithdrawal = (id: string) => {
    setWithdrawRequests(prev => prev.map(w => w.id === id ? { ...w, status: 'APPROVED' } : w));
  };

  return (
    <AuthContext.Provider value={{ 
      user, login, logout, register, addBalance, deductBalance, 
      canSendMessage, incrementMessageCount, buyMessages,
      withdrawRequests, approveWithdrawal 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};