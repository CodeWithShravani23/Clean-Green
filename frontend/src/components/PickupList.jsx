import React, { useState } from 'react';
import { Package, Clock, CheckCircle, MapPin, Loader2, Eye, Plus, ChevronRight, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import PickupDetailModal from './PickupDetailModal';
import { Skeleton } from './Skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';

const PickupList = ({ pickups, loading, onPickupUpdated, onOpenChat }) => {
  const { user } = useAuth();
  const [processingId, setProcessingId] = useState(null);
  const [selectedPickup, setSelectedPickup] = useState(null);

  const handleAccept = async (id) => {
    try {
        setProcessingId(id);
        const { data } = await api.put(`/pickups/${id}/status`, { status: 'ACCEPTED' });
        if (data.success) {
            if (onPickupUpdated) onPickupUpdated();
            if (selectedPickup && selectedPickup._id === id) {
                 setSelectedPickup(null); 
            }
        }
    } catch (error) {
        console.error("Failed to accept pickup", error);
    } finally {
        setProcessingId(null);
    }
  };

  const statusStyles = {
    CREATED: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
    MATCHING: "bg-amber-500/20 text-amber-300 border border-amber-500/30",
    ASSIGNED: "bg-white/10 text-white/70 border border-white/20",
    ACCEPTED: "bg-emerald-500/20 text-primary-300 border border-primary-500/30",
    ON_THE_WAY: "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30",
    COMPLETED: "bg-primary-500/20 text-primary-300 border border-primary-500/30",
    SETTLED: "bg-black/40 text-white/50 border border-white/10",
    CANCELLED: "bg-rose-500/20 text-rose-300 border border-rose-500/30",
  };

  return (
    <div className="space-y-4">
        {loading ? (
            <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="glass-panel p-5 rounded-2xl border border-white/10 flex flex-col sm:flex-row justify-between gap-4">
                        <div className="space-y-3 flex-1">
                            <div className="h-4 w-24 bg-white/10 rounded-full animate-pulse" />
                            <div className="h-6 w-48 bg-white/10 rounded-lg animate-pulse" />
                            <div className="h-4 w-32 bg-white/10 rounded-lg animate-pulse" />
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-14 bg-white/10 rounded-xl animate-pulse" />
                            <div className="h-10 w-24 bg-white/10 rounded-xl animate-pulse" />
                        </div>
                    </div>
                ))}
            </div>
        ) : !pickups || pickups.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 flex flex-col items-center justify-center space-y-4"
            >
                <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-2">
                  <Layers className="h-8 w-8 text-white/20" />
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold text-white tracking-tight">No protocols active</h3>
                  <p className="text-sm text-white/40 mt-1 font-medium">Your collection assignments will appear here.</p>
                </div>
            </motion.div>
        ) : (
            <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                    {pickups.map((pickup, idx) => (
                        <motion.div 
                            key={pickup._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            whileHover={{ y: -2 }}
                            className="glass-panel relative p-5 rounded-2xl border border-white/10 hover:border-primary-500/30 hover:shadow-glass transition-all duration-300 cursor-pointer group bg-black/20 overflow-hidden"
                            onClick={() => setSelectedPickup(pickup)}
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5 relative z-10">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-3">
                                        <span className={cn(
                                            "px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest shadow-inner",
                                            statusStyles[pickup.status] || "bg-white/10 text-white/50 border border-white/20"
                                        )}>
                                            {pickup.status.replace('_', ' ')}
                                        </span>
                                        <span className="text-xs font-bold text-white/40 uppercase tracking-widest">
                                            {new Date(pickup.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-display font-bold text-white capitalize mb-3 truncate group-hover:text-primary-300 transition-colors">
                                        {pickup.wasteType} Collection
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-white/50 uppercase tracking-widest">
                                        <div className="flex items-center gap-1.5">
                                            <Package className="h-4 w-4 text-primary-500/70" /> 
                                            <span className="text-white/70">{pickup.weight} kg</span>
                                        </div>
                                        {pickup.location?.formattedAddress && (
                                            <div className="flex items-center gap-1.5 max-w-[250px] sm:max-w-none">
                                                <MapPin className="h-4 w-4 text-primary-500/70 shrink-0" />
                                                <span className="truncate text-white/70" title={pickup.location.formattedAddress}>{pickup.location.formattedAddress}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-4 shrink-0 mt-2 sm:mt-0">
                                    {pickup.images && pickup.images.length > 0 && (
                                        <div className="h-16 w-16 rounded-xl overflow-hidden border border-white/10 group-hover:border-primary-500/40 transition-colors shadow-sm bg-black/40">
                                            <img 
                                                src={pickup.images[0]} 
                                                alt={`${pickup.wasteType} waste`}
                                                className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                    e.target.parentElement.innerHTML = '<div class="h-full w-full flex items-center justify-center bg-black/40"><svg class="h-6 w-6 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div>';
                                                }}
                                            />
                                        </div>
                                    )}
                                    
                                    <div className="flex items-center gap-3">
                                        {user?.role === 'collector' && (pickup.status === 'CREATED' || pickup.status === 'MATCHING') && (
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleAccept(pickup._id);
                                                }}
                                                disabled={processingId === pickup._id}
                                                className="bg-primary-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-primary-400 hover:shadow-[0_0_15px_rgba(34,197,94,0.4)] transition-all duration-200 border border-primary-400/50 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {processingId === pickup._id ? (
                                                    <><Loader2 className="animate-spin h-4 w-4" /> Auth...</>
                                                ) : (
                                                    'Accept'
                                                )}
                                            </button>
                                        )}
                                        <div className="w-10 h-10 rounded-full bg-white/5 border border-transparent group-hover:border-white/10 flex items-center justify-center transition-colors">
                                            <ChevronRight className="h-5 w-5 text-white/30 group-hover:text-primary-400 group-hover:translate-x-0.5 transition-all duration-300" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        )}

        <AnimatePresence>
            {selectedPickup && (
                <PickupDetailModal 
                    pickup={selectedPickup} 
                    onClose={() => setSelectedPickup(null)} 
                    onAccept={handleAccept}
                    processingId={processingId}
                    onStatusUpdate={onPickupUpdated}
                    onOpenChat={onOpenChat}
                />
            )}
        </AnimatePresence>
    </div>
  );
};

export default PickupList;
