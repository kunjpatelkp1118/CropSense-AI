import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  BrainCircuit, 
  Sprout, 
  Store, 
  BarChart3, 
  WifiOff, 
  Settings,
  ChevronDown,
  Camera,
  Video,
  Leaf,
  FlaskConical,
  Timer,
  ShoppingBag,
  ShoppingCart,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../utils/cn';
import { translations } from '../../utils/translations';

const NavItem = ({ icon: Icon, label, to, isExpanded, hasSubmenu, subitems }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (hasSubmenu) {
    return (
      <div className="mb-2">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-leaf-green/10 dark:hover:bg-white/5 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <Icon className="w-5 h-5 text-leaf-green dark:text-light-green group-hover:scale-110 transition-transform" />
            {isExpanded && <span className="font-medium text-gray-700 dark:text-gray-200">{label}</span>}
          </div>
          {isExpanded && (
            <ChevronDown className={cn("w-4 h-4 text-gray-500 transition-transform", isOpen && "rotate-180")} />
          )}
        </button>
        <AnimatePresence>
          {isOpen && isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden ml-9 mt-1 flex flex-col gap-1"
            >
              {subitems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2 p-2 rounded-lg text-sm transition-colors",
                      isActive 
                        ? "text-leaf-green dark:text-light-green bg-leaf-green/10 font-semibold" 
                        : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                    )
                  }
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-3 p-3 rounded-xl transition-all group mb-2 relative overflow-hidden",
          isActive 
            ? "bg-leaf-green text-white shadow-lg shadow-leaf-green/30" 
            : "hover:bg-leaf-green/10 dark:hover:bg-white/5 text-gray-700 dark:text-gray-200"
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.div
              layoutId="active-nav"
              className="absolute inset-0 bg-leaf-green z-0"
              initial={false}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
          )}
          <Icon className={cn("w-5 h-5 relative z-10 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-leaf-green dark:text-light-green")} />
          {isExpanded && <span className="font-medium relative z-10">{label}</span>}
        </>
      )}
    </NavLink>
  );
};

export const Sidebar = () => {
  const { sidebarOpen, user, logout, language, setLanguage } = useAppStore();
  const isAdmin = user?.role === 'admin';

  const t = (key) => {
    return translations[language]?.[key] || translations['EN']?.[key] || key;
  };

  const menuItems = [
    { icon: LayoutDashboard, label: t('dashboardOverview'), to: '/' },
    {
      icon: BrainCircuit,
      label: t('aiDiagnostics'),
      hasSubmenu: true,
      subitems: [
        { icon: Camera, label: t('imageAnalysis'), to: '/analysis/image' },
        { icon: Video, label: t('videoAnalysis'), to: '/analysis/video' },
      ]
    },
    {
      icon: Sprout,
      label: t('smartFarming'),
      hasSubmenu: true,
      subitems: [
        { icon: Leaf, label: t('cropRecommendation'), to: '/tools/recommendation' },
        { icon: FlaskConical, label: t('fertilizerEstimator'), to: '/tools/fertilizer' },
        { icon: Timer, label: t('harvestCountdown'), to: '/tools/harvest' },
      ]
    },
    { icon: Store, label: t('marketplace'), to: '/marketplace/shop' },
    { icon: ShoppingBag, label: t('myOrders'), to: '/marketplace/orders' },
    { icon: BarChart3, label: t('analyticsReports'), to: '/analytics' },
    { icon: WifiOff, label: t('offlineAssistance'), to: '/offline' },
    { icon: Settings, label: t('settings'), to: '/settings' },
  ];

  if (isAdmin) {
    menuItems.push({ icon: ShieldCheck, label: t('adminControl'), to: '/admin' });
  }

  // Real-time clock hook
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return t('goodMorning');
    if (hour < 18) return t('goodAfternoon');
    return t('goodEvening');
  };

  const formattedTime = currentTime.toLocaleTimeString(language === 'HI' ? 'hi-IN' : language === 'ES' ? 'es-ES' : 'en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    hour12: true 
  });
  
  const formattedDate = currentTime.toLocaleDateString(language === 'HI' ? 'hi-IN' : language === 'ES' ? 'es-ES' : 'en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 280 : 80 }}
      className="h-screen bg-white dark:bg-dark-card border-r border-gray-100 dark:border-white/5 flex flex-col premium-shadow z-20 shrink-0"
    >
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-leaf-green to-light-green flex items-center justify-center shadow-lg shrink-0">
          <Sprout className="w-6 h-6 text-white" />
        </div>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="whitespace-nowrap overflow-hidden">
            <h1 className="text-xl font-bold text-gradient">CropSense AI</h1>
          </motion.div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 scrollbar-hide">
        {menuItems.map((item, idx) => (
          <NavItem key={idx} {...item} isExpanded={sidebarOpen} />
        ))}
      </div>

      {/* Sidebar Footer with Greeting & Clock */}
      <div className="p-4 border-t border-gray-100 dark:border-white/5 space-y-3">
        {sidebarOpen && (
          <div className="bg-gray-50/50 dark:bg-white/5 p-3 rounded-2xl border border-gray-100 dark:border-white/5 space-y-2.5">
            {/* Greeting */}
            <div className="text-xs text-gray-500 dark:text-gray-400 font-semibold leading-tight">
              {getGreeting()}, <span className="text-leaf-green dark:text-light-green font-bold">{user?.name || t('farmer')}</span>
            </div>
            
            {/* Clock */}
            <div className="font-mono text-sm font-bold text-gray-700 dark:text-gray-300 leading-none">
              {formattedTime}
            </div>
            <div className="text-[10px] text-gray-400 dark:text-gray-500 leading-none">
              {formattedDate}
            </div>
          </div>
        )}

        <button
          onClick={() => {
            logout();
            window.location.href = '/login';
          }}
          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 hover:text-red-600 transition-colors group justify-center sidebarOpen:justify-start"
        >
          <LogOut className="w-5 h-5 text-red-500 group-hover:scale-110 transition-transform shrink-0" />
          {sidebarOpen && <span className="font-semibold text-sm">{t('logout')}</span>}
        </button>
      </div>
    </motion.aside>
  );
};
