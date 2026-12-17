import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Droplets, ThermometerSun, Wind, CloudRain, Sprout, AlertCircle } from 'lucide-react';
import { PageTransition } from '../components/common/PageTransition';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { useAppStore } from '../store/useAppStore';
import { translateRecommendation } from '../utils/aiTranslations';

const pageTranslations = {
  EN: {
    title: "Crop Recommendation AI",
    desc: "Enter your farm's environmental parameters to get ML-driven crop suggestions.",
    envData: "Environmental Data",
    nitrogen: "Nitrogen (N)",
    phosphorus: "Phosphorus (P)",
    potassium: "Potassium (K)",
    temperature: "Temperature (°C)",
    humidity: "Humidity (%)",
    soilType: "Soil Type",
    phLevel: "pH Level",
    rainfall: "Rainfall (mm)",
    season: "Season",
    generateRec: "Generate Recommendation",
    processingData: "Processing Data",
    runningKNN: "Running through KNN recommendation engine...",
    aiRecommendation: "AI Recommendation",
    confidenceScore: "Confidence Score",
    estYield: "Est. Yield",
    growthCycle: "Crop Growth Cycle",
    whyThisCrop: "Why this crop?",
    viewCropGuide: "View Crop Guide",
    shopSeeds: "Shop Seeds",
    fillFormPrompt: "Fill in the form and click generate to see AI recommendations.",
    loamy: "Loamy", clay: "Clay", sandy: "Sandy", silt: "Silt",
    kharif: "Kharif", rabi: "Rabi", zaid: "Zaid"
  },
  ES: {
    title: "IA de Recomendación de Cultivos",
    desc: "Ingrese los parámetros ambientales de su granja para obtener sugerencias de cultivos impulsadas por ML.",
    envData: "Datos Ambientales",
    nitrogen: "Nitrógeno (N)",
    phosphorus: "Fósforo (P)",
    potassium: "Potasio (K)",
    temperature: "Temperatura (°C)",
    humidity: "Humedad (%)",
    soilType: "Tipo de Suelo",
    phLevel: "Nivel de pH",
    rainfall: "Precipitación (mm)",
    season: "Temporada",
    generateRec: "Generar Recomendación",
    processingData: "Procesando Datos",
    runningKNN: "Ejecutando en el motor de recomendación KNN...",
    aiRecommendation: "Recomendación de IA",
    confidenceScore: "Puntuación de Confianza",
    estYield: "Rendimiento Est.",
    growthCycle: "Ciclo de Crecimiento del Cultivo",
    whyThisCrop: "¿Por qué este cultivo?",
    viewCropGuide: "Ver Guía del Cultivo",
    shopSeeds: "Comprar Semillas",
    fillFormPrompt: "Complete el formulario y haga clic en generar para ver las recomendaciones de IA.",
    loamy: "Franco", clay: "Arcilloso", sandy: "Arenoso", silt: "Limoso",
    kharif: "Kharif (Monzón)", rabi: "Rabi (Invierno)", zaid: "Zaid (Verano)"
  },
  HI: {
    title: "फसल सिफारिश एआई",
    desc: "मशीन लर्निंग-आधारित फसल सुझाव प्राप्त करने के लिए अपने खेत के पर्यावरणीय मापदंडों को दर्ज करें।",
    envData: "पर्यावरणीय डेटा",
    nitrogen: "नाइट्रोजन (N)",
    phosphorus: "फास्फोरस (P)",
    potassium: "पोटेशियम (K)",
    temperature: "तापमान (°C)",
    humidity: "आर्द्रता (%)",
    soilType: "मिट्टी का प्रकार",
    phLevel: "पीएच स्तर",
    rainfall: "वर्षा (मिमी)",
    season: "मौसम",
    generateRec: "सिफारिश जनरेट करें",
    processingData: "डेटा संसाधित किया जा रहा है",
    runningKNN: "केएनएन सिफारिश इंजन चला रहा है...",
    aiRecommendation: "एआई सिफारिश",
    confidenceScore: "आत्मविश्वास स्कोर",
    estYield: "अनुमानित उपज",
    growthCycle: "फसल विकास चक्र",
    whyThisCrop: "यही फसल क्यों?",
    viewCropGuide: "फसल गाइड देखें",
    shopSeeds: "बीज खरीदें",
    fillFormPrompt: "एआई सिफारिशें देखने के लिए फॉर्म भरें और जनरेट पर क्लिक करें।",
    loamy: "दोमट", clay: "चिकनी", sandy: "बलुआ", silt: "गाद वाली",
    kharif: "खरीफ", rabi: "रबी", zaid: "जायद"
  },
  TE: {
    title: "పంట సిఫార్సు AI",
    desc: "పంట సూచనలను పొందడానికి మీ ఫారమ్ యొక్క పర్యావరణ పారామితులను నమోదు చేయండి.",
    envData: "పర్యావరణ డేటా",
    nitrogen: "నత్రజని (N)",
    phosphorus: "భాస్వరం (P)",
    potassium: "పొటాషియం (K)",
    temperature: "ఉష్ణోగ్రత (°C)",
    humidity: "తేమ (%)",
    soilType: "నేల రకం",
    phLevel: "pH స్థాయి",
    rainfall: "వర్షపాతం (మిమీ)",
    season: "సీజన్",
    generateRec: "సిఫార్సును సృష్టించు",
    processingData: "డేటాను ప్రాసెస్ చేస్తోంది",
    runningKNN: "KNN సిఫార్సు ఇంజిన్ నడుస్తోంది...",
    aiRecommendation: "AI సిఫార్సు",
    confidenceScore: "विశ్వసనీయత స్కోర్",
    estYield: "అంచనా దిగుబడి",
    growthCycle: "పంట ఎదుగుదల చక్రం",
    whyThisCrop: "ఎందుకు ఈ పంట?",
    viewCropGuide: "పంట గైడ్ చూడండి",
    shopSeeds: "విత్తనాలు కొనండి",
    fillFormPrompt: "AI సిఫార్సులను చూడటానికి ఫారమ్ నింపి జనరేట్ క్లిక్ చేయండి.",
    loamy: "లోమీ", clay: "జిగట", sandy: "ఇసుక", silt: "సిల్ట్",
    kharif: "ఖరీఫ్", rabi: "రబీ", zaid: "జాయద్"
  },
  TA: {
    title: "பயிர் பரிந்துரை AI",
    desc: "பயிர் பரிந்துரைகளைப் பெற உங்கள் பண்ணையின் சுற்றுச்சூழல் அளவுруக்களை உள்ளிடவும்.",
    envData: "சுற்றுச்சூழல் தரவு",
    nitrogen: "நைட்ரஜன் (N)",
    phosphorus: "பாஸ்பரஸ் (P)",
    potassium: "பொட்டாசியம் (K)",
    temperature: "வெப்பநிலை (°C)",
    humidity: "ஈரப்பதம் (%)",
    soilType: "மண் வகை",
    phLevel: "pH அளவு",
    rainfall: "மழைப்பொழிவு (மிமீ)",
    season: "பருவம்",
    generateRec: "பரிந்துரையை உருவாக்கு",
    processingData: "தரவைச் செயலாக்குகிறது",
    runningKNN: "KNN பரிந்துரை இயந்திரத்தை இயக்குகிறது...",
    aiRecommendation: "AI பரிந்துரை",
    confidenceScore: "நம்பிக்கை மதிப்பெண்",
    estYield: "மதிப்பிடப்பட்ட மகசூல்",
    growthCycle: "பயிர் வளர்ச்சி சுழற்சி",
    whyThisCrop: "ஏன் இந்த பயிர்?",
    viewCropGuide: "பயிர் வழிகாட்டியைப் பார்",
    shopSeeds: "விதைகள் வாங்கு",
    fillFormPrompt: "AI பரிந்துரைகளைக் காண படிவத்தை பூர்த்தி செய்து உருவாக்கு என்பதைக் ક્લિક செய்க.",
    loamy: "வண்டல்", clay: "களிமண்", sandy: "மணல்", silt: "வண்டல் மண்",
    kharif: "காரிஃப்", rabi: "ரபி", zaid: "சையத்"
  },
  BN: {
    title: "ফসল সুপারিশ এআই",
    desc: "ফসলের পরামর্শ পেতে আপনার খামারের পরিবেশগত পরামিতিগুলি প্রবেশ করান।",
    envData: "পরিবেশগত তথ্য",
    nitrogen: "নাইট্রোজেন (N)",
    phosphorus: "ফসফরাস (P)",
    potassium: "পটাশিয়াম (K)",
    temperature: "তাপমাত্রা (°C)",
    humidity: "আর্দ্রতা (%)",
    soilType: "মাটির ধরণ",
    phLevel: "পিএইচ স্তর",
    rainfall: "বৃষ্টিপাত (মিমি)",
    season: "ঋতু",
    generateRec: "সুপারিশ তৈরি করুন",
    processingData: "তথ্য প্রক্রিয়াকরণ করা হচ্ছে",
    runningKNN: "KNN সুপারিশ ইঞ্জিনের মাধ্যমে চালানো হচ্ছে...",
    aiRecommendation: "এআই সুপারিশ",
    confidenceScore: "আত্মবিশ্বাস স্কোর",
    estYield: "আনুমানিক ফলন",
    growthCycle: "ফসলের বৃদ্ধি চক্র",
    whyThisCrop: "কেন এই ফসল?",
    viewCropGuide: "ফসল নির্দেশিকা দেখুন",
    shopSeeds: "বীজ কিনুন",
    fillFormPrompt: "এআই সুপারিশ দেখতে ফর্মটি পূরণ করুন এবং তৈরি করুন বোতামে ক্লিক করুন।",
    loamy: "দোআঁশ", clay: "এঁটেল", sandy: "বেলে", silt: "পলিমাটি",
    kharif: "খরিফ", rabi: "রবি", zaid: "জায়েদ"
  },
  MR: {
    title: "पीक शिफारस AI",
    desc: "पिकांच्या शिफारसी मिळवण्यासाठी तुमच्या शेतातील पर्यावरणीय निकष प्रविष्ट करा.",
    envData: "पर्यावरणीय डेटा",
    nitrogen: "नायट्रोजन (N)",
    phosphorus: "फॉस्फरस (P)",
    potassium: "पोटॅशियम (K)",
    temperature: "तापमान (°C)",
    humidity: "आर्द्रता (%)",
    soilType: "मातीचा प्रकार",
    phLevel: "pH पातळी",
    rainfall: "पाऊस (मिमी)",
    season: "हंगाम",
    generateRec: "शिफारस जनरेट करा",
    processingData: "डेटा प्रक्रिया करत आहे",
    runningKNN: "KNN शिफारस इंजिन चालवत आहे...",
    aiRecommendation: "AI शिफारस",
    confidenceScore: "आत्मविश्वास स्कोअर",
    estYield: "अंदाजे उत्पन्न",
    growthCycle: "पीक वाढीचे चक्र",
    whyThisCrop: "हेच पीक का?",
    viewCropGuide: "पीक मार्गदर्शक पहा",
    shopSeeds: "बियाणे खरेदी करा",
    fillFormPrompt: "AI शिफारसी पाहण्यासाठी फॉर्म भरा आणि जनरेट करा वर क्लिक करा.",
    loamy: "लोमी", clay: "चिकण", sandy: "वाळूची", silt: "पळसाची",
    kharif: "खरीप", rabi: "रब्बी", zaid: "झायद"
  },
  GU: {
    title: "પાક ભલામણ AI",
    desc: "પાકના સૂચનો મેળવવા માટે તમારા ખેતરના પર્યાવરણીય પરિમાણો દાખલ કરો.",
    envData: "પર્યાવરણીય માહિતી",
    nitrogen: "નાઇટ્રોજન (N)",
    phosphorus: "ફોસ્ફરસ (P)",
    potassium: "પોટેશિયમ (K)",
    temperature: "તાપમાન (°C)",
    humidity: "ભેજ (%)",
    soilType: "જમીનનો પ્રકાર",
    phLevel: "પીએચ સ્તર",
    rainfall: "વરસાદ (મીમી)",
    season: "ઋતુ",
    generateRec: "ભલામણ બનાવો",
    processingData: "માહિતી પ્રક્રિયામાં છે",
    runningKNN: "KNN ભલામણ એન્જિન ચાલી રહ્યું છે...",
    aiRecommendation: "AI ભલામણ",
    confidenceScore: "વિશ્વાસ સ્કોર",
    estYield: "અંદાજિત ઉપજ",
    growthCycle: "પાકનો વિકાસ ચક્ર",
    whyThisCrop: "શા માટે આ પાક?",
    viewCropGuide: "પાક માર્ગદર્શિકા જુઓ",
    shopSeeds: "બિયારણ ખરીદો",
    fillFormPrompt: "AI ભલામણો જોવા માટે ફોર્મ ભરો અને ભલામણ બનાવો પર ક્લિક કરો.",
    loamy: "ગોરાડુ", clay: "ચીકણી", sandy: "રેતાળ", silt: "કાંપવાળી",
    kharif: "ખરીફ", rabi: "રવી", zaid: "જાયદ"
  }
};

const CropRecommendation = () => {
  const navigate = useNavigate();
  const { language } = useAppStore();
  const t = (key) => pageTranslations[language]?.[key] || pageTranslations['EN']?.[key] || key;

  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    N: 80,
    P: 45,
    K: 40,
    temperature: 24,
    humidity: 65,
    ph: 6.5,
    rainfall: 180,
    soilType: 'Loamy',
    season: 'Kharif'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'soilType' || name === 'season' ? value : parseFloat(value) || 0
    }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setResult(null);
    setError(null);
    
    try {
      const hostname = window.location.hostname || '127.0.0.1';
      const response = await fetch(`http://${hostname}:5000/api/ai/recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to generate recommendation.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to backend failed. Please verify that the Flask server is running.');
    } finally {
      setIsGenerating(false);
    }
  };

  const translatedResult = result ? translateRecommendation(result, language) : null;

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('title')}</h1>
          <p className="text-gray-500 dark:text-gray-400">{t('desc')}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <GlassCard className="p-8">
            <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white border-b border-gray-100 dark:border-white/10 pb-4">{t('envData')}</h3>
            <form onSubmit={handleGenerate} className="space-y-5">
              
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">{t('nitrogen')}</label>
                  <input
                    type="number"
                    name="N"
                    value={formData.N}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none"
                    min="0"
                    max="140"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">{t('phosphorus')}</label>
                  <input
                    type="number"
                    name="P"
                    value={formData.P}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none"
                    min="5"
                    max="145"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">{t('potassium')}</label>
                  <input
                    type="number"
                    name="K"
                    value={formData.K}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none"
                    min="5"
                    max="205"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <ThermometerSun className="w-4 h-4 text-orange-500" /> {t('temperature')}
                  </label>
                  <input 
                    type="number" 
                    name="temperature"
                    value={formData.temperature}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none" 
                    step="0.1"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <CloudRain className="w-4 h-4 text-blue-400" /> {t('humidity')}
                  </label>
                  <input 
                    type="number" 
                    name="humidity"
                    value={formData.humidity}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none" 
                    min="14"
                    max="100"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('soilType')}</label>
                <select 
                  name="soilType"
                  value={formData.soilType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none"
                >
                  <option value="Loamy">{t('loamy')}</option>
                  <option value="Clay">{t('clay')}</option>
                  <option value="Sandy">{t('sandy')}</option>
                  <option value="Silt">{t('silt')}</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('phLevel')}</label>
                  <input 
                    type="number" 
                    name="ph"
                    value={formData.ph}
                    onChange={handleChange}
                    step="0.1" 
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none" 
                    min="3.5"
                    max="9.9"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('rainfall')}</label>
                  <input 
                    type="number" 
                    name="rainfall"
                    value={formData.rainfall}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none" 
                    min="20"
                    max="300"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('season')}</label>
                  <select 
                    name="season"
                    value={formData.season}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none"
                  >
                    <option value="Kharif">{t('kharif')}</option>
                    <option value="Rabi">{t('rabi')}</option>
                    <option value="Zaid">{t('zaid')}</option>
                  </select>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-500 bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button type="submit" className="w-full mt-4 py-3" isLoading={isGenerating}>
                {t('generateRec')}
              </Button>
            </form>
          </GlassCard>

          <div className="h-full">
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.div
                  key="generating"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center bg-leaf-green/5 dark:bg-leaf-green/10 rounded-3xl border border-leaf-green/20 min-h-[400px]"
                >
                  <div className="relative w-24 h-24 mb-6">
                    <div className="absolute inset-0 border-4 border-leaf-green/30 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-leaf-green border-t-transparent rounded-full animate-spin"></div>
                    <Sprout className="absolute inset-0 m-auto w-8 h-8 text-leaf-green animate-pulse" />
                  </div>
                  <h3 className="text-xl font-bold text-leaf-green mb-2">{t('processingData')}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{t('runningKNN')}</p>
                </motion.div>
              ) : translatedResult ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="h-full"
                >
                  <GlassCard className="h-full p-8 flex flex-col relative overflow-hidden bg-gradient-to-br from-white to-wheat-yellow/10 dark:from-dark-card dark:to-wheat-yellow/5 min-h-[400px]">
                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-leaf-green/10 rounded-full blur-2xl" />
                    
                    <h3 className="text-lg font-medium text-gray-500 mb-2">{t('aiRecommendation')}</h3>
                    <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-6 text-gradient">{translatedResult.crop}</h2>
                    
                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="bg-white/50 dark:bg-black/20 p-4 rounded-xl border border-white/20">
                        <p className="text-sm text-gray-500 mb-1">{t('confidenceScore')}</p>
                        <p className="text-2xl font-bold text-leaf-green">{translatedResult.confidence}%</p>
                      </div>
                      <div className="bg-white/50 dark:bg-black/20 p-4 rounded-xl border border-white/20">
                        <p className="text-sm text-gray-500 mb-1">{t('estYield')}</p>
                        <p className="text-xl font-bold text-gray-900 dark:text-white">{translatedResult.yieldPrediction}</p>
                      </div>
                    </div>

                    <div className="bg-white/50 dark:bg-black/20 p-4 rounded-xl border border-white/20 mb-8">
                      <p className="text-sm text-gray-500 mb-1">{t('growthCycle')}</p>
                      <p className="text-xl font-bold text-gray-900 dark:text-white">{translatedResult.duration}</p>
                    </div>

                    <div className="flex-1 space-y-3 mb-8">
                      <h4 className="font-semibold text-gray-900 dark:text-white">{t('whyThisCrop')}</h4>
                      {translatedResult.matchReasons.map((reason, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-light-green" />
                          <span className="text-gray-700 dark:text-gray-300 text-sm">{reason}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto flex gap-4">
                      <Button className="flex-1" onClick={() => navigate('/tools/harvest')}>{t('viewCropGuide')}</Button>
                      <Button variant="secondary" className="flex-1" onClick={() => navigate('/marketplace/shop')}>{t('shopSeeds')}</Button>
                    </div>
                  </GlassCard>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center bg-gray-50 dark:bg-white/5 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700 p-8 text-center min-h-[400px]">
                  <Leaf className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                  <p className="text-gray-500">{t('fillFormPrompt')}</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default CropRecommendation;
