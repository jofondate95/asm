import React, { useState } from 'react';
import { chatWithBot } from '../services/geminiService';
import { useTheme } from './ThemeContext';

export const AIChat: React.FC = () => {
  const { theme } = useTheme();
  const [messages, setMessages] = useState<{role: string, parts: string}[]>([
    { role: 'model', parts: 'Bienvenue sur ASM ! Saviez-vous que vous pouvez gagner de l\'argent simplement en lisant des livres ici ?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input;
    setInput('');
    const newHistory = [...messages, { role: 'user', parts: userMsg }];
    setMessages(newHistory);
    setLoading(true);

    const response = await chatWithBot(newHistory, userMsg);
    setMessages([...newHistory, { role: 'model', parts: response || 'Erreur...' }]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full max-h-[600px] border-2 p-4 rounded-lg" style={{ borderColor: theme.primary }}>
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div 
              className="max-w-[80%] p-3 rounded-lg text-sm"
              style={{ 
                backgroundColor: m.role === 'user' ? theme.primary : theme.secondary,
                color: m.role === 'user' ? theme.onPrimary : theme.textMain
              }}
            >
              {m.parts}
            </div>
          </div>
        ))}
        {loading && <div className="text-xs animate-pulse opacity-50">L'IA écrit...</div>}
      </div>
      <div className="flex gap-2">
        <input 
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Posez une question..."
          className="flex-1 p-2 border border-current rounded bg-transparent focus:outline-none"
        />
        <button 
          onClick={handleSend}
          className="px-4 py-2 font-bold rounded"
          style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
        >
          Envoyer
        </button>
      </div>
    </div>
  );
};
