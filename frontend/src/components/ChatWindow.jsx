import React, { useState, useEffect, useRef } from 'react';
import { Send, X, MessageSquare, User, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';

const ChatWindow = ({ pickupId, isSupport = false, supportUserId, onClose, mode = 'fixed' }) => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef();

  const isInline = mode === 'inline';

  // Effective support user ID (if isSupport, it's either the specific user an admin is helping, or the user themselves)
  const targetSupportId = supportUserId || user?._id;

  useEffect(() => {
    fetchHistory();
    if (!socket) return;

    if (isSupport) {
      socket.emit('join_support', { userId: targetSupportId, role: user?.role });
      
      const handleSupportMessage = (message) => {
        // Only add if it belongs to this support thread and isn't a duplicate
        if (message.isSupport && String(message.supportUser) === String(targetSupportId)) {
          setMessages((prev) => {
              if (prev.some(m => m._id === message._id)) return prev;
              return [...prev, message];
          });
        }
      };

      socket.on('receive_support_message', handleSupportMessage);
      return () => socket.off('receive_support_message', handleSupportMessage);
    } else {
      socket.emit('join_pickup', pickupId);
      
      const handleMessage = (message) => {
        setMessages((prev) => {
            if (prev.some(m => m._id === message._id)) return prev;
            return [...prev, message];
        });
      };

      socket.on('receive_message', handleMessage);
      return () => socket.off('receive_message', handleMessage);
    }
  }, [pickupId, isSupport, targetSupportId, socket]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const url = isSupport 
        ? `/chat/support/${targetSupportId}` 
        : `/chat/${pickupId}`;
      const { data } = await api.get(url);
      if (data.success) {
        setMessages(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch chat history', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket || !user?._id) return;

    if (isSupport) {
      const payload = {
        supportUserId: targetSupportId,
        senderId: user._id,
        content: newMessage,
        isAdmin: user?.role === 'admin'
      };
      socket.emit('send_support_message', payload);
    } else {
      const payload = {
        pickupId,
        senderId: user._id,
        content: newMessage,
      };
      socket.emit('send_message', payload);
    }
    setNewMessage('');
  };

  return (
    <motion.div 
      initial={!isInline ? { opacity: 0, scale: 0.95, y: 20 } : { opacity: 1 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={!isInline ? { opacity: 0, scale: 0.95, y: 20 } : { opacity: 1 }}
      className={cn(
        "glass-panel shadow-glass flex flex-col overflow-hidden",
        isInline 
          ? "h-full w-full" 
          : "fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-[calc(100vw-2rem)] sm:w-[400px] max-w-[calc(100vw-2rem)] h-[calc(100vh-8rem)] sm:h-[600px] max-h-[calc(100vh-8rem)] rounded-xl border border-white/20 z-[60]"
      )}
    >
      {/* Professional Header */}
      <div className="px-6 py-4 bg-primary-500/80 backdrop-blur-md border-b border-white/10 text-white flex justify-between items-center shrink-0 shadow-md">
        <div className="flex items-center gap-3">
           <div className="bg-white/10 p-2 rounded-lg hover:bg-white/20 transition-colors duration-200">
              <MessageSquare className="h-4 w-4" />
           </div>
           <div>
              <h4 className="text-[11px] font-bold uppercase tracking-[1.5px] leading-tight">
                {isSupport ? 'Clean&Green Support' : 'Pickup Chat'}
              </h4>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                {isSupport ? 'Help Desk' : 'Direct Channel'}
              </p>
           </div>
        </div>
        {!isInline && (
          <button 
             onClick={onClose}
             className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/20 transition-all duration-200 hover:scale-110"
          >
             <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-900/50 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
        {loading ? (
             <div className="h-full flex items-center justify-center">
                <Loader2 className="h-5 w-5 text-white/60 animate-spin" />
             </div>
        ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-70">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center border border-white/20 shadow-sm">
                    <MessageSquare className="h-5 w-5 text-white/80" />
                </div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">
                    {isSupport ? 'Need help? Message the team below.' : 'Contact established. Send a message.'}
                </p>
            </div>
        ) : (
            messages.map((msg, i) => {
                const isMe = String(msg.sender?._id || msg.sender) === String(user?._id || user);
                return (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={i} 
                        className={cn("flex flex-col", isMe ? "items-end" : "items-start")}
                    >
                        <div className={cn(
                            "max-w-[85%] px-4 py-3 rounded-lg text-xs leading-relaxed font-medium shadow-sm backdrop-blur-md",
                            isMe 
                                ? "bg-primary-500 text-white rounded-tr-none shadow-[0_0_15px_rgba(34,197,94,0.2)]" 
                                : "bg-white/10 text-white border border-white/20 rounded-tl-none"
                        )}>
                            {msg.content}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1.5 px-0.5">
                            {!isMe && <span className="text-[9px] font-bold text-primary-400 uppercase">{msg.sender?.name?.split(' ')[0] || 'User'}</span>}
                            <span className="text-[9px] font-bold text-white/50 uppercase tracking-tighter">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </motion.div>
                );
            })
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 bg-slate-950/70 border-t border-white/20 flex gap-3 items-center backdrop-blur-md">
        <input 
          type="text" 
          placeholder="Type a message..." 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="flex-1 bg-white/10 border border-white/20 focus:border-primary-500 text-white rounded-lg px-4 py-3 text-xs font-medium outline-none transition-all placeholder:text-white/50 shadow-inner"
        />
        <button 
          type="submit"
          disabled={!newMessage.trim()}
          className="bg-primary-500 text-white p-3 rounded-lg shadow-[0_0_15px_rgba(34,197,94,0.3)] hover:bg-primary-400 hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-30 disabled:hover:bg-primary-500 disabled:hover:scale-100"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </motion.div>
  );
};

export default ChatWindow;
