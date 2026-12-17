import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { 
  Leaf, 
  Droplets, 
  ThermometerSun, 
  Wind, 
  AlertTriangle, 
  CheckCircle2, 
  Send, 
  Bot, 
  User, 
  WifiOff, 
  Sparkles,
  Info
} from 'lucide-react';
import { GlassCard } from '../components/common/GlassCard';
import { PageTransition } from '../components/common/PageTransition';
import { useAppStore } from '../store/useAppStore';
import { translations } from '../utils/translations';
import { dashboardTranslations } from '../utils/dashboardTranslations';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const Dashboard = () => {
  const navigate = useNavigate();
  const { language, user, zoneStatus, predictions, alerts, addAlert, updateZoneHealth } = useAppStore();
  const t = dashboardTranslations[language] || dashboardTranslations.EN;
  const g = translations[language] || translations.EN;

  const [offlineInput, setOfflineInput] = useState('');
  const [offlineMessages, setOfflineMessages] = useState([
    { id: 1, sender: 'bot', text: 'welcome' }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Zone selection state
  const [selectedZoneId, setSelectedZoneId] = useState('Zone A');
  const activeZone = zoneStatus[selectedZoneId] || zoneStatus['Zone A'];

  // Dynamic Telemetry State initialized from active selected zone
  const [sensorData, setSensorData] = useState({
    moisture: activeZone.moisture,
    temp: activeZone.temp,
    wind: 11.0,
    n: activeZone.crop === 'Wheat' ? 76.6 : activeZone.crop === 'Tomato' ? 68.2 : activeZone.crop === 'Corn' ? 84.1 : 72.5,
    p: activeZone.crop === 'Wheat' ? 42.6 : activeZone.crop === 'Tomato' ? 38.4 : activeZone.crop === 'Corn' ? 46.2 : 40.1,
    k: activeZone.crop === 'Wheat' ? 39.7 : activeZone.crop === 'Tomato' ? 35.1 : activeZone.crop === 'Corn' ? 43.5 : 38.2,
    humidity: activeZone.crop === 'Tomato' ? 84.0 : 64.8,
    ph: activeZone.ph
  });

  // Automatically synchronize sensor data stats whenever active zone is switched
  useEffect(() => {
    const updatedZone = zoneStatus[selectedZoneId] || zoneStatus['Zone A'];
    setSensorData({
      moisture: updatedZone.moisture,
      temp: updatedZone.temp,
      wind: 11.0 + (Math.random() - 0.5) * 1.5,
      n: updatedZone.crop === 'Wheat' ? 76.6 : updatedZone.crop === 'Tomato' ? 68.2 : updatedZone.crop === 'Corn' ? 84.1 : 72.5,
      p: updatedZone.crop === 'Wheat' ? 42.6 : updatedZone.crop === 'Tomato' ? 38.4 : updatedZone.crop === 'Corn' ? 46.2 : 40.1,
      k: updatedZone.crop === 'Wheat' ? 39.7 : updatedZone.crop === 'Tomato' ? 35.1 : updatedZone.crop === 'Corn' ? 43.5 : 38.2,
      humidity: updatedZone.crop === 'Tomato' ? 84.0 : 64.8,
      ph: updatedZone.ph
    });
  }, [selectedZoneId, zoneStatus]);

  // Fluctuate sensor values every 3 seconds around their zone bases
  useEffect(() => {
    const interval = setInterval(() => {
      setSensorData(prev => {
        const baseZone = zoneStatus[selectedZoneId] || zoneStatus['Zone A'];
        
        const dMoisture = (Math.random() - 0.5) * 0.8;
        const newMoisture = Math.max(baseZone.moisture - 3, Math.min(baseZone.moisture + 3, prev.moisture + dMoisture));

        const dTemp = (Math.random() - 0.5) * 0.4;
        const newTemp = Math.max(baseZone.temp - 2, Math.min(baseZone.temp + 2, prev.temp + dTemp));

        const dWind = (Math.random() - 0.5) * 0.8;
        const newWind = Math.max(8, Math.min(14, prev.wind + dWind));

        const baseN = baseZone.crop === 'Wheat' ? 76.6 : baseZone.crop === 'Tomato' ? 68.2 : baseZone.crop === 'Corn' ? 84.1 : 72.5;
        const dN = (Math.random() - 0.5) * 0.5;
        const newN = Math.max(baseN - 2, Math.min(baseN + 2, prev.n + dN));

        const baseP = baseZone.crop === 'Wheat' ? 42.6 : baseZone.crop === 'Tomato' ? 38.4 : baseZone.crop === 'Corn' ? 46.2 : 40.1;
        const dP = (Math.random() - 0.5) * 0.4;
        const newP = Math.max(baseP - 2, Math.min(baseP + 2, prev.p + dP));

        const baseK = baseZone.crop === 'Wheat' ? 39.7 : baseZone.crop === 'Tomato' ? 35.1 : baseZone.crop === 'Corn' ? 43.5 : 38.2;
        const dK = (Math.random() - 0.5) * 0.5;
        const newK = Math.max(baseK - 2, Math.min(baseK + 2, prev.k + dK));

        const baseHum = baseZone.crop === 'Tomato' ? 84.0 : 64.8;
        const dHum = (Math.random() - 0.5) * 1.0;
        const newHum = Math.max(baseHum - 4, Math.min(baseHum + 4, prev.humidity + dHum));

        const dpH = (Math.random() - 0.5) * 0.02;
        const newpH = Math.max(baseZone.ph - 0.3, Math.min(baseZone.ph + 0.3, prev.ph + dpH));

        return {
          moisture: parseFloat(newMoisture.toFixed(1)),
          temp: parseFloat(newTemp.toFixed(1)),
          wind: parseFloat(newWind.toFixed(1)),
          n: parseFloat(newN.toFixed(1)),
          p: parseFloat(newP.toFixed(1)),
          k: parseFloat(newK.toFixed(1)),
          humidity: parseFloat(newHum.toFixed(1)),
          ph: parseFloat(newpH.toFixed(2))
        };
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedZoneId, zoneStatus]);

  // Simulated Alert ticker: generates a random farm alert notification every 25 seconds
  useEffect(() => {
    const alertInterval = setInterval(() => {
      const simulatedAlertOptions = [
        { zone: 'Zone A', title: 'Critical Moisture Drop', message: 'Soil moisture fell below 32% in West Wheat Field (Zone A). Recommend starting irrigation.', severity: 'warning' },
        { zone: 'Zone B', title: 'High Spore Risk', message: 'Humidity reached 88% in North Tomato Patch (Zone B). Spore warning active.', severity: 'danger' },
        { zone: 'Zone C', title: 'Nitrogen Deficit Spotted', message: 'Nitrogen levels lower than ideal in East Corn Rows (Zone C). NPK feeding advised.', severity: 'info' },
        { zone: 'Zone A', title: 'Possible Mildew Spores', message: 'Powdery Mildew indicators detected on flag leaves in West Wheat Field (Zone A).', severity: 'warning' },
        { zone: 'Zone C', title: 'Heat Stress Alert', message: 'Temperature reached 32°C in East Corn Rows (Zone C). Evapotranspiration high.', severity: 'warning' },
        { zone: 'Zone D', title: 'Automated Drone Scan Done', message: 'Sector D aerial scan completed. Canopy health and greenness index optimal.', severity: 'healthy' }
      ];

      // Pick a random alert
      const randomAlert = simulatedAlertOptions[Math.floor(Math.random() * simulatedAlertOptions.length)];
      
      // Add the alert to the Zustand alert list
      addAlert(randomAlert);

      // Dynamically update the zone status to synchronize the map representation
      if (randomAlert.severity === 'warning' || randomAlert.severity === 'danger') {
        const crop = zoneStatus[randomAlert.zone].crop;
        const diseaseMap = {
          'Wheat': 'Powdery Mildew (Blumeria)',
          'Tomato': 'Early Blight (Alternaria)',
          'Corn': 'Low Soil Moisture',
          'Rice': 'Rice Blast (Magnaporthe)'
        };
        const remedyMap = {
          'Wheat': 'Apply sulfur-based dusts or systemic fungicides.',
          'Tomato': 'Spray copper-based fungicide. Prune lower tomato leaves.',
          'Corn': 'Irrigate immediately. Boost soil organic humates.',
          'Rice': 'Avoid excessive nitrogen. Spray tricyclazole or validamycin.'
        };
        
        const disease = randomAlert.title.includes('Moisture') ? 'Low Soil Moisture' : diseaseMap[crop] || 'Stress Alert';
        const remedy = randomAlert.title.includes('Moisture') ? remedyMap['Corn'] : remedyMap[crop] || 'Inspect leaves.';
        updateZoneHealth(randomAlert.zone, randomAlert.severity, disease, remedy);
      } else if (randomAlert.severity === 'healthy') {
        updateZoneHealth(randomAlert.zone, 'healthy', 'None', 'None required.');
      }
    }, 25000);

    return () => clearInterval(alertInterval);
  }, [addAlert, updateZoneHealth, zoneStatus]);

  const handleOfflineChatSubmit = (e) => {
    e.preventDefault();
    if (!offlineInput.trim()) return;

    const userMsg = { id: Date.now(), sender: 'user', text: offlineInput };
    setOfflineMessages(prev => [...prev, userMsg]);
    setOfflineInput('');
    setIsTyping(true);

    // Simulated Offline AI logic using cached agricultural handbook data
    setTimeout(() => {
      setIsTyping(false);
      let responseKey = "default";
      
      const textLower = userMsg.text.toLowerCase();
      if (textLower.includes('blight') || textLower.includes('disease') || textLower.includes('spots')) {
        responseKey = "blight";
      } else if (textLower.includes('water') || textLower.includes('irrigation') || textLower.includes('moisture')) {
        responseKey = "water";
      } else if (textLower.includes('fertilizer') || textLower.includes('npk')) {
        responseKey = "npk";
      }
      
      setOfflineMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'bot',
        text: responseKey
      }]);
    }, 1200);
  };

  const getChatText = (textKey) => {
    if (textKey === 'welcome') return t.chatBotWelcome;
    if (textKey === 'default') return t.chatBotDefault;
    if (textKey === 'blight') return t.chatBotBlight;
    if (textKey === 'water') return t.chatBotWater;
    if (textKey === 'npk') return t.chatBotNPK;
    return textKey;
  };

  const lineChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: t.cropHealthOverTime,
        data: [85, 87, 86, 90, 88, 92, 95],
        borderColor: '#2E7D32',
        backgroundColor: 'rgba(46, 125, 50, 0.1)',
        tension: 0.4,
        fill: true,
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: { grid: { display: false }, min: 60, max: 100 },
      x: { grid: { display: false } }
    }
  };

  const doughnutData = {
    labels: [t.healthy, t.mildStress, t.diseased],
    datasets: [{
      data: [75, 15, 10],
      backgroundColor: ['#2E7D32', '#FBC02D', '#D32F2F'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  const widgets = [
    { title: t.soilMoisture, value: `${sensorData.moisture}%`, icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
    { title: t.temperature, value: `${sensorData.temp}°C`, icon: ThermometerSun, color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30' },
    { title: t.windSpeed, value: `${sensorData.wind} km/h`, icon: Wind, color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-gray-800' },
    { title: t.cropStatus, value: t.optimal, icon: Leaf, color: 'text-leaf-green', bg: 'bg-green-100 dark:bg-green-900/30' }
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return g.goodMorning || 'Good morning';
    if (hour < 18) return g.goodAfternoon || 'Good afternoon';
    return g.goodEvening || 'Good evening';
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Hero Banner */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden bg-leaf-green text-white p-8 md:p-12 shadow-2xl shadow-leaf-green/20"
        >
          <div className="absolute inset-0">
            <img 
              src="/generated_dashboard_hero.png" 
              alt="Farm" 
              className="w-full h-full object-cover opacity-25 mix-blend-overlay"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-leaf-green via-leaf-green/85 to-transparent" />
          </div>
          <div className="relative z-10 max-w-2xl">
            <motion.span 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-sm font-medium mb-4"
            >
              <Sparkles className="w-4 h-4 animate-spin-slow" /> {t.aiFarmAssistantActive}
            </motion.span>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              {getGreeting()}, <br/> {t.thrivingGreeting}
            </h1>
            <p className="text-white/80 text-lg mb-8">
              {t.bannerDesc}
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => navigate('/analytics')}
                className="px-6 py-3 bg-white text-leaf-green rounded-xl font-semibold hover:bg-gray-50 transition-colors shadow-lg"
              >
                {t.viewFullReport}
              </button>
              <button 
                onClick={() => navigate('/analysis/image')}
                className="px-6 py-3 bg-black/20 backdrop-blur-md text-white rounded-xl font-semibold hover:bg-black/30 transition-colors border border-white/20"
              >
                {t.scanNewArea}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Metric Widgets with 3D Depth Hover Pop-out */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {widgets.map((widget, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ 
                scale: 1.04, 
                y: -6, 
                rotateX: 4, 
                rotateY: -4,
                boxShadow: "0px 10px 25px rgba(46, 125, 50, 0.15)"
              }}
              transition={{ 
                type: "spring", 
                stiffness: 400, 
                damping: 20,
                delay: 0.05 * idx 
              }}
              style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
              key={idx}
              className="cursor-pointer"
            >
              <GlassCard className="p-6 flex items-center gap-4 border border-white/10 dark:border-white/5 hover:border-leaf-green/45 transition-all">
                <div className={`p-4 rounded-2xl ${widget.bg}`} style={{ transform: 'translateZ(25px)' }}>
                  <widget.icon className={`w-8 h-8 ${widget.color}`} />
                </div>
                <div style={{ transform: 'translateZ(15px)' }}>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{widget.title}</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{widget.value}</h3>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Farm Zone Layout & Real-time Status Map */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="lg:col-span-2 p-6 flex flex-col justify-between border border-white/10 dark:border-white/5 relative overflow-hidden">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-gray-100 dark:border-white/5 pb-3">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-leaf-green" /> Farm Zone Layout & Real-time Status Map
                </h3>
                <span className="text-xs px-2.5 py-1 bg-leaf-green/10 text-leaf-green font-semibold rounded-full border border-leaf-green/20">
                  4 Zones Monitored
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                Interactive satellite crop health overlay. Click on a zone to inspect detailed sensor telemetry, active alerts, and prescriptive actions.
              </p>
              {/* 2x2 Interactive Farm Map */}
              <div 
                className="grid grid-cols-2 gap-4 h-[320px] relative overflow-hidden p-4 rounded-2xl border border-gray-150 dark:border-white/10 bg-cover bg-center"
                style={{
                  backgroundImage: "url('/farm_satellite_map.png')"
                }}
              >

                {/* Dark satellite backdrop overlay filter */}
                <div className="absolute inset-0 bg-black/10 pointer-events-none z-0" />

                {Object.keys(zoneStatus).map((zoneId) => {
                  const zone = zoneStatus[zoneId];
                  const isSelected = selectedZoneId === zoneId;
                  
                  // Determine status styling with premium tactical overlay aesthetics
                  let statusBg = "bg-transparent hover:bg-white/5";
                  let badgeBg = "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30";
                  let badgeText = "Healthy";
                  let statusBorder = "";
                  
                  if (zone.status === 'warning') {
                    badgeText = zone.disease.toLowerCase().includes('moisture') ? "Soil Dry" : "Stress Alert";
                  } else if (zone.status === 'danger') {
                    badgeText = "Critical";
                  }

                  if (zone.status === 'healthy') {
                    statusBorder = isSelected 
                      ? "border-emerald-500 shadow-[inset_0_0_15px_rgba(16,185,129,0.35),_0_0_10px_rgba(16,185,129,0.3)]" 
                      : "border-emerald-500/20 hover:border-emerald-500/50";
                    badgeBg = "bg-emerald-500/30 text-white border border-emerald-500/40";
                  } else if (zone.status === 'warning') {
                    statusBorder = isSelected 
                      ? "border-amber-500 shadow-[inset_0_0_15px_rgba(245,158,11,0.35),_0_0_10px_rgba(245,158,11,0.3)]" 
                      : "border-amber-500/20 hover:border-amber-500/50";
                    badgeBg = "bg-amber-500/30 text-white border border-amber-500/40";
                  } else {
                    statusBorder = isSelected 
                      ? "border-rose-500 shadow-[inset_0_0_15px_rgba(239,68,68,0.35),_0_0_10px_rgba(239,68,68,0.3)]" 
                      : "border-rose-500/20 hover:border-rose-500/50";
                    badgeBg = "bg-rose-500/30 text-white border border-rose-500/40";
                  }

                  return (
                    <motion.div
                       key={zoneId}
                      whileHover={{ scale: 1.005, zIndex: 10 }}
                      onClick={() => setSelectedZoneId(zoneId)}
                      className={`relative flex flex-col justify-between p-4 rounded-xl border-2 cursor-pointer z-10 transition-all ${statusBg} ${statusBorder}`}
                    >
                      {/* Grid Line Heatmap texture simulation */}
                      <div className="absolute inset-0 opacity-10 bg-repeat pointer-events-none" style={{
                        backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
                        backgroundSize: '16px 16px'
                      }} />
                      
                      <div className="flex justify-between items-start z-10 animate-fade-in">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-gray-300 drop-shadow-sm tracking-wider">{zoneId}</span>
                          <h4 className="font-bold text-white drop-shadow-md leading-tight mt-0.5">{zone.name}</h4>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeBg} drop-shadow-sm`}>
                          {badgeText}
                        </span>
                      </div>

                      <div className="flex justify-between items-end mt-auto z-10 animate-fade-in">
                        <div className="text-left">
                          <span className="text-[10px] text-gray-400 font-medium drop-shadow-sm">Crop Sown</span>
                          <p className="text-xs font-bold text-white drop-shadow-md">{zone.crop}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-gray-400 font-medium drop-shadow-sm">Moisture</span>
                          <p className="text-xs font-bold text-white drop-shadow-md">{zone.moisture}%</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* SVG Farm Layout blueprint overlays */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-5 opacity-60 dark:opacity-85 text-gray-400" xmlns="http://www.w3.org/2000/svg">
                  {/* Outer dirt road perimeter */}
                  <rect x="10" y="10" width="calc(100% - 20px)" height="calc(100% - 20px)" rx="10" fill="none" stroke="#a0522d" strokeWidth="10" className="opacity-45 dark:opacity-65" />
                  
                  {/* Center Blue Irrigation pipelines/lines radiating/dividing four fields */}
                  <line x1="50%" y1="12%" x2="50%" y2="88%" stroke="#2563eb" strokeWidth="3.5" strokeDasharray="5,4" className="opacity-75" />
                  <line x1="12%" y1="50%" x2="88%" y2="50%" stroke="#2563eb" strokeWidth="3.5" strokeDasharray="5,4" className="opacity-75" />
                </svg>
              </div>

              {/* GIS Map Overlay Legend / Color Indicators Key */}
              <div className="mt-4 p-3 bg-gray-50/50 dark:bg-black/35 rounded-xl border border-gray-150 dark:border-white/5 text-[11px] text-gray-600 dark:text-gray-400">
                <div className="flex flex-wrap items-center justify-between gap-4 font-semibold">
                  <div className="flex items-center gap-4">
                    <span className="font-bold uppercase tracking-wider text-[10px] text-gray-500 dark:text-gray-400">Map Legend:</span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded border border-emerald-500 bg-emerald-500/20" /> Healthy (Optimal)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded border border-amber-500 bg-amber-500/20" /> Dry / Stress Warning
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded border border-rose-500 bg-rose-500/20" /> Pathogen Alert (Critical)
                    </span>
                  </div>
                  <div className="flex items-center gap-4 border-t sm:border-t-0 sm:border-l border-gray-200 dark:border-white/10 pt-2 sm:pt-0 sm:pl-4">
                    <span className="flex items-center gap-1.5">
                      <span className="w-4 h-1.5 rounded bg-[#a0522d] opacity-60" /> Surrounding Dirt Road
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-4 h-0.5 border-t-2 border-dotted border-blue-500" /> Irrigation Pipelines
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Selected Zone Detail Panel */}
          <GlassCard className="p-6 flex flex-col justify-between border border-white/10 dark:border-white/5 bg-gradient-to-br from-transparent to-leaf-green/5">
            <div>
              <div className="flex items-center gap-2 mb-4 border-b border-gray-100 dark:border-white/5 pb-3">
                <div className="w-8 h-8 rounded-lg bg-leaf-green/10 flex items-center justify-center text-leaf-green font-bold text-sm">
                  {selectedZoneId.slice(-1)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-md">{zoneStatus[selectedZoneId].name}</h3>
                  <span className="text-xs text-gray-500 dark:text-gray-400">Detailed Zone Diagnostics</span>
                </div>
              </div>

              {/* Status Section */}
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center bg-gray-50 dark:bg-black/20 p-3 rounded-xl border border-gray-100 dark:border-white/5">
                  <span className="text-gray-500 dark:text-gray-400 text-xs">Crop Health Index</span>
                  <span className={`font-bold text-md ${
                    zoneStatus[selectedZoneId].status === 'healthy' ? 'text-leaf-green' :
                    zoneStatus[selectedZoneId].status === 'warning' ? 'text-amber-500' : 'text-rose-500'
                  }`}>
                    {zoneStatus[selectedZoneId].status === 'healthy' ? '96%' :
                     zoneStatus[selectedZoneId].status === 'warning' ? '82%' : '65%'}
                  </span>
                </div>

                <div className="bg-gray-50 dark:bg-black/20 p-3.5 rounded-xl border border-gray-100 dark:border-white/5">
                  <h4 className="font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider mb-2">Soil & Climate Diagnostics</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-400">Soil Moisture:</span>
                      <p className="font-bold text-gray-800 dark:text-gray-200 mt-0.5">{sensorData.moisture}%</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Temperature:</span>
                      <p className="font-bold text-gray-800 dark:text-gray-200 mt-0.5">{sensorData.temp}°C</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Soil pH Level:</span>
                      <p className="font-bold text-gray-800 dark:text-gray-200 mt-0.5">{sensorData.ph}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Last Scanned:</span>
                      <p className="font-bold text-gray-800 dark:text-gray-200 mt-0.5">{zoneStatus[selectedZoneId].lastScan}</p>
                    </div>
                  </div>
                </div>

                {/* Active Pathogens and Prescription */}
                <div className={`p-4 rounded-xl border ${
                  zoneStatus[selectedZoneId].status === 'healthy' ? 'bg-emerald-500/5 border-emerald-500/10' :
                  zoneStatus[selectedZoneId].status === 'warning' ? 'bg-amber-500/5 border-amber-500/10' : 'bg-rose-500/5 border-rose-500/10'
                }`}>
                  <h4 className="font-bold text-xs uppercase tracking-wider mb-1 opacity-70">Active Issue & Prescriptions</h4>
                  {zoneStatus[selectedZoneId].status !== 'healthy' ? (
                    <div className="space-y-2 mt-1">
                      <p className="font-bold text-sm text-gray-900 dark:text-white leading-tight">
                        {zoneStatus[selectedZoneId].disease}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-semibold">
                        Action Required: {zoneStatus[selectedZoneId].remedy}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                      No anomalies detected. Plants are thriving optimally.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button 
                onClick={() => {
                  const disease = zoneStatus[selectedZoneId].disease;
                  if (disease && disease !== 'None') {
                    // Map disease to treatment search query
                    const productMap = {
                      'Early Blight (Alternaria)': 'Copper Early Blight',
                      'Leaf Rust (Puccinia)': 'Copper Early Blight',
                      'Low Soil Moisture': 'Multi-Vitamin Booster'
                    };
                    const searchParam = productMap[disease] || disease;
                    window.location.href = `/marketplace/shop?search=${encodeURIComponent(searchParam)}`;
                  } else {
                    window.location.href = `/marketplace/shop`;
                  }
                }}
                disabled={zoneStatus[selectedZoneId].status === 'healthy'}
                className="py-2.5 px-4 bg-leaf-green text-white text-xs font-semibold rounded-xl hover:bg-light-green transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-leaf-green/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Shop Treatment
              </button>
              <button 
                onClick={() => {
                  window.location.href = `/analysis/image?zone=${encodeURIComponent(selectedZoneId)}`;
                }}
                className="py-2.5 px-4 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-white/10 transition-colors flex items-center justify-center"
              >
                Scan Leaf
              </button>
            </div>
          </GlassCard>
        </div>


        {/* Physical Component Nodes & Soil Chemistry */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <GlassCard className="p-5 flex flex-col justify-between border border-white/10 dark:border-white/5 bg-gradient-to-br from-white to-green-50/10 dark:from-dark-card dark:to-green-900/5 hover:border-leaf-green/30 transition-all">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.nitrogen}</p>
            <div className="flex items-baseline justify-between mt-2">
              <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white">{sensorData.n} <span className="text-xs text-gray-500 dark:text-gray-400">ppm</span></h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-green-500/10 text-green-500 font-semibold">{t.healthy}</span>
            </div>
          </GlassCard>
          
          <GlassCard className="p-5 flex flex-col justify-between border border-white/10 dark:border-white/5 bg-gradient-to-br from-white to-green-50/10 dark:from-dark-card dark:to-green-900/5 hover:border-leaf-green/30 transition-all">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.phosphorus}</p>
            <div className="flex items-baseline justify-between mt-2">
              <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white">{sensorData.p} <span className="text-xs text-gray-500 dark:text-gray-400">ppm</span></h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-green-500/10 text-green-500 font-semibold">{t.optimal}</span>
            </div>
          </GlassCard>

          <GlassCard className="p-5 flex flex-col justify-between border border-white/10 dark:border-white/5 bg-gradient-to-br from-white to-green-50/10 dark:from-dark-card dark:to-green-900/5 hover:border-leaf-green/30 transition-all">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.potassium}</p>
            <div className="flex items-baseline justify-between mt-2">
              <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white">{sensorData.k} <span className="text-xs text-gray-500 dark:text-gray-400">ppm</span></h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-semibold">{t.stable}</span>
            </div>
          </GlassCard>

          <GlassCard className="p-5 flex flex-col justify-between border border-white/10 dark:border-white/5 bg-gradient-to-br from-white to-blue-50/10 dark:from-dark-card dark:to-blue-900/5 hover:border-blue-500/30 transition-all">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.airHumidity}</p>
            <div className="flex items-baseline justify-between mt-2">
              <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white">{sensorData.humidity}%</h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 font-semibold">{t.normal}</span>
            </div>
          </GlassCard>

          <GlassCard className="p-5 flex flex-col justify-between border border-white/10 dark:border-white/5 bg-gradient-to-br from-white to-orange-50/10 dark:from-dark-card dark:to-orange-900/5 hover:border-orange-500/30 transition-all">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.soilPhLevel}</p>
            <div className="flex items-baseline justify-between mt-2">
              <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white">{sensorData.ph}</h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-orange-500/10 text-orange-500 font-semibold">{t.healthyPh}</span>
            </div>
          </GlassCard>
        </div>

        {/* Charts & Offline Assistant Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Line Chart */}
          <GlassCard className="col-span-1 lg:col-span-2 p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">{t.cropHealthOverTime}</h3>
              <div className="h-[280px]">
                <Line data={lineChartData} options={lineChartOptions} />
              </div>
            </div>
          </GlassCard>

          {/* Chart 2: Disease Distribution */}
          <GlassCard className="p-6 flex flex-col">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t.diseaseDistribution}</h3>
            <div className="h-[180px] flex justify-center mb-4">
              <Doughnut data={doughnutData} options={{ maintainAspectRatio: false, cutout: '70%' }} />
            </div>
            <div className="space-y-2 mt-auto">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-leaf-green"></span> {t.healthy}</span>
                <span className="font-semibold text-gray-900 dark:text-white">75%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-wheat-yellow"></span> {t.mildStress}</span>
                <span className="font-semibold text-gray-900 dark:text-white">15%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-600"></span> {t.diseased}</span>
                <span className="font-semibold text-gray-900 dark:text-white">10%</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Bottom Section: Detections and Offline Chat Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Activity Feed */}
          <GlassCard className="p-6 col-span-1 lg:col-span-2 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">{t.recentAiDetections}</h3>
              <div className="space-y-4">
                {alerts.slice(0, 3).map((alert, idx) => {
                  let color = 'text-blue-500';
                  let Icon = Info;
                  
                  if (alert.severity === 'danger') {
                    color = 'text-rose-500';
                    Icon = AlertTriangle;
                  } else if (alert.severity === 'warning') {
                    color = 'text-yellow-500';
                    Icon = AlertTriangle;
                  } else if (alert.severity === 'healthy') {
                    color = 'text-leaf-green';
                    Icon = CheckCircle2;
                  } else if (alert.severity === 'info') {
                    color = 'text-blue-500';
                    Icon = Info;
                  }

                  return (
                    <div key={alert.id || idx} className="flex items-start gap-4 p-3.5 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors border border-transparent hover:border-gray-100 dark:hover:border-white/10">
                      <div className={`mt-1 ${color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-gray-900 dark:text-white font-medium">{alert.message}</p>
                        <span className="text-sm text-gray-550 dark:text-gray-400">{alert.time}</span>
                      </div>
                    </div>
                  );
                })}
                {alerts.length === 0 && (
                  <p className="text-sm text-gray-555 py-6 text-center">No recent alerts or detections.</p>
                )}
              </div>
            </div>
          </GlassCard>

          {/* Interactive Offline AI Chat Assistant Widget */}
          <GlassCard className="p-6 flex flex-col border border-wheat-yellow/20 bg-gradient-to-b from-transparent to-wheat-yellow/5">
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 dark:border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-wheat-yellow/15 text-wheat-yellow">
                  <WifiOff className="w-4 h-4" />
                </div>
                <h3 className="text-md font-bold text-gray-900 dark:text-white">{t.offlineAiAssistant}</h3>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-wheat-yellow/10 text-wheat-yellow font-medium">{t.cachedMode}</span>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto max-h-[160px] min-h-[140px] space-y-3 pr-1 text-xs mb-4 scrollbar-hide">
              {offlineMessages.map((msg) => (
                <div key={msg.id} className={`flex gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    msg.sender === 'user' ? 'bg-leaf-green text-white' : 'bg-wheat-yellow/20 text-wheat-yellow'
                  }`}>
                    {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>
                  <div className={`p-2.5 rounded-xl max-w-[85%] ${
                    msg.sender === 'user'
                      ? 'bg-leaf-green text-white rounded-tr-none'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-800 dark:text-gray-200 rounded-tl-none'
                  }`}>
                    <p>{getChatText(msg.text)}</p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-2">
                  <div className="w-6 h-6 rounded-full bg-wheat-yellow/20 text-wheat-yellow flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="p-2.5 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-500 rounded-tl-none animate-pulse">
                    {t.typingSuggestion}
                  </div>
                </div>
              )}
            </div>

            {/* Send Input */}
            <form onSubmit={handleOfflineChatSubmit} className="relative flex items-center mt-auto">
              <input
                type="text"
                value={offlineInput}
                onChange={(e) => setOfflineInput(e.target.value)}
                placeholder={t.askOfflinePlaceholder}
                className="w-full pl-3 pr-10 py-2.5 bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-xl outline-none focus:ring-1 focus:ring-leaf-green text-xs text-gray-900 dark:text-white"
              />
              <button 
                type="submit"
                disabled={!offlineInput.trim() || isTyping}
                className="absolute right-1.5 w-7 h-7 bg-leaf-green rounded-lg flex items-center justify-center text-white hover:bg-light-green transition-colors disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </GlassCard>
        </div>
      </div>
    </PageTransition>
  );
};

export default Dashboard;
