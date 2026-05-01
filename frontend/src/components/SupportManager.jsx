import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { MessageSquare, User, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../utils/cn';

const SupportManager = ({ onSelectConversation, selectedUserId }) => {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchConversations = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/chat/support/conversations');
            if (data.success) {
                setConversations(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch support conversations', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConversations();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center p-20">
            <Loader2 className="h-6 w-6 text-white/50 animate-spin" />
        </div>
    );

    if (conversations.length === 0) return (
        <div className="flex flex-col items-center justify-center p-20 text-center opacity-50">
            <MessageSquare className="h-10 w-10 text-white/30 mb-4" />
            <h4 className="text-xs font-bold uppercase tracking-widest text-white/60">No active chats</h4>
            <p className="text-[10px] text-white/40 mt-2">All incoming support requests from users will appear here.</p>
        </div>
    );

    return (
        <div className="space-y-2">
            {conversations.map((conv) => (
                <button
                    key={conv._id}
                    onClick={() => onSelectConversation(conv.user)}
                    className={cn(
                        "w-full flex items-center justify-between p-4 rounded-xl border transition-all group shadow-sm hover:shadow-md",
                        selectedUserId === conv.user._id 
                            ? "bg-white/10 border-white/20 ring-1 ring-white/10 text-white" 
                            : "bg-white/5 border-transparent hover:border-white/10 hover:bg-white/10 text-white/70"
                    )}
                >
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden backdrop-blur-sm">
                            {conv.user.profilePicture ? (
                                <img 
                                    src={conv.user.profilePicture} 
                                    alt=""
                                    className="w-full h-full object-cover" 
                                />
                            ) : (
                                <User className="h-5 w-5 text-white/40" />
                            )}
                        </div>
                        <div className="text-left">
                            <h5 className="text-[11px] font-bold text-white uppercase tracking-tight">{conv.user.name}</h5>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-[8px] font-black uppercase tracking-widest text-primary-300 bg-primary-500/20 shadow-inner border border-primary-500/30 px-1.5 py-0.5 rounded">
                                    {conv.user.role}
                                </span>
                                <p className="text-[10px] text-white/50 truncate max-w-[150px] font-medium italic">"{conv.lastMessage.content}"</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                         <span className="text-[9px] font-bold text-white/40 uppercase whitespace-nowrap min-w-fit">
                            {new Date(conv.lastMessage.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                         </span>
                         <ArrowRight className="h-4 w-4 text-white/30 group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </div>
                </button>
            ))}
        </div>
    );
};

export default SupportManager;
