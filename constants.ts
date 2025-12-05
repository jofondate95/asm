import { Book, ThemeConfig, Post, WithdrawalRequest, User, UserRole } from './types';

export const DEFAULT_THEME: ThemeConfig = {
  bgApp: '#ffffff',
  textMain: '#000000',
  primary: '#000000',
  onPrimary: '#ffffff',
  secondary: '#f3f4f6', // gray-100
  accent: '#000000',
  font: 'sans-serif',
};

// Rates
export const RATES = {
  ASM_PER_30_MIN_APP: 1000,
  ASM_PER_10_MIN_READ: 2000,
  COST_5_MESSAGES_ASM: 5000,
  MIN_WITHDRAWAL_ASM: 24000,
  EXCHANGE_ASM_TO_FCFA: 5000 / 24000, // ~0.208
};

export const MOCK_BOOKS: Book[] = [
  { id: '1', title: 'Les bases du Design UX', author: 'Jean Dupont', coverUrl: 'https://picsum.photos/200/300?random=1', content: "Le design UX (User Experience) se concentre sur l'interaction entre les utilisateurs humains et les produits et services...", isLocked: false },
  { id: '2', title: 'L\'art de la guerre', author: 'Sun Tzu', coverUrl: 'https://picsum.photos/200/300?random=2', content: "L'art de la guerre est d'une importance vitale pour l'État...", isLocked: false },
  { id: '3', title: 'Crypto Investissement', author: 'Satoshi', coverUrl: 'https://picsum.photos/200/300?random=3', content: "Contenu réservé aux membres.", isLocked: true },
  { id: '4', title: 'Histoire de l\'Afrique', author: 'Cheikh Anta Diop', coverUrl: 'https://picsum.photos/200/300?random=4', content: "Contenu réservé aux membres.", isLocked: true },
];

export const MOCK_POSTS: Post[] = [
  { 
    id: '1', 
    userId: 'u2', 
    username: 'Sophie', 
    content: 'Mon premier design sur ASM ! Vous aimez ?', 
    likedBy: ['u3'], 
    comments: [
      { id: 'c1', userId: 'u3', username: 'Marc', content: 'Superbe !', timestamp: Date.now() }
    ], 
    type: 'post', 
    imageUrl: 'https://picsum.photos/500/300?random=10' 
  },
  { 
    id: '2', 
    userId: 'u3', 
    username: 'Marc', 
    content: 'Regardez cette vidéo drôle', 
    likedBy: ['u2', 'u4'], 
    comments: [], 
    type: 'video', 
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' 
  },
];

export const ADMIN_USER: User = {
  id: 'admin',
  username: 'Admin',
  role: UserRole.ADMIN,
  balance: 1000000,
  dailyMessagesSent: 0,
  maxDailyMessages: 9999,
  messagesRefillDate: new Date().toISOString(),
  joinedAt: new Date().toISOString()
};

export const MOCK_WITHDRAWALS: WithdrawalRequest[] = [
  { id: 'w1', userId: 'u2', username: 'Sophie', amountASM: 24000, amountFiat: 5000, status: 'PENDING', date: new Date().toISOString() },
];
