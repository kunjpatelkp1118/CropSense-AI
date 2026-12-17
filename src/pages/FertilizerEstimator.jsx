import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Doughnut } from 'react-chartjs-2';
import { FlaskConical, Beaker, Map } from 'lucide-react';
import { PageTransition } from '../components/common/PageTransition';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { useAppStore } from '../store/useAppStore';

const pageTranslations = {
  EN: {
    title: "Fertilizer Estimator",
    desc: "Calculate precise NPK requirements based on crop and area.",
    selectCrop: "Select Crop",
    wheat: "Wheat",
    rice: "Rice",
    corn: "Corn",
    sugarcane: "Sugarcane",
    farmArea: "Farm Area (Hectares)",
    currentN: "Current N",
    currentP: "Current P",
    currentK: "Current K",
    medium: "Medium",
    low: "Low",
    high: "High",
    calculateBtn: "Calculate Requirement",
    requiredNPKRatio: "Required NPK Ratio",
    kgTotal: "kg total",
    nitrogen: "Nitrogen",
    phosphorus: "Phosphorus",
    potassium: "Potassium",
    adjustPrompt: "Adjust parameters and calculate to see NPK mixture."
  },
  ES: {
    title: "Estimador de Fertilizantes",
    desc: "Calcule los requisitos precisos de NPK en función del cultivo y el área.",
    selectCrop: "Seleccionar Cultivo",
    wheat: "Trigo",
    rice: "Arroz",
    corn: "Maíz",
    sugarcane: "Caña de azúcar",
    farmArea: "Área de la Granja (Hectáreas)",
    currentN: "N Actual",
    currentP: "P Actual",
    currentK: "K Actual",
    medium: "Medio",
    low: "Bajo",
    high: "Alto",
    calculateBtn: "Calcular Requisito",
    requiredNPKRatio: "Relación NPK Requerida",
    kgTotal: "kg en total",
    nitrogen: "Nitrógeno",
    phosphorus: "Fósforo",
    potassium: "Potasio",
    adjustPrompt: "Ajuste los parámetros y calcule para ver la mezcla de NPK."
  },
  HI: {
    title: "उर्वरक अनुमानक",
    desc: "फसल और क्षेत्र के आधार पर सटीक एनपीके आवश्यकताओं की गणना करें।",
    selectCrop: "फसल चुनें",
    wheat: "गेहूं",
    rice: "धान (चावल)",
    corn: "मक्का",
    sugarcane: "गन्ना",
    farmArea: "खेत का क्षेत्रफल (हेक्टेयर)",
    currentN: "वर्तमान नाइट्रोजन (N)",
    currentP: "वर्तमान फास्फोरस (P)",
    currentK: "वर्तमान पोटेशियम (K)",
    medium: "मध्यम",
    low: "कम",
    high: "उच्च",
    calculateBtn: "आवश्यकता की गणना करें",
    requiredNPKRatio: "आवश्यक एनपीके अनुपात",
    kgTotal: "किलोग्राम कुल",
    nitrogen: "नाइट्रोजन",
    phosphorus: "फास्फोरस",
    potassium: "पोटेशियम",
    adjustPrompt: "एनपीके मिश्रण देखने के लिए मापदंडों को समायोजित करें और गणना करें।"
  },
  TE: {
    title: "ఎరువుల అంచనా వేయునది",
    desc: "పంట మరియు విస్తీర్ణం ఆధారంగా ఖచ్చితమైన NPK అవసరాలను లెక్కించండి.",
    selectCrop: "పంటను ఎంచుకోండి",
    wheat: "గోధుమ",
    rice: "వరి",
    corn: "మొక్కజొన్న",
    sugarcane: "చెరకు",
    farmArea: "వ్యవసాయ విస్తీర్ణం (హెక్టార్లు)",
    currentN: "ప్రస్తుత N",
    currentP: "ప్రస్తుత P",
    currentK: "ప్రస్తుత K",
    medium: "మధ్యస్థం",
    low: "తక్కువ",
    high: "ఎక్కువ",
    calculateBtn: "అవసరాన్ని లెక్కించు",
    requiredNPKRatio: "కావలసిన NPK నిష్పత్తి",
    kgTotal: "మొత్తం కిలోలు",
    nitrogen: "నత్రజని",
    phosphorus: "భాస్వరం",
    potassium: "పొటాషియం",
    adjustPrompt: "NPK మిశ్రమాన్ని చూడటానికి పారామితులను సర్దుబాటు చేసి లెక్కించండి."
  },
  TA: {
    title: "உர மதிப்பீட்டாளர்",
    desc: "பயிர் மற்றும் பரப்பளவின் அடிப்படையில் துல்லியமான NPK தேவைகளைக் கணக்கிடுங்கள்.",
    selectCrop: "பயிரைத் தேர்ந்தெடுக்கவும்",
    wheat: "கோதுமை",
    rice: "நெல்",
    corn: "சோளம்",
    sugarcane: "கரும்பு",
    farmArea: "பண்ணை பரப்பளவு (ஹெக்டேர்)",
    currentN: "தற்போதைய N",
    currentP: "தற்போதைய P",
    currentK: "தற்போதைய K",
    medium: "நடுத்தர",
    low: "குறைந்த",
    high: "அதிக",
    calculateBtn: "தேவையைக் கணக்கிடுங்கள்",
    requiredNPKRatio: "தேவைப்படும் NPK விகிதம்",
    kgTotal: "மொத்த கிலோ",
    nitrogen: "நைட்ரஜன்",
    phosphorus: "பாஸ்பரஸ்",
    potassium: "பொட்டாசியம்",
    adjustPrompt: "NPK கலவையைக் காண அளவுருக்களை சரிசெய்து கணக்கிடுங்கள்."
  },
  BN: {
    title: "সার প্রাক্কলনকারী",
    desc: "ফসল এবং এলাকার উপর ভিত্তি করে সুনির্দিষ্ট NPK প্রয়োজনীয়তা গণনা করুন।",
    selectCrop: "ফসল নির্বাচন করুন",
    wheat: "গম",
    rice: "ধান",
    corn: "ভুট্টা",
    sugarcane: "আখ",
    farmArea: "খামারের ক্ষেত্রফল (হেক্টর)",
    currentN: "বর্তমান N",
    currentP: "বর্তমান P",
    currentK: "বর্তমান K",
    medium: "মাঝারি",
    low: "কম",
    high: "উচ্চ",
    calculateBtn: "প্রয়োজনীয়তা গণনা করুন",
    requiredNPKRatio: "প্রয়োজনীয় NPK অনুপাত",
    kgTotal: "মোট কেজি",
    nitrogen: "নাইট্রোজেন",
    phosphorus: "ফসফরাস",
    potassium: "পটাশিয়াম",
    adjustPrompt: "NPK মিশ্রণ দেখতে প্যারামিটার সামঞ্জস্য করুন এবং গণনা করুন।"
  },
  MR: {
    title: "खत अंदाजक (NPK)",
    desc: "पीक आणि क्षेत्रावर आधारित अचूक NPK आवश्यकता मोजा.",
    selectCrop: "पीक निवडा",
    wheat: "गेहू",
    rice: "तांदूळ",
    corn: "मका",
    sugarcane: "ऊस",
    farmArea: "शेताचे क्षेत्र (हेक्टर)",
    currentN: "सध्याचे N",
    currentP: "सध्याचे P",
    currentK: "सध्याचे K",
    medium: "मध्यम",
    low: "कमी",
    high: "जास्त",
    calculateBtn: "आवश्यकतेची गणना करा",
    requiredNPKRatio: "आवश्यक NPK प्रमाण",
    kgTotal: "एकूण किलो",
    nitrogen: "नायट्रोजन",
    phosphorus: "फॉस्फरस",
    potassium: "पोटॅशियम",
    adjustPrompt: "NPK मिश्रण पाहण्यासाठी पॅरामीटर्स समायोजित करा आणि गणना करा."
  },
  GU: {
    title: "ખાતર અંદાજક",
    desc: "પાક અને વિસ્તારના આધારે ચોક્કસ NPK જરૂરિયાતોની ગણતરી કરો.",
    selectCrop: "પાક પસંદ કરો",
    wheat: "ઘઉં",
    rice: "ડાંગર",
    corn: "મકાઈ",
    sugarcane: "શેરડી",
    farmArea: "ખેતરનો વિસ્તાર (હેક્ટર)",
    currentN: "વર્તમાન N",
    currentP: "વર્તમાન P",
    currentK: "વર્તમાન K",
    medium: "મધ્યમ",
    low: "ઓછું",
    high: "વધુ",
    calculateBtn: "જરૂરિયાત ગણતરી કરો",
    requiredNPKRatio: "જરૂરી NPK ગુણોત્તર",
    kgTotal: "કુલ કિલો",
    nitrogen: "નાઇટ્રોજન",
    phosphorus: "ફોસ્ફરસ",
    potassium: "પોટેશિયમ",
    adjustPrompt: "NPK મિશ્રણ જોવા માટે પરિમાણો ગોઠવો અને ગણતરી કરો."
  }
};

const FertilizerEstimator = () => {
  const { language } = useAppStore();
  const t = (key) => pageTranslations[language]?.[key] || pageTranslations['EN']?.[key] || key;

  const [area, setArea] = useState(1);
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState(null);

  const calculate = () => {
    setIsCalculating(true);
    setTimeout(() => {
      setIsCalculating(false);
      setResult({
        n: 120 * area,
        p: 60 * area,
        k: 40 * area,
        total: 220 * area
      });
    }, 1500);
  };

  const chartData = result ? {
    labels: [t('nitrogen'), t('phosphorus'), t('potassium')],
    datasets: [{
      data: [result.n, result.p, result.k],
      backgroundColor: ['#2E7D32', '#FBC02D', '#8D6E63'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  } : null;

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('title')}</h1>
          <p className="text-gray-500 dark:text-gray-400">{t('desc')}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <GlassCard className="p-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('selectCrop')}</label>
                <select className="w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none">
                  <option>{t('wheat')}</option>
                  <option>{t('rice')}</option>
                  <option>{t('corn')}</option>
                  <option>{t('sugarcane')}</option>
                </select>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Map className="w-4 h-4 text-leaf-green" /> {t('farmArea')}
                  </label>
                  <span className="font-bold text-leaf-green text-lg">{area} ha</span>
                </div>
                <input 
                  type="range" 
                  min="0.5" 
                  max="100" 
                  step="0.5"
                  value={area}
                  onChange={(e) => setArea(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-leaf-green"
                />
                <div className="flex justify-between text-xs text-gray-400">
                  <span>0.5 ha</span>
                  <span>100 ha</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pb-4">
                <div className="bg-gray-50 dark:bg-white/5 p-3 rounded-lg text-center">
                  <p className="text-xs text-gray-500 mb-1">{t('currentN')}</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{t('medium')}</p>
                </div>
                <div className="bg-gray-50 dark:bg-white/5 p-3 rounded-lg text-center">
                  <p className="text-xs text-gray-500 mb-1">{t('currentP')}</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{t('low')}</p>
                </div>
                <div className="bg-gray-50 dark:bg-white/5 p-3 rounded-lg text-center">
                  <p className="text-xs text-gray-500 mb-1">{t('currentK')}</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{t('high')}</p>
                </div>
              </div>

              <Button onClick={calculate} className="w-full py-3" isLoading={isCalculating}>
                {t('calculateBtn')}
              </Button>
            </div>
          </GlassCard>

          <GlassCard className="p-8 flex flex-col justify-center">
            {result ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full"
              >
                <h3 className="text-xl font-bold text-center mb-6 text-gray-900 dark:text-white">{t('requiredNPKRatio')}</h3>
                
                <div className="h-64 flex justify-center mb-8 relative">
                  <Doughnut 
                    data={chartData} 
                    options={{ 
                      maintainAspectRatio: false, 
                      cutout: '75%',
                      plugins: { legend: { display: false } }
                    }} 
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-bold text-leaf-green">{result.total}</span>
                    <span className="text-sm text-gray-500">{t('kgTotal')}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900/30">
                    <div className="w-3 h-3 rounded-full bg-[#2E7D32] mx-auto mb-2" />
                    <p className="text-sm text-gray-500 mb-1">{t('nitrogen')}</p>
                    <p className="font-bold text-lg text-gray-900 dark:text-white">{result.n} kg</p>
                  </div>
                  <div className="p-4 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900/30">
                    <div className="w-3 h-3 rounded-full bg-[#FBC02D] mx-auto mb-2" />
                    <p className="text-sm text-gray-500 mb-1">{t('phosphorus')}</p>
                    <p className="font-bold text-lg text-gray-900 dark:text-white">{result.p} kg</p>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/30">
                    <div className="w-3 h-3 rounded-full bg-[#8D6E63] mx-auto mb-2" />
                    <p className="text-sm text-gray-500 mb-1">{t('potassium')}</p>
                    <p className="font-bold text-lg text-gray-900 dark:text-white">{result.k} kg</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="text-center text-gray-400">
                <FlaskConical className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>{t('adjustPrompt')}</p>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </PageTransition>
  );
};

export default FertilizerEstimator;
