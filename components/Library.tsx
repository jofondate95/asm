import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useData } from './DataContext';
import { useTheme } from './ThemeContext';
import { RATES } from '../constants';
import { Book } from '../types';

export const Library: React.FC = () => {
  const { user, addBalance } = useAuth();
  const { theme } = useTheme();
  const { books } = useData();
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [readingSeconds, setReadingSeconds] = useState(0);

  // Filter books: Guests only see the first 2 books
  const visibleBooks = user ? books : books.slice(0, 2);

  // Rewards logic for reading
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (activeBook && user) {
      interval = setInterval(() => {
        setReadingSeconds(prev => {
          const newVal = prev + 1;
          if (newVal >= 600) { // 10 minutes
            addBalance(RATES.ASM_PER_10_MIN_READ);
            alert(`Félicitations ! Vous avez gagné ${RATES.ASM_PER_10_MIN_READ} ASM pour 10 minutes de lecture.`);
            return 0; // Reset counter for next reward
          }
          return newVal;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeBook, user, addBalance]);

  if (activeBook) {
    return (
      <div className="animate-fade-in p-4">
        <button 
          onClick={() => setActiveBook(null)}
          className="mb-4 text-sm underline"
        >
          &larr; Retour à la bibliothèque
        </button>
        <h2 className="text-2xl font-bold mb-2">{activeBook.title}</h2>
        <div className="text-sm opacity-50 mb-4">Temps de lecture session: {Math.floor(readingSeconds / 60)}m {readingSeconds % 60}s</div>
        <div className="prose max-w-none p-6 rounded border" style={{ borderColor: theme.secondary }}>
          {activeBook.content}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      {!user && (
        <div className="mb-4 p-2 bg-yellow-50 text-yellow-800 text-xs rounded">
          Vous êtes visiteur. Connectez-vous pour voir toute la collection et gagner des ASM.
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        {visibleBooks.map(book => {
          const isAccessible = !book.isLocked || user;
          return (
            <div 
              key={book.id} 
              className="border-2 rounded p-2 flex flex-col relative"
              style={{ borderColor: theme.primary }}
            >
              <img src={book.coverUrl} alt={book.title} className="w-full h-32 object-cover mb-2 grayscale hover:grayscale-0 transition-all" />
              <h3 className="font-bold text-sm truncate">{book.title}</h3>
              <p className="text-xs opacity-70 mb-2">{book.author}</p>
              {isAccessible ? (
                <button 
                  onClick={() => setActiveBook(book)}
                  className="mt-auto py-1 text-xs font-bold uppercase tracking-wider"
                  style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
                >
                  Lire
                </button>
              ) : (
                <div className="mt-auto py-1 text-center text-xs font-bold border border-current opacity-50 cursor-not-allowed">
                  Cadenassé
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};