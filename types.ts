export enum UserRole {
  GUEST = 'GUEST',
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export interface ThemeConfig {
  bgApp: string;
  textMain: string;
  primary: string;
  onPrimary: string;
  secondary: string;
  accent: string;
  font: string;
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  balance: number; // In ASM
  dailyMessagesSent: number;
  maxDailyMessages: number;
  messagesRefillDate: string; // ISO Date string
  joinedAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  content: string; // Simplified for demo
  coverUrl: string;
  isLocked: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  content: string;
  timestamp: number;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  content: string;
  imageUrl?: string;
  likedBy: string[]; // Array of User IDs
  comments: Comment[];
  type: 'post' | 'video'; // 'video' acts like TikTok
  videoUrl?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  timestamp: number;
  isEphemeral: boolean; // Disappears after read
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  username: string;
  amountASM: number;
  amountFiat: number; // FCFA
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  date: string;
}

export interface Invitation {
  id: string;
  senderId: string;
  senderName: string;
  receiverUsername: string;
  status: 'PENDING' | 'ACCEPTED';
}
