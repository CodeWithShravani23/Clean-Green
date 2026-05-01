import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, LogOut, User, Recycle, LayoutDashboard, IndianRupee, ShieldCheck, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMenu = () => setIsOpen(!isOpen);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest('nav')) {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isOpen]);

  const navLinkClass = (isActive) => cn(
    "px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 relative",
    isActive 
      ? "bg-primary-500 text-white shadow-lg shadow-primary-500/30" 
      : "text-white/70 hover:text-white hover:bg-white/10"
  );

  return (
    <nav className={cn(
      "fixed top-0 left-0 w-full z-50 transition-all duration-500 border-b",
      scrolled ? "bg-slate-950/60 backdrop-blur-xl border-white/10 py-3 shadow-glass" : "bg-transparent border-transparent py-5"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2.5 group">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:shadow-primary-500/40 group-hover:scale-105 transition-all duration-300">
                <Recycle className="h-6 w-6 text-white group-hover:rotate-12 transition-transform duration-300" />
              </div>
              <span className="font-display font-bold text-xl tracking-wide text-white group-hover:text-primary-400 transition-colors duration-300">CleanLink</span>
            </Link>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex md:items-center md:space-x-2">
            {user ? (
              <div className="flex items-center bg-white/5 backdrop-blur-md border border-white/10 rounded-full p-1 shadow-glass mr-4">
                <Link 
                    to="/dashboard" 
                    title="Dashboard"
                    className={navLinkClass(location.pathname === '/dashboard')}
                >
                  <div className="flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </div>
                </Link>

                <Link 
                    to="/rates" 
                    title="Rates"
                    className={navLinkClass(location.pathname === '/rates')}
                >
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4" />
                    <span>Rates</span>
                  </div>
                </Link>

                {user.role === 'admin' && (
                    <Link 
                        to="/admin" 
                        title="Admin Panel"
                        className={navLinkClass(location.pathname === '/admin')}
                    >
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4" />
                          <span>Admin</span>
                        </div>
                    </Link>
                )}
              </div>
            ) : null}
            
            <div className="flex items-center space-x-3">
              {user ? (
                <>
                  <Link 
                      to="/profile" 
                      title="Profile"
                      className="flex items-center gap-2.5 pl-2 pr-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all duration-300 group/profile backdrop-blur-md"
                  >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400/20 to-primary-500/20 flex items-center justify-center border border-primary-500/30 group-hover/profile:border-primary-400 transition-all duration-300">
                         {user.profilePicture ? (
                           <img src={user.profilePicture} alt={user.name} className="w-full h-full rounded-full object-cover" />
                         ) : (
                           <User className="h-4 w-4 text-primary-400" />
                         )}
                      </div>
                      <span className="text-sm font-medium text-white/90 group-hover/profile:text-white transition-colors truncate max-w-[120px]">{user.name?.split(' ')[0] || 'User'}</span>
                  </Link>
                  <button
                      onClick={handleLogout}
                      title="Logout"
                      className="p-2.5 text-white/50 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-all backdrop-blur-md border border-transparent hover:border-red-500/20"
                  >
                      <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <>
                  {location.pathname === '/' && (
                    <div className="flex items-center space-x-1 mr-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-full p-1 shadow-glass">
                        <a href="#features" className={navLinkClass(false)}>
                            Features
                        </a>
                        <a href="#benefits" className={navLinkClass(false)}>
                            Benefits
                        </a>
                        <a href="#market-rates" className={navLinkClass(false)}>
                            Rates
                        </a>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <Link to="/login" className="px-5 py-2.5 text-sm font-medium text-white/80 hover:text-white transition-colors">
                      Log in
                    </Link>
                    <Link to="/register" className="px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-primary-500 hover:bg-primary-400 shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 hover:-translate-y-0.5 transition-all duration-300">
                      Get Started
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2.5 rounded-xl text-white/80 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 focus:outline-none transition-all backdrop-blur-md"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="block h-5 w-5" /> : <Menu className="block h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="md:hidden absolute top-full left-4 right-4 mt-2 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-premium overflow-hidden origin-top"
          >
          <div className="p-4 space-y-2">
            {user ? (
              <>
                <Link 
                  to="/dashboard" 
                  onClick={toggleMenu} 
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                    location.pathname === '/dashboard'
                      ? "text-white bg-primary-500"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  )}
                >
                  <LayoutDashboard className="h-5 w-5" /> Dashboard
                </Link>

                <Link 
                  to="/rates" 
                  onClick={toggleMenu} 
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                    location.pathname === '/rates'
                      ? "text-white bg-primary-500"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  )}
                >
                  <IndianRupee className="h-5 w-5" /> Rates
                </Link>
                <Link 
                  to="/profile" 
                  onClick={toggleMenu} 
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-all"
                >
                  <User className="h-5 w-5" /> Profile
                </Link>
                <div className="mt-4 pt-4 border-t border-white/10">
                    <button
                        onClick={() => {
                            handleLogout();
                            toggleMenu();
                        }}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-all border border-red-500/20"
                    >
                        <LogOut className="h-5 w-5" /> Logout
                    </button>
                </div>
              </>
            ) : (
              <div className="space-y-2">
                {location.pathname === '/' && (
                    <div className="bg-white/5 rounded-xl p-2 space-y-1 mb-4 border border-white/5">
                        <a href="#features" onClick={toggleMenu} className="block px-4 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-all">
                            Features
                        </a>
                        <a href="#benefits" onClick={toggleMenu} className="block px-4 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-all">
                            Benefits
                        </a>
                        <a href="#market-rates" onClick={toggleMenu} className="block px-4 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-all">
                            Rates
                        </a>
                    </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/login" onClick={toggleMenu} className="flex justify-center items-center px-4 py-3 rounded-xl text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/10 transition-all">
                    Log in
                  </Link>
                  <Link to="/register" onClick={toggleMenu} className="flex justify-center items-center px-4 py-3 rounded-xl text-sm font-semibold text-white bg-primary-500 hover:bg-primary-400 shadow-lg shadow-primary-500/30 transition-all">
                    Get Started
                  </Link>
                </div>
              </div>
            )}
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
