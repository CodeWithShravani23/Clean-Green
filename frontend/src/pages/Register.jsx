import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Mail, Lock, User, Phone, MapPin, Truck, Hash, 
  Loader2, ArrowRight, Recycle, ShieldCheck, CheckCircle2 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';
import PageWrapper from '../components/PageWrapper';

const Register = () => {
  const [role, setRole] = useState('citizen');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: {
      formattedAddress: '',
      coordinates: [0, 0]
    },
    collectorDetails: {
      vehicleType: 'bicycle',
      vehicleNumber: ''
    }
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Clean data: only include collectorDetails if role is collector
    const submitData = { ...formData, role };
    if (role !== 'collector') {
        delete submitData.collectorDetails;
    }

    const result = await register(submitData);
    if (result.success) {
      toast.success('Welcome to the community!');
      navigate('/dashboard');
    } else {
      toast.error(result.message || 'Registration failed');
    }
    setIsSubmitting(false);
  };

  return (
    <PageWrapper bgImage="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1920&q=80" overlayColor="bg-slate-950/70">
      <div className="flex-grow flex items-center justify-center py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl w-full relative z-10"
        >
          <div className="glass-panel p-8 md:p-12 rounded-3xl">
              <div className="flex flex-col items-center mb-10">
                  <div className="w-14 h-14 bg-primary-500/20 border border-primary-500/30 rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                      <Recycle className="h-7 w-7 text-primary-400" />
                  </div>
                  <h2 className="text-3xl font-display font-bold text-white tracking-tight">Create Account</h2>
                  <p className="text-primary-300 font-bold uppercase tracking-[2px] text-[10px] mt-3">Join our community</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Role Selection */}
                  <div className="grid grid-cols-2 gap-2 p-1 bg-white/5 backdrop-blur-md rounded-xl border border-white/10">
                      <button
                          type="button"
                          onClick={() => setRole('citizen')}
                          className={cn(
                              "py-3.5 rounded-lg flex flex-col items-center gap-1 transition-all font-bold text-[11px] uppercase tracking-wider",
                              role === 'citizen' ? "bg-primary-500 text-white shadow-lg shadow-primary-500/30" : "text-white/50 hover:text-white hover:bg-white/5"
                          )}
                      >
                          Generator
                      </button>
                      <button
                          type="button"
                          onClick={() => setRole('collector')}
                          className={cn(
                              "py-3.5 rounded-lg flex flex-col items-center gap-1 transition-all font-bold text-[11px] uppercase tracking-wider",
                              role === 'collector' ? "bg-primary-500 text-white shadow-lg shadow-primary-500/30" : "text-white/50 hover:text-white hover:bg-white/5"
                          )}
                      >
                          Collector
                      </button>
                  </div>

                  {/* Primary Data */}
                  <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="relative group">
                              <User className="absolute top-1/2 -translate-y-1/2 left-4 h-5 w-5 text-white/40 group-focus-within:text-primary-400 transition-colors" />
                              <input
                                  name="name"
                                  type="text"
                                  required
                                  className="block w-full pl-12 pr-6 py-4 glass-input rounded-xl text-sm font-medium"
                                  placeholder="Full Name"
                                  value={formData.name}
                                  onChange={handleInputChange}
                              />
                          </div>
                          <div className="relative group">
                              <Mail className="absolute top-1/2 -translate-y-1/2 left-4 h-5 w-5 text-white/40 group-focus-within:text-primary-400 transition-colors" />
                              <input
                                  name="email"
                                  type="email"
                                  required
                                  className="block w-full pl-12 pr-6 py-4 glass-input rounded-xl text-sm font-medium"
                                  placeholder="Email Address"
                                  value={formData.email}
                                  onChange={handleInputChange}
                              />
                          </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="relative group">
                              <Lock className="absolute top-1/2 -translate-y-1/2 left-4 h-5 w-5 text-white/40 group-focus-within:text-primary-400 transition-colors" />
                              <input
                                  name="password"
                                  type="password"
                                  required
                                  className="block w-full pl-12 pr-6 py-4 glass-input rounded-xl text-sm font-medium"
                                  placeholder="Password"
                                  value={formData.password}
                                  onChange={handleInputChange}
                              />
                          </div>
                          <div className="relative group">
                              <Phone className="absolute top-1/2 -translate-y-1/2 left-4 h-5 w-5 text-white/40 group-focus-within:text-primary-400 transition-colors" />
                              <input
                                  name="phone"
                                  type="tel"
                                  required
                                  className="block w-full pl-12 pr-6 py-4 glass-input rounded-xl text-sm font-medium"
                                  placeholder="Phone Number"
                                  value={formData.phone}
                                  onChange={handleInputChange}
                              />
                          </div>
                      </div>
                      
                      <div className="relative group">
                          <h3 className="absolute top-1/2 -translate-y-1/2 left-4 text-[10px] font-bold text-white/50 select-none">UPI</h3>
                          <input
                              name="upiId"
                              type="text"
                              className="block w-full pl-12 pr-6 py-4 glass-input rounded-xl text-sm font-medium"
                              placeholder="Google Pay / UPI ID (Optional)"
                              value={formData.upiId || ''}
                              onChange={handleInputChange}
                          />
                      </div>

                      <div className="relative group">
                          <MapPin className="absolute top-1/2 -translate-y-1/2 left-4 h-5 w-5 text-white/40 group-focus-within:text-primary-400 transition-colors" />
                          <input
                              name="address.formattedAddress"
                              type="text"
                              required
                              className="block w-full pl-12 pr-6 py-4 glass-input rounded-xl text-sm font-medium"
                              placeholder="Full Address"
                              value={formData.address.formattedAddress}
                              onChange={handleInputChange}
                          />
                      </div>
                  </div>

                  {/* Logistics Specifics */}
                  <AnimatePresence mode="wait">
                      {role === 'collector' && (
                          <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="bg-white/5 rounded-2xl border border-white/10 p-6 space-y-6 overflow-hidden"
                          >
                              <div className="flex items-center gap-2 mb-2">
                                  <Truck className="h-4 w-4 text-primary-400" />
                                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/70">Vehicle Details</span>
                              </div>
                              
                              <div className="flex gap-2">
                                  {['bicycle', 'tricycle', 'electric_van'].map((type) => (
                                      <button
                                          key={type}
                                          type="button"
                                          onClick={() => setFormData(prev => ({ ...prev, collectorDetails: { ...prev.collectorDetails, vehicleType: type }}))}
                                          className={cn(
                                              "flex-1 py-3.5 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all",
                                              formData.collectorDetails.vehicleType === type 
                                                  ? "bg-primary-500 text-white border-primary-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]" 
                                                  : "bg-white/5 text-white/50 border-white/10 hover:bg-white/10 hover:text-white"
                                          )}
                                      >
                                          {type.replace('_', ' ')}
                                      </button>
                                  ))}
                              </div>

                              <div className="relative group">
                                  <Hash className="absolute top-1/2 -translate-y-1/2 left-4 h-5 w-5 text-white/40 group-focus-within:text-primary-400 transition-colors" />
                                  <input
                                      name="collectorDetails.vehicleNumber"
                                      type="text"
                                      required
                                      className="block w-full pl-12 pr-6 py-4 glass-input rounded-xl text-sm font-medium"
                                      placeholder="Vehicle Number / License Plate"
                                      value={formData.collectorDetails.vehicleNumber}
                                      onChange={handleInputChange}
                                  />
                              </div>
                          </motion.div>
                      )}
                  </AnimatePresence>

                  <div className="pt-4">
                      <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full flex justify-center py-4 px-4 bg-primary-500 hover:bg-primary-400 text-white rounded-xl font-bold text-[11px] uppercase tracking-[2px] transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:shadow-[0_0_30px_rgba(34,197,94,0.5)] active:scale-[0.98] items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : (
                              <>Sign Up <ArrowRight className="h-4 w-4 text-white/70" /></>
                          )}
                      </button>
                  </div>

                  <div className="text-center pt-4">
                      <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest leading-loose">
                          By registering, you agree to our <a href="#" className="text-primary-400 hover:text-white transition-colors">Terms of Service</a>
                      </p>
                      <div className="mt-8 pt-6 border-t border-white/10">
                          <p className="text-[11px] font-bold text-white/50 uppercase tracking-widest">
                              Already have an account?{' '}
                              <Link to="/login" className="text-primary-400 hover:text-white transition-colors">
                                  Login here
                              </Link>
                          </p>
                      </div>
                  </div>
              </form>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Register;
