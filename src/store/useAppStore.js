import { create } from 'zustand';

// Safely parse JSON from localStorage
const getStoredItem = (key, defaultValue) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

const setStoredItem = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key} to localStorage:`, e);
  }
};

// Safely parse JSON from sessionStorage
const getSessionItem = (key, defaultValue) => {
  try {
    const val = sessionStorage.getItem(key);
    return val ? JSON.parse(val) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

const setSessionItem = (key, value) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key} to sessionStorage:`, e);
  }
};

// Clean up any stale localStorage user sessions to prevent routing conflicts
try {
  localStorage.removeItem('cropsense_user');
} catch (e) {}

export const useAppStore = create((set) => ({
  theme: getStoredItem('cropsense_theme', 'light'),
  toggleTheme: () => set((state) => {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    setStoredItem('cropsense_theme', newTheme);
    return { theme: newTheme };
  }),
  
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  
  isOffline: false,
  setOfflineStatus: (status) => set({ isOffline: status }),

  language: getStoredItem('cropsense_language', 'EN'),
  setLanguage: (lang) => set(() => {
    setStoredItem('cropsense_language', lang);
    return { language: lang };
  }),

  user: getSessionItem('cropsense_user', null),
  login: (userData) => set(() => {
    setSessionItem('cropsense_user', userData);
    return { user: userData };
  }),
  logout: () => set(() => {
    try {
      sessionStorage.removeItem('cropsense_user');
    } catch (e) {}
    return { user: null };
  }),

  cart: getStoredItem('cropsense_cart', []),
  addToCart: (item) => set((state) => {
    const existingIndex = state.cart.findIndex(i => i.id === item.id);
    let newCart;
    if (existingIndex > -1) {
      newCart = state.cart.map((i, idx) => 
        idx === existingIndex 
          ? { ...i, quantity: (i.quantity || 1) + 1 } 
          : i
      );
    } else {
      newCart = [...state.cart, { ...item, quantity: 1 }];
    }
    setStoredItem('cropsense_cart', newCart);
    return { cart: newCart };
  }),
  
  removeFromCart: (itemId) => set((state) => {
    const newCart = state.cart.filter(i => i.id !== itemId);
    setStoredItem('cropsense_cart', newCart);
    return { cart: newCart };
  }),

  updateCartQuantity: (itemId, qty) => set((state) => {
    const newCart = qty <= 0 
      ? state.cart.filter(i => i.id !== itemId)
      : state.cart.map(i => i.id === itemId ? { ...i, quantity: qty } : i);
    setStoredItem('cropsense_cart', newCart);
    return { cart: newCart };
  }),

  clearCart: () => {
    localStorage.removeItem('cropsense_cart');
    set({ cart: [] });
  },

  // Interactive Farm Zones State
  zoneStatus: getStoredItem('cropsense_zones', {
    'Zone A': { id: 'Zone A', name: 'West Wheat Field', crop: 'Wheat', status: 'healthy', disease: 'None', moisture: 44.5, temp: 22.4, ph: 6.5, lastScan: 'May 28, 2026', remedy: 'None required.' },
    'Zone B': { id: 'Zone B', name: 'North Tomato Patch', crop: 'Tomato', status: 'warning', disease: 'Early Blight (Alternaria)', moisture: 42.1, temp: 24.1, ph: 6.2, lastScan: 'Jun 02, 2026', remedy: 'Spray copper-based fungicide. Prune lower foliage.' },
    'Zone C': { id: 'Zone C', name: 'East Corn Rows', crop: 'Corn', status: 'warning', disease: 'Low Soil Moisture', moisture: 28.5, temp: 25.3, ph: 6.7, lastScan: 'May 31, 2026', remedy: 'Irrigate immediately. Boost soil organic humates.' },
    'Zone D': { id: 'Zone D', name: 'South Rice Basin', crop: 'Rice', status: 'healthy', disease: 'None', moisture: 45.2, temp: 22.1, ph: 6.4, lastScan: 'May 25, 2026', remedy: 'None required.' }
  }),

  updateZoneHealth: (zoneId, status, disease, remedy) => set((state) => {
    const todayStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const updatedZone = {
      ...state.zoneStatus[zoneId],
      status,
      disease: disease || 'None',
      remedy: remedy || 'None required.',
      lastScan: todayStr
    };
    const newZones = { ...state.zoneStatus, [zoneId]: updatedZone };
    setStoredItem('cropsense_zones', newZones);
    return { zoneStatus: newZones };
  }),

  // Predictions History
  predictions: getStoredItem('cropsense_predictions', [
    { id: 'p1', date: 'Jun 02, 2026', zone: 'Zone B', crop: 'Tomato', type: 'Image', finding: 'Early Blight (Alternaria)', acc: '98%', status: 'warning' },
    { id: 'p2', date: 'May 31, 2026', zone: 'Zone C', crop: 'Corn', type: 'Video', finding: 'Low Soil Moisture', acc: '92%', status: 'warning' },
    { id: 'p3', date: 'May 28, 2026', zone: 'Zone A', crop: 'Wheat', type: 'Image', finding: 'Leaf Rust (Puccinia)', acc: '95%', status: 'danger' },
    { id: 'p4', date: 'May 25, 2026', zone: 'Zone D', crop: 'Rice', type: 'Image', finding: 'Healthy Leaf Tissue', acc: '99%', status: 'healthy' }
  ]),

  addPrediction: (prediction) => set((state) => {
    const todayStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const newPrediction = {
      id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date: todayStr,
      ...prediction
    };
    const newPredictions = [newPrediction, ...state.predictions];
    setStoredItem('cropsense_predictions', newPredictions);

    // Automatically update the respective Zone status based on the diagnostic prediction findings
    const zoneId = prediction.zone || 'Zone A';
    const isCrop = prediction.is_crop !== false;
    let status = 'healthy';
    let disease = 'None';
    let remedy = 'None required.';

    if (isCrop && prediction.finding && !prediction.finding.toLowerCase().includes('healthy')) {
      status = prediction.status || 'warning';
      disease = prediction.finding;
      remedy = prediction.remedy || 'Apply appropriate agricultural spray.';
    }

    const updatedZone = {
      ...state.zoneStatus[zoneId],
      status,
      disease,
      remedy,
      lastScan: todayStr
    };
    const newZones = { ...state.zoneStatus, [zoneId]: updatedZone };
    setStoredItem('cropsense_zones', newZones);

    // Add alert notification for warnings/dangers
    if (status !== 'healthy') {
      const newAlert = {
        id: `a-${Date.now()}`,
        zone: zoneId,
        title: `${disease} Detected`,
        message: `${disease} spotted in ${zoneId}. Remedial action required.`,
        severity: status,
        time: 'Just now',
        read: false
      };
      const newAlerts = [newAlert, ...state.alerts];
      setStoredItem('cropsense_alerts', newAlerts);
      return { predictions: newPredictions, zoneStatus: newZones, alerts: newAlerts };
    }

    return { predictions: newPredictions, zoneStatus: newZones };
  }),

  // Simulated alerts
  alerts: getStoredItem('cropsense_alerts', [
    { id: 'a1', zone: 'Zone B', title: 'Early Blight Alert', message: 'Early Blight identified in Zone B. Recommended product: Copper Early Blight spray.', severity: 'warning', time: '5 mins ago', read: false },
    { id: 'a2', zone: 'Zone C', title: 'Critical Moisture Level', message: 'Soil moisture fell to 28% in Zone C. Trigger irrigation systems.', severity: 'warning', time: '2 hours ago', read: false },
    { id: 'a3', zone: 'Zone A', title: 'Fertilizer Reminder', message: 'Nitrogen levels lower than ideal in Zone A. Nitrogen fertilizer dressing advised.', severity: 'info', time: '1 day ago', read: true },
    { id: 'a4', zone: 'Zone B', title: 'Climate Spore Warning', message: 'Relative humidity (84%) creates elevated spore germination risk in Zone B.', severity: 'info', time: '2 days ago', read: true }
  ]),

  addAlert: (alert) => set((state) => {
    const newAlert = {
      id: `a-${Date.now()}`,
      time: 'Just now',
      read: false,
      ...alert
    };
    const newAlerts = [newAlert, ...state.alerts];
    setStoredItem('cropsense_alerts', newAlerts);
    return { alerts: newAlerts };
  }),

  markAlertsAsRead: () => set((state) => {
    const newAlerts = state.alerts.map(a => ({ ...a, read: true }));
    setStoredItem('cropsense_alerts', newAlerts);
    return { alerts: newAlerts };
  }),

  dismissAlert: (alertId) => set((state) => {
    const newAlerts = state.alerts.filter(a => a.id !== alertId);
    setStoredItem('cropsense_alerts', newAlerts);
    return { alerts: newAlerts };
  })

}));
