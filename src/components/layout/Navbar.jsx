import React from 'react';
import { Search, Bell, Sun, Moon, Menu, Globe, Loader2, Check, X, AlertTriangle, Info } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';

export const Navbar = () => {
  const { 
    toggleSidebar, 
    theme, 
    toggleTheme, 
    language, 
    setLanguage, 
    alerts, 
    markAlertsAsRead, 
    dismissAlert 
  } = useAppStore();
  
  const [isSearching, setIsSearching] = React.useState(false);
  const [showNotifications, setShowNotifications] = React.useState(false);

  const unreadCount = alerts.filter(a => !a.read).length;

  return (
    <header className="h-20 bg-white/50 dark:bg-dark-bg/50 backdrop-blur-xl border-b border-gray-200/50 dark:border-white/5 flex items-center justify-between px-6 z-10 sticky top-0">
      {/* Click outside overlay to close notifications */}
      {showNotifications && (
        <div 
          className="fixed inset-0 z-40 bg-transparent" 
          onClick={() => setShowNotifications(false)} 
        />
      )}

      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors"
        >
          <Menu className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>

        <div className="relative group hidden md:block">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400 group-focus-within:text-leaf-green transition-colors" />
          </div>
          <input
            type="text"
            className="block w-96 pl-10 pr-10 py-2.5 border border-gray-200 dark:border-white/10 rounded-full bg-gray-50/50 dark:bg-black/20 text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green focus:border-transparent transition-all outline-none"
            placeholder="Search AI Diagnostics, Tools, Market..."
            onChange={(e) => setIsSearching(e.target.value.length > 0)}
          />
          {isSearching && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <Loader2 className="h-4 w-4 text-leaf-green animate-spin" />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 relative">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-white/5 rounded-full text-sm">
          <Globe className="w-4 h-4 text-gray-500" />
            <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-transparent border-none outline-none text-gray-700 dark:text-gray-300 cursor-pointer text-sm"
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
          className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors relative"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-yellow-400" />
          ) : (
            <Moon className="w-5 h-5 text-gray-600" />
          )}
        </button>

        {/* Notifications Bell Button */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors relative z-50 animate-fade-in"
          >
            <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse border-2 border-white dark:border-dark-bg"></span>
            )}
          </button>

          {/* Notifications Dropdown */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-3 w-80 bg-white dark:bg-[#121e15] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl z-50 overflow-hidden"
              >
                <div className="p-4 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-gray-900 dark:text-white text-sm">Farm Alerts</h4>
                    {unreadCount > 0 && (
                      <span className="text-[10px] bg-red-500 text-white font-bold px-2 py-0.5 rounded-full">
                        {unreadCount} New
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAlertsAsRead}
                      className="text-xs text-leaf-green hover:text-light-green font-semibold flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 dark:divide-white/5">
                  {alerts.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400 text-xs">
                      <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
                      No alerts recorded.
                    </div>
                  ) : (
                    alerts.map((alert) => {
                      const isUnread = !alert.read;
                      const isDanger = alert.severity === 'danger';
                      const isWarning = alert.severity === 'warning';
                      
                      let alertColor = "text-blue-500 bg-blue-100 dark:bg-blue-900/30";
                      if (isDanger) alertColor = "text-rose-500 bg-rose-100 dark:bg-rose-900/30";
                      else if (isWarning) alertColor = "text-amber-500 bg-amber-100 dark:bg-amber-900/30";

                      return (
                        <div 
                          key={alert.id} 
                          className={`p-3 flex gap-3 text-left transition-colors relative group ${
                            isUnread 
                              ? 'bg-leaf-green/5 dark:bg-leaf-green/10' 
                              : 'hover:bg-gray-50 dark:hover:bg-white/5'
                          }`}
                        >
                          <div className={`p-2 rounded-xl shrink-0 h-9 w-9 flex items-center justify-center ${alertColor}`}>
                            {isWarning || isDanger ? (
                              <AlertTriangle className="w-4.5 h-4.5" />
                            ) : (
                              <Info className="w-4.5 h-4.5" />
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0 pr-4">
                            <div className="flex justify-between items-baseline">
                              <span className="text-xs font-bold text-gray-900 dark:text-white truncate">
                                {alert.title}
                              </span>
                              {alert.zone && (
                                <span className="text-[9px] font-bold text-gray-400 uppercase">
                                  {alert.zone}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-0.5 leading-relaxed">
                              {alert.message}
                            </p>
                            <span className="text-[9px] text-gray-400 dark:text-gray-500 mt-1 block">
                              {alert.time}
                            </span>
                          </div>

                          <button 
                            onClick={() => dismissAlert(alert.id)}
                            className="absolute right-2 top-2 p-1 text-gray-450 hover:text-gray-600 dark:hover:text-gray-200 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Dismiss Alert"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="h-8 w-px bg-gray-200 dark:bg-white/10 mx-2"></div>

        <button className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-leaf-green to-wheat-yellow p-[2px]">
            <img 
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=b6e3f4" 
              alt="User" 
              className="w-full h-full rounded-full border-2 border-white dark:border-dark-bg bg-white"
            />
          </div>
        </button>
      </div>
    </header>
  );
};
