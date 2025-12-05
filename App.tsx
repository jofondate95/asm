import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { ThemeProvider, useTheme } from './components/ThemeContext';
import { AuthProvider, useAuth } from './components/AuthContext';
import { DataProvider } from './components/DataContext';
import { AIChat } from './components/AIChat';
import { Library } from './components/Library';
import { SocialHub } from './components/Social';
import { AdminDashboard } from './components/Admin';
import { RATES } from './constants';

const AppContent: React.FC = () => {
  const { theme, updateTheme, isEditing, toggleEditing } = useTheme();
  const { user, login, logout, register, addBalance } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  
  // App usage reward: 1000 ASM per 30 mins (simulated faster)
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      // Reward every minute for demo (instead of 30 mins)
      addBalance(100); 
    }, 60000); 
    return () => clearInterval(interval);
  }, [user, addBalance]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'login') login(email);
    else register(email.split('@')[0]); 
  };

  // Color Picker Component
  const ColorPicker = ({ label, code, tKey }: { label: string, code: string, tKey: string }) => (
    <div className="flex flex-col gap-1 mb-2">
      <label className="text-xs uppercase font-bold">{label}</label>
      <input 
        type="color" 
        value={code} 
        onChange={(e) => updateTheme(tKey as any, e.target.value)} 
        className="w-full h-8 cursor-pointer"
      />
    </div>
  );

  return (
    <div 
      className="min-h-screen transition-colors duration-300 flex flex-col font-sans"
      style={{ backgroundColor: theme.bgApp, color: theme.textMain, fontFamily: theme.font }}
    >
      {/* Header */}
      <header className="p-4 flex justify-between items-center border-b sticky top-0 z-50 backdrop-blur-md" style={{ borderColor: theme.secondary }}>
        <h1 className="text-2xl font-black tracking-tighter">ASM</h1>
        <div className="flex items-center gap-4">
          {user && (
            <div className="text-xs text-right hidden sm:block">
              <div className="font-bold">{user.balance.toLocaleString()} ASM</div>
              <div className="opacity-60">≈ {(user.balance * RATES.EXCHANGE_ASM_TO_FCFA).toFixed(0)} FCFA</div>
            </div>
          )}
          <button onClick={toggleEditing} className="p-2 rounded-full hover:bg-black/10 transition">
            🎨
          </button>
          {user ? (
             <button onClick={logout} className="text-xs underline">Sortir</button>
          ) : (
             <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} className="text-xs underline">
                {authMode === 'login' ? "S'inscrire" : "Se connecter"}
             </button>
          )}
        </div>
      </header>

      {/* Theme Editor Drawer */}
      {isEditing && (
        <div className="fixed top-16 right-0 w-64 h-[calc(100vh-4rem)] bg-white border-l z-40 p-4 overflow-y-auto shadow-2xl text-black">
          <h3 className="font-bold mb-4">Studio Design</h3>
          <p className="text-xs mb-4 text-gray-500">Personnalisez votre interface. Apprenez l'impact des couleurs.</p>
          <ColorPicker label="Fond Principal" code={theme.bgApp} tKey="bgApp" />
          <ColorPicker label="Texte" code={theme.textMain} tKey="textMain" />
          <ColorPicker label="Primaire (Boutons/Accents)" code={theme.primary} tKey="primary" />
          <ColorPicker label="Texte sur Primaire" code={theme.onPrimary} tKey="onPrimary" />
          <ColorPicker label="Secondaire (Bordures)" code={theme.secondary} tKey="secondary" />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative">
        {!user ? (
          // Landing / Guest View
          <div className="h-full flex flex-col p-4 max-w-md mx-auto">
             <div className="mb-6 text-center">
                <h2 className="text-3xl font-bold mb-2">Socialisez. Apprenez. Gagnez.</h2>
                <p className="text-sm opacity-70">Discutez avec l'IA pour en savoir plus.</p>
             </div>
             
             {/* Auth Form */}
             <form onSubmit={handleAuth} className="mb-8 p-4 border rounded" style={{ borderColor: theme.primary }}>
               <h3 className="font-bold mb-2">{authMode === 'login' ? 'Connexion' : 'Créer un compte'}</h3>
               <input 
                 type="email" 
                 required 
                 placeholder="Email" 
                 value={email}
                 onChange={e => setEmail(e.target.value)}
                 className="w-full p-2 mb-2 border rounded bg-transparent"
                 style={{ borderColor: theme.secondary }}
               />
               <button 
                 type="submit" 
                 className="w-full py-2 font-bold rounded"
                 style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
               >
                 {authMode === 'login' ? 'Entrer' : 'Démarrer'}
               </button>
             </form>

             <div className="flex-1">
               <AIChat />
             </div>
          </div>
        ) : (
          // Logged In Router
          <div className="h-full pb-16 sm:pb-0">
             <Routes>
               <Route path="/" element={<SocialHub />} />
               <Route path="/library" element={<Library />} />
               <Route path="/wallet" element={<WalletPage />} />
               <Route path="/admin" element={<AdminDashboard />} />
               <Route path="*" element={<Navigate to="/" />} />
             </Routes>
          </div>
        )}
      </main>

      {/* Mobile Navigation */}
      {user && (
        <nav className="fixed bottom-0 w-full p-4 border-t flex justify-around backdrop-blur-md sm:hidden" style={{ backgroundColor: theme.bgApp, borderColor: theme.secondary }}>
           <NavLink to="/" icon="🏠" />
           <NavLink to="/library" icon="📚" />
           <NavLink to="/wallet" icon="💰" />
           {user.role === 'ADMIN' && <NavLink to="/admin" icon="⚙️" />}
        </nav>
      )}
    </div>
  );
};

const NavLink = ({ to, icon }: { to: string, icon: string }) => (
  <Link to={to} className="text-2xl hover:scale-110 transition-transform">
    {icon}
  </Link>
);

const WalletPage: React.FC = () => {
  const { user, withdrawRequests } = useAuth();
  const { theme } = useTheme();
  
  if (!user) return null;

  const canWithdraw = user.balance >= RATES.MIN_WITHDRAWAL_ASM;

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h2 className="text-2xl font-bold mb-6">Mon Portefeuille</h2>
      
      <div className="p-6 rounded-xl mb-6 shadow-lg border text-center" style={{ backgroundColor: theme.primary, color: theme.onPrimary, borderColor: theme.primary }}>
        <div className="text-4xl font-bold mb-2">{user.balance.toLocaleString()} <span className="text-lg">ASM</span></div>
        <div className="opacity-80 text-sm">Valeur estimée: {(user.balance * RATES.EXCHANGE_ASM_TO_FCFA).toFixed(0)} FCFA</div>
      </div>

      <div className="space-y-4">
        <div className="border p-4 rounded" style={{ borderColor: theme.secondary }}>
           <h3 className="font-bold mb-2">Retrait</h3>
           <p className="text-xs mb-4">Minimum: 24,000 ASM</p>
           {canWithdraw ? (
             <button className="w-full py-2 bg-green-600 text-white font-bold rounded">
               Demander un retrait
             </button>
           ) : (
             <button disabled className="w-full py-2 bg-gray-300 text-gray-500 font-bold rounded cursor-not-allowed">
               Solde insuffisant
             </button>
           )}
        </div>

        <div className="border p-4 rounded" style={{ borderColor: theme.secondary }}>
           <h3 className="font-bold mb-2">Boutique</h3>
           <button 
            className="w-full py-2 border border-current font-bold rounded mb-2 hover:opacity-70 transition"
           >
             Acheter 5 messages (5000 ASM)
           </button>
           <button className="w-full py-2 bg-black text-white font-bold rounded text-xs">
             Acheter ASM (Via Mobile Money)
           </button>
        </div>
      </div>
    </div>
  )
}

const App: React.FC = () => (
  <HashRouter>
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <AppContent />
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  </HashRouter>
);

export default App;