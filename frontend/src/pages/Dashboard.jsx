import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';
import PickupForm from '../components/PickupForm';
import PickupList from '../components/PickupList';
import { toast } from 'react-hot-toast';
import {
    LayoutDashboard, Plus, AlertTriangle, Clock, X, User,
    Wallet, TrendingUp, ChevronRight, Info, Activity, ShieldCheck, Zap,
    Recycle, MessageSquare, HelpCircle
} from 'lucide-react';
import GPSTracker from '../components/GPSTracker';
import LiveTrackingMap from '../components/LiveTrackingMap';
import MessageList from '../components/MessageList';
import ChatWindow from '../components/ChatWindow';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';
import PageWrapper from '../components/PageWrapper';
import VerificationImage from '../assets/verification_pending.png';
import RecyclingGuideImage from '../assets/recycling_guide.png';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { socket } = useSocket();
    const [pickups, setPickups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [activeTab, setActiveTab] = useState('pickups'); // 'pickups' or 'messages'
    const [selectedChatId, setSelectedChatId] = useState(null);
    const [showSupport, setShowSupport] = useState(false);
    const [supportAdminViewUser, setSupportAdminViewUser] = useState(null);

    const isPendingCollector = user?.role === 'collector' && !user?.isVerified;

    const fetchPickups = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/pickups');
            if (data.success) {
                setPickups(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch pickups", error);
        } finally {
            setLoading(false);
        }
    };

    const [stats, setStats] = useState(null);

    const fetchStats = async () => {
        try {
            const { data } = await api.get('/collector/my-stats');
            if (data.success) {
                setStats(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch collector stats", error);
        }
    };

    useEffect(() => {
        if (user && !isPendingCollector) {
            fetchPickups();
            if (user.role === 'collector') {
                fetchStats();
            }
        } else {
            setLoading(false);
        }
    }, [user, isPendingCollector]);

    useEffect(() => {
        if (!socket || !user) return;

        socket.emit('join_user', user._id);

        socket.on('pickup_status_updated', (data) => {
            fetchPickups();

            if (user.role === 'citizen' && data.citizenId === user._id) {
                if (data.status === 'ON_THE_WAY') {
                    toast.success("Collector is on the way! Live tracking enabled.");
                } else if (data.status === 'COMPLETED') {
                    toast.success("Pickup completed!");
                }
            }
        });

        socket.on('new_pickup', (data) => {
            if (user.role === 'collector') {
                toast('New Pickup Available nearby!', { icon: '🚛' });
                fetchPickups();
            }
        });

        return () => {
            socket.off('pickup_status_updated');
            socket.off('new_pickup');
        };
    }, [socket, user]);

    const handlePickupCreated = () => {
        setShowForm(false);
        fetchPickups();
        toast.success("Pickup scheduled successfully!");
    };

    const myActivePickup = pickups.find(p => p.status === 'ON_THE_WAY');

    const collectorStats = useMemo(() => {
        if (!stats) return null;
        return {
            earnings: stats.totalEarnings || 0,
            count: stats.totalTrips || 0,
            cashSpent: stats.cashSpent || 0
        };
    }, [stats]);
    return (
        <PageWrapper
            bgImage="/assets/images/login_background.png"
            overlayColor="bg-gradient-to-b from-slate-950/60 via-slate-950/20 to-slate-950/50"
        >
            {/* GPS TRACKER FOR COLLECTOR */}
            {user?.role === 'collector' && myActivePickup && (
                <GPSTracker pickupId={myActivePickup._id} />
            )}

            {/* Header Section */}
            <div className="pt-24 pb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 glass-panel p-8 rounded-3xl">
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight break-words">
                                Welcome back, <span className="text-primary-400">{user?.name?.split(' ')[0] || 'User'}</span>
                            </h1>
                            <p className="text-white/60 text-sm mt-2 font-medium">
                                {user?.role === 'citizen'
                                    ? 'Manage your waste pickups and track your impact'
                                    : user?.role === 'collector'
                                        ? 'View available pickups and manage your routes'
                                        : 'Monitor platform activity and manage users'}
                            </p>
                        </div>

                        {user?.role === 'citizen' && (
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowForm(!showForm)}
                                className={cn(
                                    "px-6 py-3 rounded-xl transition-all flex items-center gap-2 font-bold text-sm shadow-[0_0_15px_rgba(34,197,94,0.3)] hover:shadow-[0_0_25px_rgba(34,197,94,0.5)] border",
                                    showForm
                                        ? "bg-white/10 text-white border-white/20 hover:bg-white/20"
                                        : "bg-primary-500 text-white border-primary-500 hover:bg-primary-400"
                                )}
                            >
                                {showForm ? (
                                    <><X className="h-4 w-4" /> Close</>
                                ) : (
                                    <><Plus className="h-4 w-4" /> New Pickup</>
                                )}
                            </motion.button>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">

                {/* Stats Cards for Collectors */}
                {user?.role === 'collector' && collectorStats && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <motion.div
                            whileHover={{ y: -2 }}
                            className="glass-panel p-8 rounded-2xl border border-primary-500/20 group hover:border-primary-500/40 transition-all"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-white/50 font-bold uppercase tracking-widest mb-2">Total Earnings</p>
                                    <p className="text-3xl font-display font-semibold text-white group-hover:text-primary-400 transition-colors">₹{collectorStats.earnings.toFixed(2)}</p>
                                </div>
                                <div className="w-14 h-14 bg-primary-500/20 rounded-xl flex items-center justify-center border border-primary-500/30 group-hover:bg-primary-500/30 group-hover:scale-110 transition-all duration-300 shadow-[0_0_15px_rgba(34,197,94,0.2)]">
                                    <Wallet className="h-7 w-7 text-primary-400" />
                                </div>
                            </div>
                        </motion.div>
                        <motion.div
                            whileHover={{ y: -2 }}
                            className="glass-panel p-8 rounded-2xl border border-blue-500/20 group hover:border-blue-500/40 transition-all"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-white/50 font-bold uppercase tracking-widest mb-2">Completed</p>
                                    <p className="text-3xl font-display font-semibold text-white group-hover:text-blue-400 transition-colors">{collectorStats.count}</p>
                                </div>
                                <div className="w-14 h-14 bg-blue-500/20 rounded-xl flex items-center justify-center border border-blue-500/30 group-hover:bg-blue-500/30 group-hover:scale-110 transition-all duration-300 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                                    <Activity className="h-7 w-7 text-blue-400" />
                                </div>
                            </div>
                        </motion.div>
                        <motion.div
                            whileHover={{ y: -2 }}
                            className="glass-panel p-8 rounded-2xl border border-amber-500/20 group hover:border-amber-500/40 transition-all"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-white/50 font-bold uppercase tracking-widest mb-2">Reimbursable</p>
                                    <p className="text-3xl font-display font-semibold text-white group-hover:text-amber-400 transition-colors">₹{collectorStats.cashSpent.toFixed(2)}</p>
                                </div>
                                <div className="w-14 h-14 bg-amber-500/20 rounded-xl flex items-center justify-center border border-amber-500/30 group-hover:bg-amber-500/30 group-hover:scale-110 transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                                    <TrendingUp className="h-7 w-7 text-amber-400" />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* Live Tracking Alert Card */}
                {user?.role === 'citizen' && myActivePickup && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8 glass-panel border-primary-500/30 p-8 rounded-3xl"
                    >
                        <div className="flex flex-col lg:flex-row gap-8">
                            <div className="lg:w-1/2 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-6">
                                        <span className="relative flex h-2.5 w-2.5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary-500"></span>
                                        </span>
                                        <span className="text-xs font-bold text-primary-400 uppercase tracking-widest">Live Tracking</span>
                                    </div>
                                    <h2 className="text-3xl font-display font-bold text-white mb-3">Collector is incoming</h2>
                                    <p className="text-white/70 text-base mb-8">
                                        Keep your <span className="font-bold text-primary-400 uppercase tracking-wide">{myActivePickup?.wasteType || 'waste'}</span> waste ready. Track the collector's location in real-time.
                                    </p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex -space-x-3">
                                        <div className="w-10 h-10 rounded-full border-2 border-slate-900 bg-white/10 flex items-center justify-center backdrop-blur-md">
                                            <User className="h-5 w-5 text-white/50" />
                                        </div>
                                        {user?.profilePicture && (
                                            <div className="w-10 h-10 rounded-full border-2 border-slate-900 overflow-hidden">
                                                <img src={user.profilePicture} alt="" className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-xs text-white/60 font-bold uppercase tracking-wider">Collector En Route</span>
                                </div>
                            </div>
                            <div className="lg:w-1/2 rounded-2xl overflow-hidden border border-white/20 h-72 bg-white/5 min-h-[288px] relative">
                                <div className="absolute inset-0 pointer-events-none rounded-2xl ring-1 ring-inset ring-white/10 z-10" />
                                <LiveTrackingMap
                                    pickupId={myActivePickup._id}
                                    initialLat={myActivePickup.location?.coordinates?.[1]}
                                    initialLng={myActivePickup.location?.coordinates?.[0]}
                                />
                            </div>
                        </div>
                    </motion.div>
                )}

                {isPendingCollector && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-amber-500/20 border border-amber-500/40 p-8 mb-8 rounded-3xl flex flex-col sm:flex-row items-center gap-6 backdrop-blur-md shadow-[0_0_20px_rgba(245,158,11,0.15)]"
                    >
                        <div className="w-14 h-14 bg-amber-500/30 rounded-2xl flex items-center justify-center text-amber-400 flex-shrink-0 border border-amber-500/50">
                            <Clock className="h-7 w-7" />
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                            <h4 className="text-xl font-display font-bold text-amber-50">Account Under Review</h4>
                            <p className="text-sm text-amber-200/80 mt-2 font-medium">We're verifying your documents. You'll receive entry access within 24-48 hours.</p>
                        </div>
                        <button
                            onClick={() => navigate('/profile')}
                            className="px-6 py-3 bg-white/10 text-amber-50 rounded-xl text-xs font-bold uppercase tracking-widest border border-amber-500/50 hover:bg-amber-500/30 transition-all duration-200"
                        >
                            View Status
                        </button>
                    </motion.div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {!isPendingCollector ? (
                        <div className={cn(
                            "space-y-6",
                            activeTab === 'support' ? "lg:col-span-3" : "lg:col-span-2"
                        )}>
                            <AnimatePresence>
                                {showForm && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="glass-panel p-6 rounded-3xl">
                                            <PickupForm onPickupCreated={handlePickupCreated} />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="space-y-6">
                                <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 w-fit">
                                    <button
                                        onClick={() => setActiveTab('pickups')}
                                        className={cn(
                                            "px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-200 flex items-center gap-2",
                                            activeTab === 'pickups'
                                                ? "bg-primary-500 text-white shadow-lg shadow-primary-500/30"
                                                : "text-white/50 hover:text-white hover:bg-white/10"
                                        )}
                                    >
                                        <Activity className="h-4 w-4" /> Pickups
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('messages')}
                                        className={cn(
                                            "px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-200 flex items-center gap-2",
                                            activeTab === 'messages'
                                                ? "bg-primary-500 text-white shadow-lg shadow-primary-500/30"
                                                : "text-white/50 hover:text-white hover:bg-white/10"
                                        )}
                                    >
                                        <MessageSquare className="h-4 w-4" /> Messages
                                        {pickups && pickups.filter(p => !!p.collector).length > 0 && (
                                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                                        )}
                                    </button>
                                </div>

                                {activeTab === 'pickups' ? (
                                    <div className="glass-panel rounded-3xl overflow-hidden flex flex-col min-h-[400px]">
                                        <div className="p-6 border-b border-white/10 bg-white/5">
                                            <h2 className="text-xl font-display font-bold text-white">Activity Log</h2>
                                            <p className="text-sm text-white/50 mt-1 font-medium">Monitor and manage your waste requests</p>
                                        </div>
                                        <div className="p-6 flex-1 bg-black/20">
                                            <PickupList pickups={pickups} loading={loading} onPickupUpdated={fetchPickups} onOpenChat={(id) => {
                                                setActiveTab('messages');
                                                setSelectedChatId(id);
                                            }} />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="glass-panel rounded-3xl overflow-hidden flex flex-col min-h-[400px]">
                                        <div className="p-6 border-b border-white/10 bg-white/5">
                                            <h2 className="text-xl font-display font-bold text-white">Comms Relay</h2>
                                            <p className="text-sm text-white/50 mt-1 font-medium">Direct secure line to collectors</p>
                                        </div>
                                        <div className="p-6 flex-1 bg-black/20">
                                            <MessageList
                                                pickups={pickups}
                                                onSelectConversation={(id) => setSelectedChatId(id)}
                                                selectedId={selectedChatId}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="lg:col-span-2 glass-panel p-12 flex flex-col items-center justify-center text-center space-y-6 min-h-[500px]">
                            <img src={VerificationImage} alt="Verifying" className="w-64 h-64 object-contain opacity-50 drop-shadow-2xl mix-blend-screen" />
                            <div className="space-y-3">
                                <h2 className="text-2xl font-display font-bold text-white">Processing Profile</h2>
                                <p className="text-white/60 text-base max-w-md font-medium">
                                    Our compliance agents are reviewing your environmental credentials. Full grid access will be granted shortly.
                                </p>
                            </div>
                            <button
                                onClick={() => navigate('/profile')}
                                className="mt-6 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all"
                            >
                                View Verification Status
                            </button>
                        </div>
                    )}

                    {activeTab !== 'support' && !isPendingCollector && (
                        <div className="space-y-6">
                            <motion.div
                                whileHover={{ y: -2 }}
                                className="glass-panel p-8 rounded-3xl"
                            >
                                <div className="flex flex-col items-center text-center">
                                    <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 overflow-hidden mb-5 flex items-center justify-center shadow-glass relative">
                                        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-transparent pointer-events-none" />
                                        {user?.profilePicture ? (
                                            <img
                                                src={user.profilePicture}
                                                alt={user.name}
                                                className="w-full h-full object-cover relative z-10"
                                            />
                                        ) : (
                                            <User className="h-8 w-8 text-primary-400 relative z-10" />
                                        )}
                                    </div>
                                    <h3 className="text-xl font-display font-bold text-white truncate w-full">{user?.name || 'User'}</h3>
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary-400 mt-2">{user?.role || 'user'}</span>
                                    <button
                                        onClick={() => navigate('/profile')}
                                        className="w-full mt-6 px-5 py-3 text-xs font-bold uppercase tracking-widest text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 group"
                                    >
                                        Open Profile <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </motion.div>

                            <motion.div
                                whileHover={{ y: -2 }}
                                className="glass-panel p-8 rounded-3xl"
                            >
                                <div className="flex items-center gap-3 mb-6">
                                    <Info className="h-5 w-5 text-primary-400" />
                                    <h4 className="text-base font-bold text-white">System Directives</h4>
                                </div>
                                <div className="space-y-4">
                                    {[
                                        { text: "Segregate dry and wet waste categories", icon: <Recycle className="h-4 w-4" /> },
                                        { text: "Bundle metal scraps for safe handling", icon: <ShieldCheck className="h-4 w-4" /> },
                                        { text: "Verify identification before transaction", icon: <User className="h-4 w-4" /> }
                                    ].map((tip, i) => (
                                        <div key={i} className="flex gap-4 items-start group/tip p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-all">
                                            <div className="h-10 w-10 rounded-xl bg-white/10 group-hover/tip:bg-primary-500/20 border border-white/10 group-hover/tip:border-primary-500/30 flex-shrink-0 flex items-center justify-center text-primary-400 transition-colors shadow-sm">
                                                {tip.icon}
                                            </div>
                                            <span className="text-sm text-white/70 font-medium leading-relaxed pt-1 group-hover/tip:text-white transition-colors">{tip.text}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    )}
                </div>
            </div>

            <AnimatePresence>
                {selectedChatId && (
                    <ChatWindow pickupId={selectedChatId} onClose={() => setSelectedChatId(null)} />
                )}
                {(showSupport || supportAdminViewUser) && (
                    <ChatWindow
                        isSupport={true}
                        supportUserId={supportAdminViewUser?._id}
                        onClose={() => {
                            setShowSupport(false);
                            setSupportAdminViewUser(null);
                        }}
                    />
                )}
            </AnimatePresence>

            {/* FLOATING SUPPORT BUTTON */}
            {user?.role !== 'admin' && (
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowSupport(true)}
                    title="Contact Support"
                    className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 bg-primary-500 text-white p-4 rounded-full shadow-[0_0_20px_rgba(34,197,94,0.4)] hover:shadow-[0_0_30px_rgba(34,197,94,0.6)] hover:bg-primary-400 transition-all duration-200 border border-primary-400/50"
                >
                    <HelpCircle className="h-6 w-6" />
                </motion.button>
            )}
        </PageWrapper>
    );
};

export default Dashboard;
