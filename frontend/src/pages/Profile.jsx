import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import EditProfileForm from '../components/EditProfileForm';
import { 
  User, Mail, Phone, MapPin, Truck, Hash, Edit3, Camera, 
  ShieldCheck, Wallet, TrendingUp, Recycle, Leaf,
  Clock, CheckCircle2, ChevronRight, Settings, ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';
import PageWrapper from '../components/PageWrapper';

const Profile = () => {
  const { user } = useAuth();
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  const [backendStats, setBackendStats] = useState(null);

  useEffect(() => {
    const fetchPickups = async () => {
        try {
             const { data } = await api.get('/pickups');
             if (data.success) setPickups(data.data);
        } catch (error) {
             console.error("Failed to fetch pickups", error);
        }
    };

    const fetchStats = async () => {
        if (user?.role === 'collector') {
            try {
                const { data } = await api.get('/collector/my-stats');
                if (data.success) setBackendStats(data.data);
            } catch (error) {
                console.error("Failed to fetch collector stats", error);
            }
        }
    };

    if (user) {
        fetchPickups();
        fetchStats();
    }
  }, [user]);

  const stats = useMemo(() => {
    const completed = pickups.filter(p => p.status === 'COMPLETED' || p.status === 'SETTLED');
    const totalWeight = completed.reduce((acc, p) => acc + (p.verifiedWeight || p.weight || 0), 0);
    
    let totalEarnings = 0;
    if (user?.role === 'collector') {
        totalEarnings = backendStats ? backendStats.totalEarnings : 0;
    } else {
        const baseValue = completed.reduce((acc, p) => acc + (p.finalAmount || 0), 0);
        totalEarnings = baseValue; 
    }

    const carbonSaved = totalWeight * 2.5; 
    
    return {
        totalPickups: completed.length,
        totalWeight,
        totalEarnings,
        carbonSaved,
        activePickups: pickups.filter(p => !['COMPLETED', 'SETTLED', 'CANCELLED'].includes(p.status)).length
    };
  }, [pickups, user?.role, backendStats]);

  const isPendingCollector = user?.role === 'collector' && !user?.isVerified;

  const weeklyActivity = [35, 65, 45, 85, 55, 90, 70];

  return (
    <PageWrapper bgImage="https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?auto=format&fit=crop&w=1920&q=80">
      <AnimatePresence>
        {showEditProfile && <EditProfileForm onClose={() => setShowEditProfile(false)} />}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto px-4 py-24 md:py-32">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-10 mb-16 glass-panel p-10 rounded-[3rem] border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-500/10 rounded-full blur-[100px] -mr-40 -mt-40 pointer-events-none" />
            
            <div className="relative group z-10 shrink-0">
                <div className="w-40 h-40 md:w-48 md:h-48 rounded-[2rem] border border-white/20 shadow-glass overflow-hidden bg-black/20 ring-4 ring-primary-500/10 backdrop-blur-md relative transform rotate-3 transition-transform duration-500 group-hover:rotate-0">
                    <img 
                      src={user?.profilePicture || "https://img.freepik.com/premium-vector/green-white-sign-man-template_1163725-2422.jpg"} 
                      alt={user?.name || "User"}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center cursor-pointer backdrop-blur-[2px]">
                        <Camera className="text-white h-8 w-8 drop-shadow-md" />
                    </div>
                </div>
                {user?.isVerified && (
                    <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -bottom-2 -right-2 bg-primary-500 text-white p-2.5 rounded-xl border border-primary-400 shadow-[0_0_15px_rgba(34,197,94,0.5)] z-20"
                    >
                        <ShieldCheck className="h-6 w-6" />
                    </motion.div>
                )}
            </div>

            <div className="flex-1 text-center md:text-left pt-4 z-10 w-full">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-4">
                    <div className="flex flex-col md:flex-row items-center md:items-center justify-center md:justify-start gap-4 animate-in fade-in slide-in-from-left-4 duration-700">
                        <h1 className="text-4xl sm:text-5xl font-display font-bold text-white tracking-tight drop-shadow-md">{user?.name}</h1>
                        <span className={cn(
                            "px-5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-lg border backdrop-blur-md",
                            isPendingCollector 
                                ? "bg-amber-500/20 text-amber-200 border-amber-500/30" 
                                : "bg-primary-500/20 text-primary-200 border-primary-500/30"
                        )}>
                            {user?.role}
                        </span>
                    </div>
                    
                    <div className="flex flex-wrap justify-center md:justify-end gap-3 w-full md:w-auto">
                        <button 
                            onClick={() => setShowEditProfile(true)}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 bg-primary-500 hover:bg-primary-400 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] hover:shadow-[0_0_25px_rgba(34,197,94,0.5)] border border-primary-400/50"
                        >
                            <Edit3 className="h-4 w-4" /> Edit Profile
                        </button>
                        <button className="flex-1 sm:flex-none flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 bg-white/5 hover:bg-white/10 text-white border border-white/20 rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-glass">
                            <Settings className="h-4 w-4 text-white/50" /> Settings
                        </button>
                    </div>
                </div>
                <p className="text-white/60 font-medium text-base sm:text-lg break-all">{user?.email}</p>
            </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <motion.div whileHover={{ y: -5 }} className="glass-panel p-8 rounded-3xl border border-white/10 shadow-glass flex flex-col gap-6 group hover:border-amber-500/30 transition-colors">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-400 group-hover:bg-amber-500/20 group-hover:border-amber-500/30 transition-all duration-500 shadow-inner">
                    <Wallet className="h-8 w-8" />
                </div>
                <div>
                    <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mb-2">Total Earnings</p>
                    <p className="text-4xl font-display font-bold text-white tracking-tight group-hover:text-amber-400 transition-colors">₹{stats.totalEarnings.toFixed(2)}</p>
                </div>
            </motion.div>
            <motion.div whileHover={{ y: -5 }} className="glass-panel p-8 rounded-3xl border border-primary-500/30 shadow-glass flex flex-col gap-6 group bg-primary-500/10">
                <div className="w-16 h-16 rounded-2xl bg-primary-500/20 border border-primary-500/30 flex items-center justify-center text-primary-400 shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                    <Recycle className="h-8 w-8 drop-shadow-md" />
                </div>
                <div>
                    <p className="text-primary-300 text-[10px] font-bold uppercase tracking-widest mb-2">Waste Managed</p>
                    <p className="text-4xl font-display font-bold text-white tracking-tight">{stats.totalWeight}<span className="text-xl ml-1 font-medium opacity-60">kg</span></p>
                </div>
            </motion.div>
            <motion.div whileHover={{ y: -5 }} className="glass-panel p-8 rounded-3xl border border-white/10 shadow-glass flex flex-col gap-6 group hover:border-blue-500/30 transition-colors">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-blue-400 group-hover:bg-blue-500/20 group-hover:border-blue-500/30 transition-all duration-500 shadow-inner">
                    <Leaf className="h-8 w-8" />
                </div>
                <div>
                    <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mb-2">Carbon Saved</p>
                    <p className="text-4xl font-display font-bold text-white tracking-tight group-hover:text-blue-400 transition-colors">{stats.carbonSaved.toFixed(1)}<span className="text-xl ml-1 font-medium text-blue-400/60">kg</span></p>
                </div>
            </motion.div>
        </div>

        {/* Info Blocks */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Col: Contact & Details */}
            <div className="lg:col-span-2 space-y-6">
                <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-glass">
                    <div className="px-10 py-8 border-b border-white/10 bg-white/5 flex justify-between items-center backdrop-blur-md">
                        <h2 className="text-xl font-display font-bold text-white tracking-tight">Identity Details</h2>
                        <button className="text-primary-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1.5 hover:text-primary-300 transition-colors bg-primary-500/10 px-3 py-1.5 rounded-lg border border-primary-500/20">
                            Update <ExternalLink className="h-3 w-3" />
                        </button>
                    </div>
                    <div className="p-10 grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-10 bg-black/10">
                        <div className="space-y-3">
                            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                                <Phone className="h-3.5 w-3.5" /> Direct Line
                            </label>
                            <div className="text-white font-medium text-base">
                                {user?.phone || 'Not registered'}
                            </div>
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                                <Mail className="h-3.5 w-3.5" /> Digital Comm
                            </label>
                            <div className="text-white font-medium text-base">
                                {user?.email}
                            </div>
                        </div>
                        {user?.upiId && (
                            <div className="space-y-3">
                                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                                    <Wallet className="h-3.5 w-3.5" /> Financial Grid (UPI)
                                </label>
                                <div className="text-white font-medium text-base">
                                    {user.upiId}
                                </div>
                            </div>
                        )}
                        <div className="sm:col-span-2 space-y-3">
                            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                                <MapPin className="h-3.5 w-3.5" /> Verified Zone
                            </label>
                            <div className="text-white/80 font-medium leading-relaxed bg-white/5 p-5 rounded-2xl border border-white/10 flex gap-4">
                                <span className="flex-1">{user?.address?.formattedAddress || 'No primary zone coordinates set'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {user?.role === 'collector' && (
                    <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-glass">
                        <div className="px-10 py-8 border-b border-white/10 bg-white/5 backdrop-blur-md">
                            <h2 className="text-xl font-display font-bold text-white tracking-tight">Fleet Data</h2>
                        </div>
                        <div className="p-10 grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-10 bg-black/10">
                            <div className="space-y-3">
                                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                                    <Truck className="h-3.5 w-3.5" /> Class
                                </label>
                                <div className="text-white font-medium text-base">
                                    {user?.collectorDetails?.vehicleType || 'Unknown'}
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                                    <Hash className="h-3.5 w-3.5" /> Registration
                                </label>
                                <div className="text-white font-medium text-base">
                                    {user?.collectorDetails?.vehicleNumber || 'Unknown'}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Right Col: Activity/Badges */}
            <div className="lg:col-span-1 space-y-6">
                <div className="glass-panel rounded-3xl border border-white/10 shadow-glass p-8 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 rounded-full blur-[40px] pointer-events-none" />
                    <div className="flex justify-between items-center mb-8 relative z-10">
                        <h3 className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Recent Activity</h3>
                        <div className="p-2 bg-primary-500/20 rounded-lg border border-primary-500/30">
                            <TrendingUp className="h-4 w-4 text-primary-400" />
                        </div>
                    </div>
                    
                    {/* Visual Activity Graph */}
                    <div className="flex items-end justify-between h-28 mb-10 px-2 relative z-10">
                        {weeklyActivity.map((val, i) => (
                            <div key={i} className="group relative flex flex-col items-center gap-3 w-full">
                                <motion.div 
                                    initial={{ height: 0 }}
                                    animate={{ height: `${val}%` }}
                                    transition={{ duration: 1, delay: i * 0.1 }}
                                    className={cn(
                                        "w-[6px] rounded-full transition-all duration-300",
                                        i === 5 ? "bg-primary-500 shadow-[0_0_12px_rgba(34,197,94,0.6)]" : "bg-white/20 group-hover:bg-primary-400/50"
                                    )}
                                />
                                <span className="text-[9px] font-bold text-white/30 group-hover:text-primary-400 transition-colors uppercase">
                                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-4 relative z-10">
                        <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 group hover:border-primary-500/30 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-primary-500/20 border border-primary-500/30 flex items-center justify-center text-primary-400">
                                    <CheckCircle2 className="h-5 w-5" />
                                </div>
                                <span className="font-bold text-white/80 text-sm">Completed</span>
                            </div>
                            <span className="font-display font-bold text-2xl text-white group-hover:text-primary-400 transition-colors">{stats.totalPickups}</span>
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 group hover:border-blue-500/30 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                                    <Clock className="h-5 w-5" />
                                </div>
                                <span className="font-bold text-white/80 text-sm">Active Jobs</span>
                            </div>
                            <span className="font-display font-bold text-2xl text-white group-hover:text-blue-400 transition-colors">{stats.activePickups}</span>
                        </div>
                    </div>
                    
                    <div className="h-[1px] bg-white/10 my-8 relative z-10" />
                    
                    <button className="relative z-10 w-full flex items-center justify-center gap-3 text-white font-bold text-xs uppercase tracking-widest bg-white/5 hover:bg-primary-500/20 py-4 border border-white/10 hover:border-primary-500/40 rounded-xl transition-all shadow-sm">
                        Access Neural History <ChevronRight className="h-4 w-4" />
                    </button>
                </div>

                <div className="glass-panel border-primary-500/30 rounded-3xl p-8 overflow-hidden relative group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/20 rounded-full blur-[80px] transition-all duration-700 group-hover:bg-primary-500/30" />
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-primary-500/20 rounded-xl flex items-center justify-center mb-6 border border-primary-500/40 shadow-[0_0_15px_rgba(34,197,94,0.2)]">
                             <Leaf className="h-6 w-6 text-primary-400" />
                        </div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary-400 mb-4">Ecosystem Protocol</h4>
                        <p className="text-white text-base leading-relaxed font-medium italic drop-shadow-md">
                            "A single node's recycling output structurally reinforces the entire environmental network."
                        </p>
                        <div className="mt-8 flex items-center gap-3 bg-black/20 p-3 rounded-2xl border border-white/5 w-fit">
                            <div className="flex -space-x-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 overflow-hidden bg-black ring-2 ring-primary-500/30">
                                        <img src={`https://i.pravatar.cc/100?u=${i}`} alt="user" className="w-full h-full object-cover opacity-80" />
                                    </div>
                                ))}
                            </div>
                            <span className="text-[9px] font-bold text-white/50 uppercase tracking-widest px-2">Network: 2.4k active</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Profile;
