import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { IndianRupee, Info, Search, Filter, ArrowUpRight } from 'lucide-react';
import { Skeleton } from '../components/Skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';
import PageWrapper from '../components/PageWrapper';
import RatesHeroMotivation from '../assets/rates_hero_motivation.png';
import EcoImpactMotivation from '../assets/eco_impact_motivation.png';
import CommunityGreenHands from '../assets/community_green_hands.png';

const Rates = () => {
    const [rates, setRates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    useEffect(() => {
        const fetchRates = async () => {
            try {
                const { data } = await api.get('/rates');
                setRates(data.data);
            } catch (error) {
                console.error("Failed to fetch rates", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRates();
    }, []);

    const categories = ['All', ...new Set(rates.map(r => r.category))];

    const filteredRates = rates.filter(rate => {
        const matchesSearch = rate.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || rate.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <PageWrapper
            bgImage="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1920&q=80"
            overlayColor="bg-slate-950/40"
        >

            <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-32 pb-12 relative z-20">
                {/* Motivational Environment Section - Moved to Top */}
                <div className="mb-20">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="h-[2px] w-12 bg-primary-500/50"></div>
                        <span className="text-xs font-bold uppercase tracking-widest text-primary-400">The Circular Economy</span>
                    </div>

                    <h2 className="text-3xl md:text-4xl font-display font-bold text-white tracking-tight leading-tight mb-8 drop-shadow-md">
                        More Than Just <br />
                        <span className="text-primary-400 font-medium italic drop-shadow-[0_0_10px_rgba(34,197,94,0.3)]">Scrap & Metal.</span>
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:h-[400px]">
                        {/* Card 1: Hero/Wealth */}
                        <div className="relative group rounded-3xl overflow-hidden shadow-glass border border-white/10 h-64 md:h-full">
                            <img src={RatesHeroMotivation} alt="Wealth from Waste" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                            <div className="absolute bottom-0 left-0 p-8 w-full">
                                <h3 className="text-white text-xl font-display font-bold tracking-tight mb-2 drop-shadow-md">Wealth from Waste</h3>
                                <p className="text-white/70 text-xs font-medium leading-relaxed">Transforming discarded materials into valuable resources.</p>
                            </div>
                        </div>

                        {/* Card 2: Community */}
                        <div className="relative group rounded-3xl overflow-hidden shadow-glass border border-white/10 h-64 md:h-full md:mt-8">
                            <img src={CommunityGreenHands} alt="Community" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                            <div className="absolute bottom-0 left-0 p-8 w-full">
                                <h3 className="text-white text-xl font-display font-bold tracking-tight mb-2 drop-shadow-md">Community Power</h3>
                                <p className="text-white/70 text-xs font-medium leading-relaxed">Thousands of citizens united in a single green mission.</p>
                            </div>
                        </div>

                        {/* Card 3: Future Tech */}
                        <div className="relative group rounded-3xl overflow-hidden shadow-glass border border-white/10 h-64 md:h-full">
                            <img src={EcoImpactMotivation} alt="Future" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                            <div className="absolute bottom-0 left-0 p-8 w-full">
                                <h3 className="text-white text-xl font-display font-bold tracking-tight mb-2 drop-shadow-md">Future Powered</h3>
                                <p className="text-white/70 text-xs font-medium leading-relaxed">Innovating with sustainable energy cycles.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search & Intelligence Controls */}
                <div className="bg-slate-950/70 backdrop-blur-xl shadow-glass p-5 rounded-2xl border border-white/10 mb-10 flex flex-col lg:flex-row gap-5 items-center">
                    <div className="relative flex-1 w-full group">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40 group-focus-within:text-primary-400 transition-colors" />
                        <input
                            type="text"
                            placeholder="Identify resource..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full glass-input pl-14 pr-6 py-4 text-sm font-bold text-white transition-all outline-none placeholder:text-white/30"
                        />
                    </div>
                    <div className="flex gap-3 p-2 bg-white/5 rounded-xl border border-white/10 w-full lg:w-auto overflow-x-auto scrollbar-hide shrink-0">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={cn(
                                    "px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                                    selectedCategory === cat
                                        ? "bg-primary-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.3)]"
                                        : "text-white/50 hover:text-white hover:bg-white/10"
                                )}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="bg-slate-950/70 backdrop-blur-xl shadow-glass p-8 rounded-3xl border border-white/10 space-y-4">
                                <Skeleton className="h-5 w-24 rounded bg-white/10" />
                                <Skeleton className="h-10 w-48 rounded bg-white/10" />
                                <div className="pt-6">
                                    <Skeleton className="h-12 w-full rounded-xl bg-white/10" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <AnimatePresence mode="popLayout">
                            {filteredRates.map((rate, idx) => (
                                <motion.div
                                    layout
                                    key={rate._id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.03 }}
                                    className="bg-slate-950/70 backdrop-blur-xl shadow-glass p-8 rounded-3xl border border-white/10 hover:border-primary-500/30 transition-all duration-300 group relative overflow-hidden"
                                >
                                    <div className="flex justify-between items-start mb-8 relative z-10">
                                        <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest border border-white/20 bg-white/5 px-4 py-1.5 rounded-lg">
                                            {rate.category}
                                        </span>
                                        <div className="h-2.5 w-2.5 rounded-full bg-primary-500 shadow-[0_0_8px_rgba(34,197,94,0.5)] group-hover:animate-pulse" />
                                    </div>

                                    <div className="space-y-2 mb-10 relative z-10">
                                        <h3 className="text-xl font-display font-bold text-white capitalize tracking-tight group-hover:text-primary-300 transition-colors">{rate.name}</h3>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-4xl font-display font-bold text-white tracking-tight">₹{rate.price}</span>
                                            <span className="text-primary-400/80 font-bold uppercase tracking-widest text-xs">Per {rate.unit}</span>
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-white/10 flex justify-between items-center relative z-10">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-primary-500/20 border border-primary-500/30 flex items-center justify-center">
                                                <ArrowUpRight className="h-4 w-4 text-primary-400 group-hover:scale-125 transition-transform" />
                                            </div>
                                            <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Market Value</span>
                                        </div>
                                        {rate.description && (
                                            <button className="text-white/30 hover:text-primary-400 transition-colors p-2 rounded-full hover:bg-primary-500/10">
                                                <Info className="h-5 w-5" />
                                            </button>
                                        )}
                                    </div>

                                    {/* Subtle Gradient Accent */}
                                    <div className="absolute top-0 right-0 w-48 h-48 bg-primary-500/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-primary-500/20 transition-colors pointer-events-none" />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {!loading && filteredRates.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center py-32 glass-panel rounded-3xl border border-white/10 flex flex-col items-center justify-center space-y-6 shadow-glass"
                    >
                        <div className="w-20 h-20 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 transform rotate-3">
                            <Search className="h-8 w-8 text-white/30" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-display font-bold text-white tracking-tight">No Matching Resources</h3>
                            <p className="text-white/50 text-sm font-medium max-w-xs mx-auto">Valuation data for this specific query is currently unavailable.</p>
                        </div>
                        <button
                            onClick={() => { setSearchTerm(''); setSelectedCategory('All'); }}
                            className="bg-primary-500 text-white px-8 py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-primary-400 transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] mt-4"
                        >
                            Reset Parameters
                        </button>
                    </motion.div>
                )}
            </div>
        </PageWrapper>
    );
};

export default Rates;
