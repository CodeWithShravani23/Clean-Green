import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Check, X, Truck, Phone, FileText, User, IndianRupee, Edit, Plus, Trash2, MessageSquare, LayoutDashboard, ExternalLink, Layers } from 'lucide-react';
import { toast } from 'react-hot-toast';
import SupportCenter from '../components/SupportCenter';
import PageWrapper from '../components/PageWrapper';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [rates, setRates] = useState([]);
  const [activeTab, setActiveTab] = useState('verifications'); // 'verifications' | 'rates'
  const [loading, setLoading] = useState(true);
  const [editingRate, setEditingRate] = useState(null); // Rate object or null
  const [showRateModal, setShowRateModal] = useState(false);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Basic protection
    if (user && user.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const fetchPendingUsers = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/verifications');
      if (data.success) {
        setUsers(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch pending users", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRates = async () => {
      try {
          const { data } = await api.get('/rates');
          if (data.success) {
              setRates(data.data);
          }
      } catch (error) {
          console.error("Failed to fetch rates", error);
      }
  };

  useEffect(() => {
    if (activeTab === 'verifications') {
        fetchPendingUsers();
    } else {
        fetchRates();
        setLoading(false); 
    }
  }, [activeTab]);

  const handleVerify = async (id) => {
    if (window.confirm('Are you sure you want to approve this user?')) {
        try {
            await api.put(`/admin/verify/${id}`);
            // Remove from list
            setUsers(users.filter(u => u._id !== id));
            toast.success('User verified successfully');
        } catch (error) {
            toast.error('Failed to verify user');
        }
    }
  };

  const handleReject = async (id) => {
    if (window.confirm('Are you sure you want to REJECT and DELETE this user application?')) {
        try {
            await api.delete(`/admin/reject/${id}`);
            // Remove from list
            setUsers(users.filter(u => u._id !== id));
            toast.success('User rejected');
        } catch (error) {
             toast.error('Failed to reject user');
        }
    }
  };

  const handleSaveRate = async (e) => {
      e.preventDefault();
      try {
          const payload = {
              name: e.target.name.value,
              price: e.target.price.value,
              category: e.target.category.value,
              unit: e.target.unit.value,
              description: e.target.description.value
          };
          
          await api.post('/rates', payload); // Create or Update
          toast.success('Rate saved successfully');
          setShowRateModal(false);
          setEditingRate(null);
          fetchRates();
      } catch (error) {
          toast.error('Failed to save rate');
      }
  };

  const handleDeleteRate = async (id) => {
      if(window.confirm('Delete this rate?')) {
          try {
              await api.delete(`/rates/${id}`);
              toast.success('Rate deleted');
              fetchRates();
          } catch(error) {
              toast.error('Failed to delete rate');
          }
      }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <PageWrapper bgImage="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1920&q=80">
      <div className="max-w-7xl mx-auto px-4 py-24 md:py-32">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 glass-panel p-6 sm:p-8 rounded-[2rem] border border-white/10 relative overflow-hidden shadow-glass">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-[80px] pointer-events-none" />
            <div className="flex items-center gap-5 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-primary-500/20 border border-primary-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                    <ShieldCheck className="h-8 w-8 text-primary-400" />
                </div>
                <div>
                    <h1 className="text-3xl md:text-4xl font-display font-bold text-white tracking-tight drop-shadow-md">System Control</h1>
                    <p className="text-white/50 text-xs font-bold mt-1 uppercase tracking-widest hidden sm:block">Global Network Administration</p>
                </div>
            </div>
            
            <div className="flex flex-wrap bg-black/20 rounded-xl p-1.5 shadow-inner border border-white/5 relative z-10 w-full md:w-auto overflow-x-auto scrollbar-hide">
                {[
                    { id: 'verifications', label: 'Verifications' },
                    { id: 'rates', label: 'Manage Prices' },
                    { id: 'analytics', label: 'Analytics' },
                    { id: 'payouts', label: 'Payouts' },
                    { id: 'support', label: 'Support', icon: <MessageSquare className="h-3.5 w-3.5" /> }
                ].map((tab) => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            "px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2 whitespace-nowrap",
                            activeTab === tab.id 
                                ? "bg-primary-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]" 
                                : "text-white/50 hover:text-white hover:bg-white/5"
                        )}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>
        </div>

        {activeTab === 'verifications' && (
            <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-glass relative">
                <div className="p-8 border-b border-white/10 bg-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 backdrop-blur-md relative z-10">
                    <div>
                        <h2 className="text-xl font-display font-bold text-white tracking-tight">Pending Collector Applications</h2>
                        <p className="text-white/50 text-sm mt-1">Review and approve new field operators.</p>
                    </div>
                    <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-4 py-1.5 rounded-xl text-xs font-bold uppercase tracking-widest shadow-inner">
                        {users.length} Pending
                    </span>
                </div>
                
                {/* Users List Code Block */}
                <div className="relative z-10">
                    {loading ? (
                        <div className="p-16 text-center text-white/50 font-medium">Loading requests...</div>
                    ) : users.length === 0 ? (
                        <div className="p-24 text-center flex flex-col items-center">
                            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center border border-white/10 mb-6 backdrop-blur-sm">
                                <ShieldCheck className="h-10 w-10 text-white/20" />
                            </div>
                            <h3 className="text-xl font-display font-bold text-white mb-2">No pending applications</h3>
                            <p className="text-white/40 text-sm max-w-xs">All field operators have been verified and integrated into the global network.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-white/5 bg-black/10">
                            {users.map((applicant) => (
                                <div key={applicant._id} className="p-8 hover:bg-white/5 transition-colors group">
                                    <div className="flex flex-col md:flex-row gap-8">
                                        <div className="flex-shrink-0">
                                            <div className="relative w-28 h-28 rounded-2xl overflow-hidden border-2 border-white/10 group-hover:border-primary-500/40 transition-colors shadow-glass cursor-pointer" onClick={() => window.open(applicant.profilePicture, '_blank')}>
                                                <img 
                                                    src={applicant.profilePicture || 'https://via.placeholder.com/150'} 
                                                    alt={applicant.name} 
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                />
                                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                                    <ExternalLink className="h-6 w-6 text-white drop-shadow-md" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex-grow space-y-4">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="text-2xl font-display font-bold text-white tracking-tight">{applicant.name}</h3>
                                                    <div className="text-sm text-white/50 space-y-1.5 mt-2">
                                                        <p className="flex items-center gap-2 font-medium"><User className="h-4 w-4" /> {applicant.email}</p>
                                                        <p className="flex items-center gap-2 font-medium"><Phone className="h-4 w-4" /> {applicant.phone}</p>
                                                    </div>
                                                </div>
                                                <span className="capitalize px-4 py-1.5 bg-blue-500/20 text-blue-300 rounded-xl text-xs font-bold border border-blue-500/30 uppercase tracking-widest shadow-inner">
                                                    {applicant.role}
                                                </span>
                                            </div>
                                            {applicant.collectorDetails && (
                                                <div className="bg-white/5 p-5 rounded-xl border border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm backdrop-blur-sm mt-4">
                                                    <div>
                                                        <span className="text-white/40 block text-[10px] font-bold uppercase tracking-widest mb-2">Vehicle Type</span>
                                                        <span className="font-bold flex items-center gap-2 text-white">
                                                            <Truck className="h-4 w-4 text-primary-400" /> {applicant.collectorDetails.vehicleType || 'N/A'}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="text-white/40 block text-[10px] font-bold uppercase tracking-widest mb-2">Plate Number</span>
                                                        <span className="font-bold font-mono bg-black/30 px-3 py-1.5 rounded-lg border border-white/10 inline-block text-white">
                                                            {applicant.collectorDetails.vehicleNumber || 'N/A'}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="text-white/40 block text-[10px] font-bold uppercase tracking-widest mb-2">License Number</span>
                                                        <span className="font-bold flex items-center gap-2 text-white">
                                                            <FileText className="h-4 w-4 text-primary-400" /> {applicant.collectorDetails.licenseNumber || 'N/A'}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex flex-row md:flex-col gap-3 justify-center pl-0 md:pl-6 md:border-l border-white/10 min-w-[160px]">
                                            <button onClick={() => handleVerify(applicant._id)} className="flex-1 bg-primary-500 text-white px-5 py-3 rounded-xl hover:bg-primary-400 transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest border border-primary-400/50">
                                                <Check className="h-4 w-4" /> Approve
                                            </button>
                                            <button onClick={() => handleReject(applicant._id)} className="flex-1 bg-rose-500/10 text-rose-400 border border-rose-500/30 px-5 py-3 rounded-xl hover:bg-rose-500/20 transition-all flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest">
                                                <X className="h-4 w-4" /> Reject
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
             <AdminAnalytics rates={rates} />
        )}
        
        {/* PAYOUTS TAB */}
        {activeTab === 'payouts' && (
             <AdminPayouts />
        )}

        {/* SUPPORT CENTER TAB */}
        {activeTab === 'support' && (
            <div className="glass-panel rounded-3xl shadow-glass border border-white/10 p-8 overflow-hidden relative">
                <div className="flex justify-between items-center mb-8 relative z-10">
                    <div>
                        <h2 className="text-2xl font-display font-bold text-white tracking-tight">Support Node</h2>
                        <p className="text-white/50 text-sm mt-1">Manage network communications and real-time support channels.</p>
                    </div>
                </div>
                <div className="relative z-10 glass-panel border border-white/5 rounded-2xl overflow-hidden">
                    <SupportCenter />
                </div>
            </div>
        )}

        {/* RATES TAB */}
        {activeTab === 'rates' && (
            <div className="glass-panel rounded-3xl shadow-glass border border-white/10 overflow-hidden relative">
                <div className="p-8 border-b border-white/10 bg-white/5 flex justify-between items-center backdrop-blur-md relative z-10">
                    <div>
                        <h2 className="text-xl font-display font-bold text-white tracking-tight">Market Exchange Rates</h2>
                        <p className="text-white/50 text-sm mt-1">Configure global resource valuations.</p>
                    </div>
                    <button 
                        onClick={() => { setEditingRate(null); setShowRateModal(true); }}
                        className="bg-primary-500 text-white px-5 py-3 rounded-xl hover:bg-primary-400 transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] flex items-center gap-2 text-xs font-bold uppercase tracking-widest border border-primary-400/50"
                    >
                        <Plus className="h-4 w-4" /> Add Rate
                    </button>
                </div>

                <div className="overflow-x-auto relative z-10 bg-black/10">
                    <table className="w-full text-left">
                        <thead className="bg-white/5 border-b border-white/10 text-white/50 backdrop-blur-sm">
                            <tr>
                                <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest">Resource Name</th>
                                <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest">Category</th>
                                <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest">Valuation (₹)</th>
                                <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest">Unit</th>
                                <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {rates.map((rate) => (
                                <tr key={rate._id} className="hover:bg-white/5 transition-colors">
                                    <td className="px-8 py-5 font-bold text-white text-base">{rate.name}</td>
                                    <td className="px-8 py-5">
                                        <span className={cn("px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest border bg-opacity-20",
                                            rate.category === 'Paper' ? 'bg-slate-400 text-slate-200 border-slate-400/50' :
                                            rate.category === 'Plastic' ? 'bg-blue-500 text-blue-200 border-blue-500/50' :
                                            rate.category === 'Metal' ? 'bg-orange-500 text-orange-200 border-orange-500/50' :
                                            rate.category === 'E-Waste' ? 'bg-purple-500 text-purple-200 border-purple-500/50' : 
                                            'bg-primary-500 text-primary-200 border-primary-500/50'
                                        )}>
                                            {rate.category}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 font-display font-bold text-xl text-white">₹{rate.price}</td>
                                    <td className="px-8 py-5 text-white/50 uppercase tracking-widest text-xs font-bold">{rate.unit || 'kg'}</td>
                                    <td className="px-8 py-5 text-right">
                                        <div className="flex justify-end gap-3">
                                            <button 
                                                onClick={() => { setEditingRate(rate); setShowRateModal(true); }}
                                                className="p-2 text-blue-400 hover:text-white hover:bg-blue-500/20 rounded-lg transition-colors border border-transparent hover:border-blue-500/30"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteRate(rate._id)}
                                                className="p-2 text-rose-400 hover:text-white hover:bg-rose-500/20 rounded-lg transition-colors border border-transparent hover:border-rose-500/30"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {/* Rate Edit/Create Modal */}
        <AnimatePresence>
        {showRateModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pt-20 bg-black/60">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="glass-panel rounded-[2rem] shadow-glass w-full max-w-md overflow-hidden ring-1 ring-white/20 border border-white/20"
                >
                    <div className="p-8 border-b border-white/10 bg-white/5 flex justify-between items-center backdrop-blur-md">
                         <h3 className="text-xl font-display font-bold text-white">{editingRate ? 'Edit Valuation' : 'New Valuation'}</h3>
                         <button onClick={() => setShowRateModal(false)} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"><X className="h-5 w-5 text-white" /></button>
                    </div>
                    <form onSubmit={handleSaveRate} className="p-8 space-y-6">
                        <div>
                             <label className="block text-[10px] font-bold text-white/50 mb-2 uppercase tracking-widest">Resource Name</label>
                             <input name="name" defaultValue={editingRate?.name} required className="w-full glass-input px-4 py-3 text-white text-sm font-bold focus:outline-none" placeholder="e.g. Copper Wire" />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-[10px] font-bold text-white/50 mb-2 uppercase tracking-widest">Category</label>
                                <select name="category" defaultValue={editingRate?.category || 'Plastic'} className="w-full glass-input px-4 py-3 text-white text-sm font-bold focus:outline-none [&>option]:bg-slate-900 [&>option]:text-white cursor-pointer appearance-none">
                                    <option value="Plastic">Plastic</option>
                                    <option value="Paper">Paper</option>
                                    <option value="Metal">Metal</option>
                                    <option value="E-Waste">E-Waste</option>
                                    <option value="Glass">Glass</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-white/50 mb-2 uppercase tracking-widest">Metric Unit</label>
                                <select name="unit" defaultValue={editingRate?.unit || 'kg'} className="w-full glass-input px-4 py-3 text-white text-sm font-bold focus:outline-none [&>option]:bg-slate-900 [&>option]:text-white cursor-pointer appearance-none">
                                    <option value="kg">kg</option>
                                    <option value="piece">piece</option>
                                </select>
                            </div>
                        </div>
                        <div>
                             <label className="block text-[10px] font-bold text-white/50 mb-2 uppercase tracking-widest">Valuation (₹)</label>
                             <input name="price" type="number" step="0.5" defaultValue={editingRate?.price} required className="w-full glass-input px-4 py-3 text-white text-sm font-bold focus:outline-none" placeholder="0.00" />
                        </div>
                        <div>
                             <label className="block text-[10px] font-bold text-white/50 mb-2 uppercase tracking-widest">Description parameters</label>
                             <input name="description" defaultValue={editingRate?.description} className="w-full glass-input px-4 py-3 text-white text-sm font-bold focus:outline-none" placeholder="Optional details..." />
                        </div>
                        <button type="submit" className="w-full bg-primary-500 text-white py-4 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-primary-400 transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] mt-4">
                            Apply Parameters
                        </button>
                    </form>
                </motion.div>
            </div>
        )}
        </AnimatePresence>

      </div>
    </PageWrapper>
  );
};

const AdminAnalytics = ({ rates }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/admin/stats');
                if (data.success) {
                    setStats(data.data);
                }
            } catch (error) {
                console.error("Failed to fetch admin stats", error);
            } finally {
                setLoading(false);
            }
        };

        if (rates.length === 0) {
            // Reload rates if not available for calculation
        }
        fetchStats();
    }, [rates.length]);

    if (loading) return <div className="p-24 text-center text-white/50 font-medium">Processing network telemetry...</div>;
    if (!stats) return <div className="p-24 text-center text-white/50 font-medium">Telemetry data unavailable.</div>;

    const inventoryByCat = stats.pickups.byType.map(item => {
        const categoryRates = rates.filter(r => r.category.toLowerCase() === item._id.toLowerCase());
        const avgRate = categoryRates.length > 0 
            ? categoryRates.reduce((acc, curr) => acc + curr.price, 0) / categoryRates.length
            : 0;
        
        return {
            category: item._id,
            count: item.count,
            weight: item.weight,
            estimatedValue: item.weight * avgRate
        };
    });

    const totalInventoryValue = inventoryByCat.reduce((acc, curr) => acc + curr.estimatedValue, 0);

    return (
        <div className="space-y-8">
            {/* Quick Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="glass-panel p-8 rounded-3xl border border-white/10 shadow-glass group hover:border-primary-500/30 transition-colors bg-white/5">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-white group-hover:bg-primary-500/20 group-hover:border-primary-500/30 group-hover:text-primary-400 transition-all shadow-inner">
                            <Layers className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1.5">Processed Inventory</p>
                            <h3 className="text-3xl font-display font-bold text-white tracking-tight group-hover:text-primary-300 transition-colors">{stats.weight.totalEstimated.toFixed(1)} <span className="text-lg opacity-60 ml-1 font-medium tracking-normal text-white">kg</span></h3>
                        </div>
                    </div>
                </div>

                <div className="glass-panel p-8 rounded-3xl border border-white/10 shadow-glass group hover:border-amber-500/30 transition-colors bg-white/5">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-white group-hover:bg-amber-500/20 group-hover:border-amber-500/30 group-hover:text-amber-400 transition-all shadow-inner">
                            <IndianRupee className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1.5">Liquid Value Estimation</p>
                            <h3 className="text-3xl font-display font-bold text-white tracking-tight group-hover:text-amber-300 transition-colors">₹{totalInventoryValue.toLocaleString()}</h3>
                        </div>
                    </div>
                </div>

                <div className="glass-panel p-8 rounded-3xl border border-white/10 shadow-glass group hover:border-blue-500/30 transition-colors bg-white/5">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-white group-hover:bg-blue-500/20 group-hover:border-blue-500/30 group-hover:text-blue-400 transition-all shadow-inner">
                            <Check className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1.5">Network Operations</p>
                            <h3 className="text-3xl font-display font-bold text-white tracking-tight group-hover:text-blue-300 transition-colors">{stats.pickups.total} Validate</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Inventory Breakdown Grid */}
            <div className="glass-panel rounded-3xl shadow-glass border border-white/10 overflow-hidden relative group">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary-500/5 rounded-full blur-[120px] pointer-events-none" />
                 <div className="p-8 border-b border-white/10 bg-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 backdrop-blur-md relative z-10">
                    <div>
                        <h2 className="text-2xl font-display font-bold text-white tracking-tight">Resource Telemetry</h2>
                        <p className="text-white/50 text-sm mt-1">Real-time status of collected planetary assets.</p>
                    </div>
                    <button 
                         onClick={() => window.print()}
                         className="px-6 py-2.5 bg-white/5 border border-white/10 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 hover:border-white/20 transition-all shadow-sm"
                    >
                        Export Log
                    </button>
                </div>
                
                <div className="p-8 relative z-10 bg-black/10">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {inventoryByCat.map((cat, idx) => (
                            <div key={cat.category} className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-primary-500/40 transition-all bg-black/20 group overflow-hidden relative">
                                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="flex justify-between items-start mb-6 relative z-10">
                                     <span className="capitalize px-4 py-1.5 bg-white/5 border border-white/10 text-white rounded-lg text-[9px] font-bold uppercase tracking-widest shadow-inner group-hover:border-primary-500/30 group-hover:text-primary-300 transition-colors">
                                        {cat.category}
                                     </span>
                                     <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">{cat.count} Operations</span>
                                </div>
                                <div className="space-y-2 relative z-10">
                                    <div className="flex justify-between items-end mb-2">
                                        <h4 className="text-4xl font-display font-bold text-white">{cat.weight}</h4>
                                        <span className="text-white/40 text-sm font-bold mb-1.5 ml-1">KG</span>
                                    </div>
                                    <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden border border-white/5">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(cat.weight / stats.weight.totalEstimated) * 100}%` }}
                                            transition={{ duration: 1.5, delay: idx * 0.1 }}
                                            className="bg-primary-500 h-full rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]" 
                                        />
                                    </div>
                                    <p className="text-[11px] font-bold text-primary-400/80 pt-4 text-right uppercase tracking-widest flex items-center justify-end gap-1.5">
                                        <IndianRupee className="h-3 w-3" /> {cat.estimatedValue.toLocaleString()} VAL
                                    </p>
                                </div>
                            </div>
                        ))}
                        
                        {inventoryByCat.length === 0 && (
                             <div className="col-span-full py-16 text-center flex flex-col items-center justify-center">
                                 <Layers className="h-12 w-12 text-white/20 mb-4" />
                                 <p className="text-white/40 font-medium">Telemetry matrices empty. No resources logged.</p>
                             </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};


const AdminPayouts = () => {
    const [payouts, setPayouts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPayouts = async () => {
            try {
                const { data } = await api.get('/admin/payouts');
                if (data.success) {
                    setPayouts(data.data);
                }
            } catch (error) {
                console.error("Failed to fetch payouts", error);
                toast.error("Failed to load payout data");
            } finally {
                setLoading(false);
            }
        };
        fetchPayouts();
    }, []);

    if (loading) return <div className="p-24 text-center text-white/50 font-medium">Compiling financial distribution matrices...</div>;

    const handleSettle = (id) => {
        toast.success("Settlement Distributed Successfully", { icon: '🟢', style: { borderRadius: '10px', background: '#333', color: '#fff', fontSize: '14px', fontWeight: 'bold' } });
    };

    return (
        <div className="glass-panel rounded-3xl shadow-glass border border-white/10 overflow-hidden relative">
            <div className="p-8 border-b border-white/10 bg-white/5 flex justify-between items-center backdrop-blur-md relative z-10">
                <div>
                     <h2 className="text-xl font-display font-bold text-white tracking-tight">Operator Payout Protocols</h2>
                     <p className="text-white/50 text-sm mt-1">Review ledger and authorize capital distribution.</p>
                </div>
            </div>
            
            <div className="overflow-x-auto relative z-10 bg-black/10">
                <table className="w-full text-left">
                    <thead className="bg-white/5 border-b border-white/10 text-white/40 backdrop-blur-sm">
                        <tr>
                            <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest border-r border-white/5">Field Operator</th>
                            <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-center border-r border-white/5">Cycles</th>
                            <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-right border-r border-white/5">Processed Value</th>
                            <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-right border-r border-white/5">Capital Outlay (Rx)</th>
                            <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-right border-r border-white/5">Incentive (10%)</th>
                            <th className="px-8 py-5 text-[10px] font-bold text-primary-400 uppercase tracking-widest text-right">Yield Transfer</th>
                            <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-center">Auth</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {payouts.map((item) => (
                            <tr key={item._id} className="hover:bg-white/5 transition-colors">
                                <td className="px-8 py-5 border-r border-white/5">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-white text-base tracking-tight mb-1">{item.name}</span>
                                        <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-0.5">{item.email}</span>
                                        <span className="text-[10px] font-bold text-primary-400/80 uppercase tracking-wider">{item.vehicle}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-5 font-bold text-white/80 text-center border-r border-white/5">{item.totalTrips}</td>
                                <td className="px-8 py-5 font-mono font-medium text-white/50 text-right border-r border-white/5">₹{item.totalValue.toLocaleString()}</td>
                                <td className="px-8 py-5 font-mono font-medium text-amber-200/80 text-right border-r border-white/5">₹{item.cashSpent.toLocaleString()}</td>
                                <td className="px-8 py-5 font-mono font-bold text-primary-400 text-right border-r border-white/5">
                                    <span className="bg-primary-500/10 px-2.5 py-1 rounded-md text-xs border border-primary-500/20 shadow-inner">
                                        +₹{item.commission.toLocaleString()}
                                    </span>
                                </td>
                                <td className="px-8 py-5 text-right bg-white/[0.02]">
                                    <span className="text-xl font-display font-bold text-white tracking-tight drop-shadow-md">₹{item.totalPayable.toLocaleString()}</span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                    <button 
                                        onClick={() => handleSettle(item._id)}
                                        className="text-[10px] bg-primary-500 hover:bg-primary-400 text-white px-4 py-2.5 rounded-lg font-bold uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] border border-primary-400/50"
                                    >
                                        Execute
                                    </button>
                                </td>
                            </tr>
                        ))}
                         {payouts.length === 0 && (
                             <tr>
                                 <td colSpan="7" className="p-20 text-center flex flex-col items-center justify-center">
                                     <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 mb-6">
                                          <ShieldCheck className="h-8 w-8 text-white/20" />
                                     </div>
                                     <p className="text-white/60 font-bold text-sm tracking-wide">Ledgers synchronized. No pending transfers.</p>
                                 </td>
                             </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminPanel;
