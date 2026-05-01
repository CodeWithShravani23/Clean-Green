import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { ArrowRight, Recycle, Truck, Users, Coins, TrendingUp, ShieldCheck, BarChart3, Globe, Building2, Calculator, Zap, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import PageWrapper from '../components/PageWrapper';

const LandingPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [rates, setRates] = useState([]);

    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    useEffect(() => {
        const fetchRates = async () => {
            try {
                const { data } = await api.get('/rates');
                if (data.success) {
                    setRates(data.data.slice(0, 4));
                }
            } catch (error) {
                console.error("Failed to fetch rates", error);
            }
        };
        fetchRates();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 15 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
    };

    return (
        <PageWrapper bgImage="/assets/images/login_background.png">

            {/* IMMERSIVE HERO SECTION */}
            <section className="relative flex flex-col items-center justify-center pt-20 pb-16 lg:py-32 text-center min-h-[90vh]">
                <motion.div
                    className="max-w-4xl mx-auto flex flex-col items-center"
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                >
                    <motion.div variants={itemVariants} className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold uppercase tracking-widest mb-8">
                        <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse-slow" />
                        Sustainable Living Made Easy
                    </motion.div>

                    <motion.h1 variants={itemVariants} className="text-5xl sm:text-6xl lg:text-8xl font-display font-bold text-white mb-8 leading-[1.1] tracking-tight">
                        Turn your Waste into <br />
                        <span className="text-primary-400">Green Impact.</span>
                    </motion.h1>

                    <motion.p variants={itemVariants} className="text-lg md:text-xl text-white/80 mb-10 leading-relaxed max-w-2xl font-medium">
                        Connect with verified recyclers, track your environmental footprint, and earn rewards. The premier ecosystem for modern sustainability.
                    </motion.p>

                    <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                        <Link to="/register" className="group bg-primary-500 text-white px-8 py-4 rounded-full font-bold text-sm uppercase tracking-widest hover:bg-primary-400 transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-primary-500/30">
                            Get Started <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link to="/rates" className="bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-full font-bold text-sm uppercase tracking-widest hover:bg-white/20 transition-all border border-white/20 text-center">
                            View Market Rates
                        </Link>
                    </motion.div>
                </motion.div>
            </section>

            {/* OPERATIONAL STANDARDS (Features) */}
            <section id="features" className="py-20">
                <div className="glass-panel p-8 md:p-12 rounded-3xl">
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-16 gap-8">
                        <div className="max-w-2xl">
                            <div className="flex items-center gap-2 mb-4">
                                <Zap className="h-4 w-4 text-primary-400" />
                                <span className="text-[10px] font-bold uppercase tracking-[2px] text-primary-400">How It Works</span>
                            </div>
                            <h2 className="text-3xl md:text-5xl font-display font-bold text-white tracking-tight">Recycling Made Seamless</h2>
                            <p className="text-white/70 font-medium mt-4 text-base leading-relaxed max-w-xl">A transparent way to manage waste, track your impact, and earn rewards for a cleaner planet.</p>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { icon: Truck, title: 'Smart Logistics', desc: 'Optimized routing ensures rapid, carbon-efficient pickups directly from your doorstep.' },
                            { icon: Coins, title: 'Instant Value', desc: 'Secure blockchain-verified payments deposited immediately after recycling validation.' },
                            { icon: BarChart3, title: 'Impact Dashboard', desc: 'Visualize your CO2 reduction and waste diversion metrics in real-time.' },
                            { icon: ShieldCheck, title: 'Verified Network', desc: 'All partners undergo strict compliance and environmental standardized vetting.' },
                            { icon: Users, title: 'Community Driven', desc: 'Join thousands of environmentally conscious citizens making a measurable difference.' },
                            { icon: Globe, title: 'Market Transparency', desc: 'Live pricing indexes based on global recycled material commodities.' }
                        ].map((feature, i) => (
                            <div key={i} className="bg-white/5 p-8 rounded-2xl border border-white/10 hover:bg-white/10 hover:border-primary-500/50 transition-all group backdrop-blur-md">
                                <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 flex items-center justify-center mb-6 group-hover:bg-primary-500 group-hover:border-primary-400 transition-all shadow-glass">
                                    <feature.icon className="h-6 w-6 text-white" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-3">{feature.title}</h3>
                                <p className="text-white/60 text-sm font-medium leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* BENEFITS COMPARISON */}
            <section id="benefits" className="py-20">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-display font-bold text-white tracking-tight">Two Ecosystems, One Goal.</h2>
                    <p className="text-white/70 mt-4 max-w-2xl mx-auto">Bridging the gap between conscious generators and professional recyclers.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Citizen Benefit Card */}
                    <div className="glass-panel p-10 md:p-12 rounded-3xl flex flex-col group hover:border-primary-500/50 transition-colors">
                        <div className="mb-8">
                            <div className="w-12 h-12 bg-primary-500/20 rounded-xl flex items-center justify-center mb-6 border border-primary-500/30">
                                <Users className="h-6 w-6 text-primary-400" />
                            </div>
                            <h3 className="text-3xl font-display font-bold text-white mb-2">For Generators</h3>
                            <p className="text-white/60 font-medium text-sm">Households, societies & corporate offices</p>
                        </div>
                        <ul className="space-y-6 mb-12 flex-1">
                            {[
                                "Schedule doorstep pickups in two taps",
                                "Guaranteed instant digital payments",
                                "Track carbon offset metrics historically",
                                "Access to exact market commodity rates"
                            ].map((item, i) => (
                                <li key={i} className="flex items-start gap-3">
                                    <div className="mt-1 min-w-5 h-5 rounded-full bg-primary-500/20 flex items-center justify-center border border-primary-500/30">
                                        <Check className="h-3 w-3 text-primary-400" />
                                    </div>
                                    <span className="text-white/80 font-medium leading-relaxed">{item}</span>
                                </li>
                            ))}
                        </ul>
                        <Link to="/register" className="w-full py-4 rounded-full bg-white/10 hover:bg-primary-500 text-white font-bold text-sm uppercase tracking-widest transition-all text-center border border-white/20 hover:border-primary-400">
                            Join as Generator
                        </Link>
                    </div>

                    {/* Collector Benefit Card */}
                    <div className="glass-panel bg-primary-900/40 p-10 md:p-12 rounded-3xl flex flex-col group hover:border-primary-400 transition-colors border-primary-500/30 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                        <div className="mb-8 relative z-10">
                            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 border border-white/20">
                                <Truck className="h-6 w-6 text-white" />
                            </div>
                            <h3 className="text-3xl font-display font-bold text-white mb-2">For Collectors</h3>
                            <p className="text-white/60 font-medium text-sm">Logistics partners & recycling facilities</p>
                        </div>
                        <ul className="space-y-6 mb-12 flex-1 relative z-10">
                            {[
                                "Access exclusive high-density pickup zones",
                                "AI-powered fleet route optimization",
                                "Automated invoicing & ledger tracking",
                                "Scale operations with detailed analytics"
                            ].map((item, i) => (
                                <li key={i} className="flex items-start gap-3">
                                    <div className="mt-1 min-w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                                        <Check className="h-3 w-3 text-white" />
                                    </div>
                                    <span className="text-white/90 font-medium leading-relaxed">{item}</span>
                                </li>
                            ))}
                        </ul>
                        <Link to="/register?role=collector" className="relative z-10 w-full py-4 rounded-full bg-primary-500 hover:bg-primary-400 text-white font-bold text-sm uppercase tracking-widest transition-all text-center shadow-lg shadow-primary-500/20">
                            Partner With Us
                        </Link>
                    </div>
                </div>
            </section>

            {/* YIELD INDEX (Live Rates) */}
            <section id="market-rates" className="py-20">
                <div className="glass-panel p-10 md:p-16 rounded-3xl relative overflow-hidden text-left bg-black/40">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-[100px] pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-16 md:gap-24">
                        <div className="lg:w-1/2">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-primary-300 text-xs font-bold uppercase tracking-widest mb-6">
                                Live Pricing Engine
                            </div>
                            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6 tracking-tight">Maximize Your <span className="text-primary-400">Yield.</span></h2>
                            <p className="text-white/70 text-base mb-10 leading-relaxed max-w-md">
                                We index global commodity prices to ensure you always receive maximum value for your materials. Transparent, fair, and instantly updated.
                            </p>
                            <Link to="/rates" className="bg-white text-slate-900 px-8 py-4 rounded-full font-bold text-sm uppercase tracking-widest hover:bg-primary-50 transition shadow-lg inline-flex items-center gap-2">
                                View Full Index <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        <div className="lg:w-1/2 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {rates.length > 0 ? rates.map((rate) => (
                                <div key={rate._id} className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 hover:bg-white/10 hover:border-primary-500/50 transition-all">
                                    <div className="text-[10px] font-bold text-primary-400 uppercase tracking-widest mb-2">
                                        {rate.category}
                                    </div>
                                    <div className="flex items-baseline gap-1.5 mb-2">
                                        <span className="text-3xl font-display font-bold text-white tracking-tight">₹{rate.price}</span>
                                        <span className="text-xs font-bold text-white/50 uppercase">/{rate.unit}</span>
                                    </div>
                                    <div className="text-xs font-medium text-white/70 tracking-wide truncate">{rate.name}</div>
                                </div>
                            )) : (
                                <div className="col-span-2 text-center py-10">
                                    <div className="text-[10px] font-bold text-white/50 uppercase tracking-widest animate-pulse">Connecting to live feed...</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="mt-20 py-12 border-t border-white/10">
                <div className="flex flex-col md:flex-row justify-between items-center gap-8 text-white/60 text-sm">
                    <div className="flex items-center gap-2">
                        <Recycle className="h-5 w-5 text-primary-500" />
                        <span className="font-display font-semibold text-white tracking-wider">CleanLink</span>
                    </div>
                    <p>© 2024 CleanLink Eco-Hub. All right reserved.</p>
                    <div className="flex gap-6">
                        <a href="#" className="hover:text-white transition-colors">Privacy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms</a>
                        <a href="#" className="hover:text-white transition-colors">Contact</a>
                    </div>
                </div>
            </footer>
        </PageWrapper>
    );
};

export default LandingPage;
