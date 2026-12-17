import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Loader2, Leaf, Globe, Moon, Sun, User, UserCheck, ShieldCheck, AlertCircle, Sprout } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components/common/Button';
import { api } from '../utils/api';
import { translations } from '../utils/translations';

const Login = () => {
  const navigate = useNavigate();
  const { login, theme, toggleTheme, language, setLanguage } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [regSuccess, setRegSuccess] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  
  // Form States
  const [identifier, setIdentifier] = useState(''); // Email or Farmer ID
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  // 3D Card Tilt States
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const t = (key) => translations[language]?.[key] || translations['EN']?.[key] || key;

  const handleMouseMove = (e) => {
    const card = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - card.left - card.width / 2;
    const y = e.clientY - card.top - card.height / 2;
    // Limit rotation to max 12 degrees
    const rX = -(y / card.height) * 24;
    const rY = (x / card.width) * 24;
    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.login(identifier, password);
      setIsLoading(false);
      if (res && res.success) {
        login(res.user);
        navigate('/');
      } else {
        setErrorMsg(res?.error || t('invalidCredentials'));
      }
    } catch (err) {
      setIsLoading(false);
      setErrorMsg('Connection error. Please check if Flask server is running.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.register(fullName, email, password);
      setIsLoading(false);
      if (res && res.success) {
        setRegSuccess(res.farmerId);
        setIdentifier(res.farmerId);
        // Clear registration fields
        setFullName('');
        setEmail('');
        setPassword('');
      } else {
        setErrorMsg(res?.error || 'Registration failed');
      }
    } catch (err) {
      setIsLoading(false);
      setErrorMsg('Connection error. Please check if Flask server is running.');
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-dark-bg">
      {/* Cinematic Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/generated_login_bg.png" 
          alt="Agriculture Background" 
          className="w-full h-full object-cover opacity-40 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-dark-bg/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-leaf-green/20 to-transparent" />
      </div>

      {/* Floating Leaves & Particles */}
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-3 h-3 rounded-full bg-light-green/25 blur-sm"
          animate={{
            y: [-20, -1000],
            x: Math.random() * 120 - 60,
            opacity: [0, 0.8, 0],
            scale: [0.5, 1.2, 0.5],
          }}
          transition={{
            duration: Math.random() * 8 + 12,
            repeat: Infinity,
            ease: "linear",
            delay: Math.random() * 4,
          }}
          style={{
            left: `${Math.random() * 100}%`,
            bottom: '-10%',
          }}
        />
      ))}

      {/* Top Navbar Menu */}
      <header className="absolute top-0 inset-x-0 h-20 bg-white/50 dark:bg-dark-bg/50 backdrop-blur-xl border-b border-gray-200/50 dark:border-white/5 flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-leaf-green to-light-green flex items-center justify-center shadow-lg shrink-0">
            <Sprout className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-950 dark:text-white">CropSense AI</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100/80 dark:bg-white/5 backdrop-blur-md rounded-full text-sm border border-gray-200/50 dark:border-white/5">
            <Globe className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent border-none outline-none text-gray-700 dark:text-gray-300 cursor-pointer text-sm font-semibold"
            >
              <option value="EN" className="text-black">English</option>
              <option value="ES" className="text-black">Español</option>
              <option value="HI" className="text-black">हिंदी</option>
              <option value="TE" className="text-black">తెలుగు</option>
              <option value="TA" className="text-black">தமிழ்</option>
              <option value="BN" className="text-black">বাংলা</option>
              <option value="MR" className="text-black">मराठी</option>
              <option value="GU" className="text-black">ગુજરાતી</option>
              <option value="KN" className="text-black">ಕನ್ನಡ</option>
            </select>
          </div>
          <button 
            onClick={toggleTheme}
            className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors relative text-gray-600 dark:text-gray-300"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
              <Moon className="w-5 h-5 text-gray-650" />
            )}
          </button>
        </div>
      </header>

      {/* 3D Glassmorphism Login/Register Card */}
      <motion.div 
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={{ 
          rotateX, 
          rotateY,
          z: rotateX !== 0 ? 15 : 0
        }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
        className="relative z-10 w-full max-w-md p-8 sm:p-10 bg-white/10 dark:bg-black/40 backdrop-blur-2xl rounded-3xl border border-white/20 shadow-[0_0_40px_rgba(46,125,50,0.3)] overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-leaf-green to-light-green" />

        <div className="flex flex-col items-center mb-6" style={{ transform: 'translateZ(30px)' }}>
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-leaf-green to-light-green flex items-center justify-center shadow-lg mb-4 shadow-leaf-green/50">
            <Leaf className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">CropSense AI</h1>
          <p className="text-sm text-gray-300 text-center">Smart Farming Powered by Artificial Intelligence</p>
        </div>

        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-3.5 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center gap-2.5 text-red-200 text-sm"
            style={{ transform: 'translateZ(20px)' }}
          >
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {regSuccess ? (
            <motion.div
              key="reg-success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center py-6 space-y-4"
              style={{ transform: 'translateZ(20px)' }}
            >
              <div className="w-16 h-16 bg-leaf-green/20 rounded-full flex items-center justify-center mx-auto mb-2 text-leaf-green border border-leaf-green/30">
                <UserCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white">{t('registrationSuccess')}</h3>
              <p className="text-sm text-gray-300">
                {t('registrationSuccessDesc')}
              </p>
              <div className="bg-white/5 border border-white/10 py-3 px-4 rounded-xl font-mono text-2xl text-light-green font-bold tracking-wider">
                {regSuccess}
              </div>
              <Button 
                onClick={() => {
                  setRegSuccess(null);
                  setIsRegistering(false);
                  setErrorMsg(null);
                }}
                className="w-full mt-4"
              >
                {t('proceedToLogin')}
              </Button>
            </motion.div>
          ) : isRegistering ? (
            <motion.form 
              key="register-form"
              onSubmit={handleRegister} 
              className="space-y-4"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              style={{ transform: 'translateZ(20px)' }}
            >
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-200 ml-1">{t('fullNameLabel')}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-leaf-green focus:border-transparent transition-all"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-200 ml-1">{t('email')}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-leaf-green focus:border-transparent transition-all"
                    placeholder="farmer@gmail.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-200 ml-1">{t('passwordLabel')}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-leaf-green focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full py-3.5 text-lg mt-4 group"
                isLoading={isLoading}
              >
                {isLoading ? t('generatingFarmerId') : t('registerFarmBtn')}
              </Button>

              <p className="text-center text-sm text-gray-400 mt-4">
                {t('alreadyRegistered')}{' '}
                <button 
                  type="button" 
                  onClick={() => {
                    setIsRegistering(false);
                    setErrorMsg(null);
                  }} 
                  className="text-light-green font-medium hover:underline focus:outline-none"
                >
                  {t('signIn')}
                </button>
              </p>
            </motion.form>
          ) : (
            <motion.form 
              key="login-form"
              onSubmit={handleLogin} 
              className="space-y-5"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              style={{ transform: 'translateZ(20px)' }}
            >
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-200 ml-1">{t('gmailOrFarmerId')}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-leaf-green focus:border-transparent transition-all"
                    placeholder="farmer@gmail.com or CS-12345"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-sm font-medium text-gray-200">{t('passwordLabel')}</label>
                  <a href="#" className="text-xs text-light-green hover:underline">{t('forgotPassword')}</a>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-leaf-green focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full py-3.5 text-lg mt-4 group"
                isLoading={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" /> {t('authenticating')}
                  </span>
                ) : t('signIn')}
              </Button>

              <p className="text-center text-sm text-gray-400 mt-6">
                {t('dontHaveAccount')}{' '}
                <button 
                  type="button" 
                  onClick={() => {
                    setIsRegistering(true);
                    setErrorMsg(null);
                  }} 
                  className="text-light-green font-medium hover:underline focus:outline-none"
                >
                  {t('registerFarm')}
                </button>
              </p>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Bottom Wave Effect */}
      <div className="absolute bottom-0 w-full overflow-hidden leading-[0] z-0 opacity-20">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-[100px] fill-leaf-green">
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
        </svg>
      </div>
    </div>
  );
};

export default Login;
