import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Bell, Shield, Globe, Palette } from 'lucide-react';
import { PageTransition } from '../components/common/PageTransition';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { useAppStore } from '../store/useAppStore';
import { translations } from '../utils/translations';

const Settings = () => {
  const { theme, toggleTheme, logout, user, language, setLanguage, login } = useAppStore();
  const navigate = useNavigate();

  const nameParts = user?.name ? user.name.split(' ') : [];
  const initialFirstName = nameParts[0] || '';
  const initialLastName = nameParts.slice(1).join(' ') || '';

  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [email, setEmail] = useState(user?.email || '');
  const [avatarSeed, setAvatarSeed] = useState(user?.name || 'Felix');

  // Update inputs if the user changes (e.g. on login state change)
  useEffect(() => {
    if (user) {
      const parts = user.name ? user.name.split(' ') : [];
      setFirstName(parts[0] || '');
      setLastName(parts.slice(1).join(' ') || '');
      setEmail(user.email || '');
      setAvatarSeed(user.name || 'Felix');
    }
  }, [user]);

  const t = (key) => translations[language]?.[key] || translations['EN']?.[key] || key;

  const handleRandomizeAvatar = () => {
    const seeds = ['Felix', 'Aneka', 'Jack', 'Luna', 'Max', 'Oliver', 'Buster', 'Coco', 'Shadow', 'Sasha'];
    const randomSeed = seeds[Math.floor(Math.random() * seeds.length)] + Math.floor(Math.random() * 100);
    setAvatarSeed(randomSeed);
  };

  const handleSaveChanges = () => {
    if (user) {
      login({
        ...user,
        name: `${firstName} ${lastName}`.trim(),
        email: email,
      });
      alert(language === 'HI' ? 'सेटिंग्स सफलतापूर्वक सहेजी गईं!' : language === 'ES' ? '¡Configuración guardada con éxito!' : 'Settings saved successfully!');
    }
  };

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('settings')}</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your farm profile and app preferences.</p>
        </div>

        <GlassCard className="p-8">
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-gray-100 dark:border-white/10 mb-6">
            <img 
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}&backgroundColor=b6e3f4`} 
              alt="Profile" 
              className="w-20 h-20 rounded-full border-4 border-leaf-green bg-white shadow-md shrink-0" 
            />
            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name || t('guestUser')}</h2>
              <p className="text-gray-500 mb-2">{user?.email || 'guest@cropsense.ai'}</p>
              <div className="flex gap-2 justify-center sm:justify-start">
                <Button variant="secondary" size="sm" onClick={handleRandomizeAvatar}>{t('changeAvatar')}</Button>
                <Button 
                  variant="danger" 
                  size="sm"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                >
                  {t('logout')}
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <section>
              <h3 className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-white mb-4">
                <User className="w-5 h-5 text-leaf-green" /> {t('profileDetails')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">{t('firstName')}</span>
                  <input 
                    type="text" 
                    placeholder={t('firstName')} 
                    value={firstName} 
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl outline-none text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green" 
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">{t('lastName')}</span>
                  <input 
                    type="text" 
                    placeholder={t('lastName')} 
                    value={lastName} 
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl outline-none text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green" 
                  />
                </div>
                <div className="col-span-1 sm:col-span-2 space-y-1">
                  <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">{t('email')}</span>
                  <input 
                    type="email" 
                    placeholder={t('email')} 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl outline-none text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green" 
                  />
                </div>
                {(user?.farmerId || user?.farmer_id) && (
                  <div className="col-span-1 sm:col-span-2 space-y-1">
                    <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">{t('farmerIdLabel')}</span>
                    <input 
                      type="text" 
                      readOnly 
                      value={user.farmerId || user.farmer_id} 
                      className="w-full px-4 py-2.5 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl outline-none text-gray-500 dark:text-gray-400 cursor-not-allowed font-mono" 
                    />
                  </div>
                )}
              </div>
            </section>

            <section>
              <h3 className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-white mb-4">
                <Palette className="w-5 h-5 text-leaf-green" /> {t('appearance')}
              </h3>
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">{t('darkMode')}</h4>
                  <p className="text-sm text-gray-500">{t('toggleThemeDesc')}</p>
                </div>
                <button 
                  onClick={toggleTheme}
                  className={`w-14 h-7 rounded-full transition-colors relative ${theme === 'dark' ? 'bg-leaf-green' : 'bg-gray-300'}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-transform ${theme === 'dark' ? 'translate-x-8' : 'translate-x-1'}`} />
                </button>
              </div>
            </section>

            <section>
              <h3 className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-white mb-4">
                <Bell className="w-5 h-5 text-leaf-green" /> {t('notifications')}
              </h3>
              <div className="space-y-3">
                {['AI Analysis Alerts', 'Weather Warnings', 'Marketplace Updates'].map((item, i) => (
                  <label key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5 cursor-pointer">
                    <span className="font-medium text-gray-900 dark:text-white">{item}</span>
                    <input type="checkbox" defaultChecked className="w-5 h-5 text-leaf-green rounded focus:ring-leaf-green" />
                  </label>
                ))}
              </div>
            </section>

            <section>
              <h3 className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-white mb-4">
                <Globe className="w-5 h-5 text-leaf-green" /> {t('regionalSettings')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl outline-none text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green"
                >
                  <option value="EN" className="text-black">English (US)</option>
                  <option value="ES" className="text-black">Español</option>
                  <option value="HI" className="text-black">हिन्दी</option>
                  <option value="TE" className="text-black">తెలుగు (Telugu)</option>
                  <option value="TA" className="text-black">தமிழ் (Tamil)</option>
                  <option value="BN" className="text-black">বাংলা (Bengali)</option>
                  <option value="MR" className="text-black">मराठी (Marathi)</option>
                  <option value="GU" className="text-black">ગુજરાતી (Gujarati)</option>
                </select>
                <select className="w-full px-4 py-2.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl outline-none text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green">
                  <option className="text-black">Metric (Celsius, kg)</option>
                  <option className="text-black">Imperial (Fahrenheit, lbs)</option>
                </select>
              </div>
            </section>

            <div className="pt-6 flex justify-end gap-4 border-t border-gray-100 dark:border-white/10">
              <Button variant="secondary" onClick={() => navigate(-1)}>{t('cancel')}</Button>
              <Button onClick={handleSaveChanges}>{t('saveChanges')}</Button>
            </div>
          </div>
        </GlassCard>
      </div>
    </PageTransition>
  );
};

export default Settings;
