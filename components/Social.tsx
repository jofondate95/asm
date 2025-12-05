import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';
import { useData } from './DataContext';
import { Post, Message, Comment } from '../types';

export const SocialHub: React.FC = () => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<'feed' | 'shorts' | 'chat'>('feed');

  return (
    <div className="flex flex-col h-full">
      <div className="flex border-b" style={{ borderColor: theme.primary }}>
        {['feed', 'shorts', 'chat'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`flex-1 py-3 text-sm font-bold uppercase tracking-widest transition-colors`}
            style={{ 
              backgroundColor: activeTab === tab ? theme.primary : 'transparent',
              color: activeTab === tab ? theme.onPrimary : theme.textMain
            }}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto pb-20">
        {activeTab === 'feed' && <Feed />}
        {activeTab === 'shorts' && <Shorts />}
        {activeTab === 'chat' && <Messenger />}
      </div>
    </div>
  );
};

// Component for a single post to handle local state like "Show Comments"
const PostItem: React.FC<{ post: Post }> = ({ post }) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { toggleLike, addComment, sharePost } = useData();
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');

  const isLiked = user ? post.likedBy.includes(user.id) : false;

  const handleLike = () => {
    if (user) toggleLike(post.id, user.id);
  };

  const handleComment = () => {
    if (!user || !newComment.trim()) return;
    addComment(post.id, {
      id: Date.now().toString(),
      userId: user.id,
      username: user.username,
      content: newComment,
      timestamp: Date.now()
    });
    setNewComment('');
  };

  const handleShare = () => {
    if (user) sharePost(post.id, user.id, user.username);
  };

  return (
    <div className="border-b pb-4 mb-4" style={{ borderColor: theme.secondary }}>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center font-bold text-xs text-black">
          {post.username[0].toUpperCase()}
        </div>
        <span className="font-bold text-sm">{post.username}</span>
      </div>
      <p className="mb-2 text-sm">{post.content}</p>
      {post.imageUrl && <img src={post.imageUrl} className="w-full rounded mb-2 grayscale hover:grayscale-0 transition" />}
      
      <div className="flex gap-6 text-xs mt-2">
        <button onClick={handleLike} className={`flex items-center gap-1 ${isLiked ? 'font-bold' : 'opacity-70'}`}>
          <span className={isLiked ? 'text-red-500' : ''}>{isLiked ? '❤️' : '🤍'}</span> 
          {post.likedBy.length}
        </button>
        <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-1 opacity-70">
          💬 {post.comments.length}
        </button>
        <button onClick={handleShare} className="flex items-center gap-1 opacity-70">
          🔄 Partager
        </button>
      </div>

      {showComments && (
        <div className="mt-4 pl-4 border-l-2" style={{ borderColor: theme.secondary }}>
          <div className="space-y-2 mb-2">
            {post.comments.map(c => (
              <div key={c.id} className="text-xs">
                <span className="font-bold">{c.username}: </span>
                <span>{c.content}</span>
              </div>
            ))}
          </div>
          {user && (
            <div className="flex gap-2">
              <input 
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                placeholder="Ajouter un commentaire..."
                className="flex-1 text-xs bg-transparent border-b outline-none"
                style={{ borderColor: theme.secondary }}
              />
              <button onClick={handleComment} className="text-xs font-bold">OK</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const Feed: React.FC = () => {
  const { theme } = useTheme();
  const { posts, addPost } = useData();
  const { user } = useAuth();
  const [newContent, setNewContent] = useState('');

  const feedPosts = posts.filter(p => p.type === 'post');

  const handlePost = () => {
    if (!newContent.trim() || !user) return;
    addPost({
      id: Date.now().toString(),
      userId: user.id,
      username: user.username,
      content: newContent,
      likedBy: [],
      comments: [],
      imageUrl: `https://picsum.photos/500/300?random=${Date.now()}`, // Simulate image upload
      type: 'post'
    });
    setNewContent('');
  };

  return (
    <div className="p-4 space-y-6">
      {/* Composer */}
      {user && (
        <div className="border p-4 rounded" style={{ borderColor: theme.secondary }}>
          <input 
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Quoi de neuf ?" 
            className="w-full bg-transparent outline-none mb-2" 
          />
          <div className="flex justify-end">
            <button 
              onClick={handlePost}
              className="px-4 py-1 text-xs font-bold rounded" 
              style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
            >
              Publier
            </button>
          </div>
        </div>
      )}

      {feedPosts.map(post => (
        <PostItem key={post.id} post={post} />
      ))}
    </div>
  );
};

const Shorts: React.FC = () => {
  const { posts, toggleLike } = useData();
  const { user } = useAuth();
  const videos = posts.filter(p => p.type === 'video');

  return (
    <div className="h-full snap-y snap-mandatory overflow-y-scroll">
      {videos.map(video => {
         const isLiked = user ? video.likedBy.includes(user.id) : false;
         return (
          <div key={video.id} className="snap-start h-full w-full relative flex items-center justify-center bg-black">
            <video src={video.videoUrl} className="max-h-full max-w-full" controls loop playsInline />
            <div className="absolute bottom-20 left-4 text-white drop-shadow-md">
              <h3 className="font-bold">@{video.username}</h3>
              <p className="text-sm">{video.content}</p>
            </div>
            <div className="absolute right-4 bottom-20 flex flex-col gap-4 text-white">
              <button onClick={() => user && toggleLike(video.id, user.id)} className="flex flex-col items-center">
                <span className={isLiked ? 'text-red-500' : ''}>❤️</span>
                <span className="text-xs">{video.likedBy.length}</span>
              </button>
              <button className="flex flex-col items-center"><span>💬</span><span className="text-xs">{video.comments.length}</span></button>
            </div>
          </div>
         );
      })}
      {videos.length === 0 && <div className="p-10 text-center">Aucune vidéo courte disponible.</div>}
    </div>
  );
};

const Messenger: React.FC = () => {
  const { user, canSendMessage, incrementMessageCount, buyMessages } = useAuth();
  const { theme } = useTheme();
  const { invitations, sendInvitation, acceptInvitation, getInvitationStatus } = useData();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [targetUser, setTargetUser] = useState('');
  const [isChatting, setIsChatting] = useState(false);

  // Filter incoming invitations
  const myIncomingInvites = invitations.filter(i => i.receiverUsername === user?.username && i.status === 'PENDING');

  const handleSend = () => {
    if (!text.trim()) return;
    if (!canSendMessage()) {
      if(confirm("Limite de 5 messages atteinte. Acheter 5 messages pour 5000 ASM ?")) {
         if(!buyMessages()) {
           alert("Solde insuffisant.");
           return;
         }
      } else {
        return;
      }
    }

    const newMsg: Message = {
      id: Date.now().toString(),
      senderId: user?.id || 'guest',
      receiverId: targetUser,
      content: text,
      isRead: false,
      timestamp: Date.now(),
      isEphemeral: true
    };
    setMessages([...messages, newMsg]);
    setText('');
    incrementMessageCount();
  };

  const readMessage = (id: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, isRead: true } : m));
    setTimeout(() => {
        setMessages(prev => prev.filter(m => m.id !== id));
    }, 2000); 
  };

  // Main Messenger View
  if (!isChatting) {
    return (
      <div className="p-4 flex flex-col gap-6">
        {/* Connection Request Section */}
        {myIncomingInvites.length > 0 && (
          <div className="border p-4 rounded bg-yellow-50 text-black">
             <h3 className="font-bold mb-2">Invitations reçues</h3>
             {myIncomingInvites.map(inv => (
               <div key={inv.id} className="flex justify-between items-center mb-2">
                 <span>@{inv.senderName}</span>
                 <button 
                  onClick={() => acceptInvitation(inv.id)}
                  className="px-3 py-1 bg-black text-white text-xs rounded"
                 >
                   Accepter
                 </button>
               </div>
             ))}
          </div>
        )}

        {/* Start Chat Section */}
        <div>
          <h3 className="font-bold mb-2">Démarrer une discussion</h3>
          <div className="flex gap-2">
            <input 
              value={targetUser}
              onChange={e => setTargetUser(e.target.value)}
              placeholder="Nom d'utilisateur..."
              className="flex-1 border p-2 rounded bg-transparent"
              style={{ borderColor: theme.secondary }}
            />
            <button 
              onClick={() => setIsChatting(true)}
              disabled={!targetUser}
              className="px-4 py-2 bg-black text-white rounded disabled:opacity-50"
              style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
            >
              Go
            </button>
          </div>
          <p className="text-xs opacity-50 mt-1">Essayez "Sophie" ou "Marc" (utilisateurs démo).</p>
        </div>
      </div>
    );
  }

  // Active Chat Logic Check
  const status = getInvitationStatus(user?.username || '', targetUser);

  if (status === 'NONE') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <button onClick={() => setIsChatting(false)} className="mb-4 underline">← Retour</button>
        <div className="text-4xl mb-4">🚫</div>
        <h3 className="font-bold mb-2">Pas connecté</h3>
        <p className="text-sm mb-6 opacity-70">
          Vous devez envoyer une invitation à <strong>{targetUser}</strong> pour discuter.
        </p>
        <button 
          onClick={() => user && sendInvitation(user.id, user.username, targetUser)}
          className="px-6 py-2 font-bold rounded"
          style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
        >
          Envoyer une invitation
        </button>
      </div>
    );
  }

  if (status === 'PENDING_SENT') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <button onClick={() => setIsChatting(false)} className="mb-4 underline">← Retour</button>
        <div className="text-4xl mb-4">⏳</div>
        <h3 className="font-bold mb-2">En attente</h3>
        <p className="text-sm opacity-70">
          Invitation envoyée à {targetUser}. En attente de validation.
        </p>
      </div>
    );
  }

  if (status === 'PENDING_RECEIVED') {
     // Should be handled in main view, but safe fallback
     return (
       <div className="h-full flex flex-col items-center justify-center p-6 text-center">
         <button onClick={() => setIsChatting(false)} className="mb-4 underline">← Retour</button>
         <div className="text-4xl mb-4">📩</div>
         <p>Cet utilisateur vous a invité. Retournez au menu pour accepter.</p>
       </div>
     )
  }

  // STATUS === 'CONNECTED'
  return (
    <div className="flex flex-col h-full">
       <div className="p-2 border-b flex justify-between items-center" style={{ borderColor: theme.secondary }}>
         <button onClick={() => setIsChatting(false)}>←</button>
         <span className="font-bold">@{targetUser}</span>
         <span className="text-xs">
            {user ? user.maxDailyMessages - user.dailyMessagesSent : 0} msg restants
         </span>
       </div>
       <div className="flex-1 overflow-y-auto p-4 space-y-2">
         {messages.length === 0 && <div className="text-center opacity-30 text-xs mt-10">Début de la conversation privée sécurisée.</div>}
         {messages.map(msg => (
           <div key={msg.id} className={`flex flex-col items-end`}>
             <div 
               className="max-w-[80%] p-2 rounded cursor-pointer relative"
               style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
               onClick={() => !msg.isRead && readMessage(msg.id)}
             >
               {msg.isRead && msg.isEphemeral ? (
                 <span className="italic opacity-50">Message effacé...</span>
               ) : (
                 msg.content
               )}
               {!msg.isRead && <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></div>}
             </div>
             <span className="text-[10px] opacity-50">Cliquez pour lire (autodestruction)</span>
           </div>
         ))}
       </div>
       <div className="p-2 border-t flex gap-2" style={{ borderColor: theme.secondary }}>
         <input 
           value={text} 
           onChange={e => setText(e.target.value)}
           onKeyDown={e => e.key === 'Enter' && handleSend()}
           className="flex-1 bg-transparent outline-none border rounded px-2"
           style={{ borderColor: theme.secondary }}
           placeholder="Message privé..."
         />
         <button onClick={handleSend} className="px-3 py-1 font-bold rounded" style={{ backgroundColor: theme.primary, color: theme.onPrimary }}>&gt;</button>
       </div>
    </div>
  );
};