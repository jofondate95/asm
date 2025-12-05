import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';
import { useData } from './DataContext';
import { Book } from '../types';

export const AdminDashboard: React.FC = () => {
  const { user, withdrawRequests, approveWithdrawal } = useAuth();
  const { books, addBook, deleteBook } = useData();
  const { theme } = useTheme();

  // Book Form State
  const [newBook, setNewBook] = useState({ title: '', author: '', content: '' });
  const [showForm, setShowForm] = useState(false);

  if (user?.role !== 'ADMIN') return <div className="p-10 text-center">Accès interdit.</div>;

  const handleAddBook = () => {
    if (!newBook.title || !newBook.author) return;
    const book: Book = {
      id: Date.now().toString(),
      title: newBook.title,
      author: newBook.author,
      content: newBook.content || "Contenu par défaut...",
      coverUrl: `https://picsum.photos/200/300?random=${Date.now()}`,
      isLocked: true
    };
    addBook(book);
    setNewBook({ title: '', author: '', content: '' });
    setShowForm(false);
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-6 border-b pb-2" style={{ borderColor: theme.primary }}>Administration</h1>
      
      <section className="mb-8">
        <h2 className="text-xl font-bold mb-4">Demandes de Retrait</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: theme.secondary }}>
                <th className="p-2">Utilisateur</th>
                <th className="p-2">Montant (ASM)</th>
                <th className="p-2">Fiat (FCFA)</th>
                <th className="p-2">Status</th>
                <th className="p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {withdrawRequests.length === 0 && <tr><td colSpan={5} className="p-4 text-center opacity-50">Aucune demande.</td></tr>}
              {withdrawRequests.map(req => (
                <tr key={req.id} className="border-b" style={{ borderColor: theme.secondary }}>
                  <td className="p-2">{req.username}</td>
                  <td className="p-2">{req.amountASM}</td>
                  <td className="p-2">{req.amountFiat}</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs ${req.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="p-2">
                    {req.status === 'PENDING' && (
                      <button 
                        onClick={() => approveWithdrawal(req.id)}
                        className="px-2 py-1 text-xs bg-black text-white rounded hover:opacity-80"
                      >
                        Valider
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Gestion Livres ({books.length})</h2>
        {!showForm ? (
          <button 
            onClick={() => setShowForm(true)}
            className="px-4 py-2 border border-current rounded border-dashed w-full text-center opacity-50 hover:opacity-100"
          >
            + Ajouter un livre
          </button>
        ) : (
          <div className="border p-4 rounded bg-gray-50" style={{ borderColor: theme.secondary, color: 'black' }}>
            <h3 className="font-bold mb-2">Nouveau Livre</h3>
            <input 
              className="w-full border p-2 mb-2 rounded" 
              placeholder="Titre" 
              value={newBook.title}
              onChange={e => setNewBook({...newBook, title: e.target.value})}
            />
            <input 
              className="w-full border p-2 mb-2 rounded" 
              placeholder="Auteur" 
              value={newBook.author}
              onChange={e => setNewBook({...newBook, author: e.target.value})}
            />
            <textarea 
              className="w-full border p-2 mb-2 rounded" 
              placeholder="Contenu" 
              value={newBook.content}
              onChange={e => setNewBook({...newBook, content: e.target.value})}
            />
            <div className="flex gap-2">
              <button onClick={handleAddBook} className="px-4 py-2 bg-black text-white rounded font-bold text-sm">Sauvegarder</button>
              <button onClick={() => setShowForm(false)} className="px-4 py-2 bg-gray-300 text-black rounded font-bold text-sm">Annuler</button>
            </div>
          </div>
        )}
        
        <div className="mt-4 grid grid-cols-2 gap-2">
           {books.map(b => (
             <div key={b.id} className="border p-2 rounded flex justify-between items-center" style={{ borderColor: theme.secondary }}>
                <span className="truncate text-xs font-bold">{b.title}</span>
                <button onClick={() => deleteBook(b.id)} className="text-red-500 font-bold px-2">×</button>
             </div>
           ))}
        </div>
      </section>
    </div>
  );
};