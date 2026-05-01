import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Loader2, ArrowRight, ShieldCheck, Recycle, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import PageWrapper from '../components/PageWrapper';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Clear previous errors
    setIsSubmitting(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        toast.success('Welcome back!');
        navigate('/dashboard');
      } else {
        const errorMessage = result.message || 'Invalid email or password. Please try again.';
        setError(errorMessage);
        console.log('Showing error toast:', errorMessage);
        toast.error(errorMessage, {
          duration: 5000,
          id: 'login-error',
        });
      }
    } catch (err) {
      const errorMessage = 'An unexpected error occurred. Please try again.';
      setError(errorMessage);
      console.log('Showing error toast (catch):', errorMessage);
      toast.error(errorMessage, {
        duration: 5000,
        id: 'login-error-unexpected',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageWrapper bgImage="/assets/images/login_background.png">
      <div className="flex-grow flex items-center justify-center py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full relative z-10"
        >
          <div className="glass-panel p-8 md:p-12 rounded-3xl">
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 bg-primary-500/20 border border-primary-500/30 rounded-2xl flex items-center justify-center mb-8 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                <Recycle className="h-7 w-7 text-primary-400" />
              </div>

              <div className="text-center mb-10">
                <h2 className="text-3xl font-display font-bold text-white tracking-tight">Welcome Back</h2>
                <p className="text-primary-300 font-bold uppercase tracking-[2px] text-[10px] mt-3">Log in to your account</p>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl flex items-start gap-3 text-sm shadow-sm backdrop-blur-md"
                  >
                    <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-500 mt-0.5" />
                    <span className="font-medium leading-relaxed">{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.form
                className="w-full space-y-6"
                onSubmit={handleSubmit}
                animate={error ? { x: [0, -10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.5 }}
              >
                <div className="space-y-4">
                  <div className="relative group">
                    <Mail className={`absolute top-1/2 -translate-y-1/2 left-4 h-5 w-5 transition-colors ${error ? 'text-red-400' : 'text-white/40 group-focus-within:text-primary-400'}`} />
                    <input
                      id="email-address"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      className={`block w-full pl-12 pr-6 py-4 rounded-xl font-medium text-sm text-white outline-none transition-all placeholder:text-white/40 ${error
                          ? 'bg-red-500/5 border border-red-500/40 focus:border-red-500'
                          : 'glass-input'
                        }`}
                      placeholder="Email Address"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                    />
                  </div>
                  <div className="relative group">
                    <Lock className={`absolute top-1/2 -translate-y-1/2 left-4 h-5 w-5 transition-colors ${error ? 'text-red-400' : 'text-white/40 group-focus-within:text-primary-400'}`} />
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                      className={`block w-full pl-12 pr-6 py-4 rounded-xl font-medium text-sm text-white outline-none transition-all placeholder:text-white/40 ${error
                          ? 'bg-red-500/5 border border-red-500/40 focus:border-red-500'
                          : 'glass-input'
                        }`}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex justify-center py-4 px-4 bg-primary-500 hover:bg-primary-400 text-white rounded-xl font-bold text-[11px] uppercase tracking-[2px] transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:shadow-[0_0_30px_rgba(34,197,94,0.5)] active:scale-[0.98] items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : (
                      <>Login <ArrowRight className="h-4 w-4 text-white/70" /></>
                    )}
                  </button>
                </div>

                <div className="text-center pt-6">
                  <p className="text-[11px] font-bold text-white/50 uppercase tracking-widest">
                    New here?{' '}
                    <Link to="/register" className="text-primary-400 hover:text-white transition-colors">
                      Create an account
                    </Link>
                  </p>
                </div>
              </motion.form>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-8 opacity-50">
            <div className="flex items-center gap-2 text-white">
              <ShieldCheck className="h-4 w-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">SSL Secure</span>
            </div>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Login;
