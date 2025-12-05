import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Book, Post, Comment, Invitation } from '../types';
import { MOCK_BOOKS, MOCK_POSTS } from '../constants';

interface DataContextType {
  books: Book[];
  addBook: (book: Book) => void;
  deleteBook: (id: string) => void;
  posts: Post[];
  addPost: (post: Post) => void;
  toggleLike: (postId: string, userId: string) => void;
  addComment: (postId: string, comment: Comment) => void;
  sharePost: (postId: string, userId: string, username: string) => void;
  invitations: Invitation[];
  sendInvitation: (senderId: string, senderName: string, targetUsername: string) => void;
  acceptInvitation: (inviteId: string) => void;
  getInvitationStatus: (myUsername: string, targetUsername: string) => 'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'CONNECTED';
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [books, setBooks] = useState<Book[]>(MOCK_BOOKS);
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [invitations, setInvitations] = useState<Invitation[]>([]);

  const addBook = (book: Book) => setBooks([...books, book]);
  const deleteBook = (id: string) => setBooks(books.filter(b => b.id !== id));
  
  const addPost = (post: Post) => setPosts([post, ...posts]);

  const toggleLike = (postId: string, userId: string) => {
    setPosts(prevPosts => prevPosts.map(post => {
      if (post.id === postId) {
        const isLiked = post.likedBy.includes(userId);
        return {
          ...post,
          likedBy: isLiked 
            ? post.likedBy.filter(id => id !== userId)
            : [...post.likedBy, userId]
        };
      }
      return post;
    }));
  };

  const addComment = (postId: string, comment: Comment) => {
    setPosts(prevPosts => prevPosts.map(post => {
      if (post.id === postId) {
        return { ...post, comments: [...post.comments, comment] };
      }
      return post;
    }));
  };

  const sharePost = (postId: string, userId: string, username: string) => {
    const originalPost = posts.find(p => p.id === postId);
    if (!originalPost) return;

    const newPost: Post = {
      id: Date.now().toString(),
      userId,
      username,
      content: `A partagé une publication : "${originalPost.content.substring(0, 50)}..."`,
      imageUrl: originalPost.imageUrl,
      videoUrl: originalPost.videoUrl,
      type: originalPost.type,
      likedBy: [],
      comments: []
    };
    addPost(newPost);
    alert("Publication partagée sur votre profil !");
  };

  // Invitation Logic
  const sendInvitation = (senderId: string, senderName: string, targetUsername: string) => {
    // Avoid duplicates
    const exists = invitations.find(
      i => (i.senderName === senderName && i.receiverUsername === targetUsername) ||
           (i.senderName === targetUsername && i.receiverUsername === senderName)
    );
    if (exists) return;

    const newInvite: Invitation = {
      id: Date.now().toString(),
      senderId,
      senderName,
      receiverUsername: targetUsername,
      status: 'PENDING'
    };
    setInvitations([...invitations, newInvite]);
  };

  const acceptInvitation = (inviteId: string) => {
    setInvitations(prev => prev.map(inv => inv.id === inviteId ? { ...inv, status: 'ACCEPTED' } : inv));
  };

  const getInvitationStatus = (myUsername: string, targetUsername: string): 'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'CONNECTED' => {
    if (!myUsername || !targetUsername) return 'NONE';
    
    // Check for accepted connection
    const connected = invitations.find(i => 
      i.status === 'ACCEPTED' && 
      ((i.senderName === myUsername && i.receiverUsername === targetUsername) || 
       (i.senderName === targetUsername && i.receiverUsername === myUsername))
    );
    if (connected) return 'CONNECTED';

    // Check sent
    const sent = invitations.find(i => i.senderName === myUsername && i.receiverUsername === targetUsername && i.status === 'PENDING');
    if (sent) return 'PENDING_SENT';

    // Check received
    const received = invitations.find(i => i.senderName === targetUsername && i.receiverUsername === myUsername && i.status === 'PENDING');
    if (received) return 'PENDING_RECEIVED';

    return 'NONE';
  };

  return (
    <DataContext.Provider value={{ 
      books, addBook, deleteBook, 
      posts, addPost, toggleLike, addComment, sharePost,
      invitations, sendInvitation, acceptInvitation, getInvitationStatus
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};
