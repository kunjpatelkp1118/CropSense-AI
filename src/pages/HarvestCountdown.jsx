import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Timer, 
  CloudSun, 
  CheckCircle2, 
  ArrowRight, 
  Sprout, 
  AlertCircle, 
  BookOpen,
  Layers,
  Droplets,
  FlaskConical,
  ShieldAlert,
  Scissors
} from 'lucide-react';
import { PageTransition } from '../components/common/PageTransition';
import { GlassCard } from '../components/common/GlassCard';

const cropData = {
  wheat: {
    name: 'Premium Wheat',
    daysLeft: 28,
    totalDays: 120,
    stages: [
      { name: 'Sowing', completed: true },
      { name: 'Germination', completed: true },
      { name: 'Vegetative', completed: true },
      { name: 'Flowering', completed: true },
      { name: 'Maturation', completed: false, current: true },
      { name: 'Harvesting', completed: false }
    ],
    weatherAdvisory: 'Dry warm wind expected next week; highly favorable for grain dry-down.',
    planningTips: [
      'Stop irrigation 15 days before harvest to allow soil drying.',
      'Check grain moisture level; optimal harvest moisture is under 14%.',
      'Clean and sanitize grain storage bins to prevent weevil infestations.'
    ],
    yieldPlan: {
      soil: {
        title: 'Soil & Sowing Plan',
        desc: 'Deep plow up to 20 cm in summer to aerate and eradicate weeds. Sowing depth must be kept strictly at 4–5 cm. Loam to sandy clay loam soils are highly optimal.',
        action: 'Maintain soil pH in the range of 6.0 to 7.5.'
      },
      irrigation: {
        title: 'Irrigation Strategy',
        desc: 'Ensure 5 to 6 critical waterings. The most crucial stages are Crown Root Initiation (21 days post sowing), Tillering (40 days), Jointing (60 days), and Flowering (80 days).',
        action: 'Suspend all irrigation 15 days prior to harvest.'
      },
      nutrient: {
        title: 'Nutrient Program',
        desc: 'Administer balanced NPK fertilizer at a ratio of 120:60:40 kg/hectare. Top-dress half of the Nitrogen during the first irrigation (tillering phase).',
        action: 'Introduce Zinc Sulfate at 25 kg/hectare for micro-nutrient balance.'
      },
      protection: {
        title: 'Crop Protection',
        desc: 'Proactively monitor for Yellow Rust and Powdery Mildew. Spray propiconazole or copper-based fungicide at the first sign of leaf pustules.',
        action: 'Apply neem oil spray for organic aphid control.'
      },
      harvest: {
        title: 'Harvesting Strategy',
        desc: 'Harvest when grains are hard and dry (moisture content drops under 14%). Ensure harvesters are sanitized to avoid cross-contamination of grain stores.',
        action: 'Pre-treat storage silos with food-grade malathion.'
      }
    }
  },
  corn: {
    name: 'Organic Sweet Corn',
    daysLeft: 42,
    totalDays: 90,
    stages: [
      { name: 'Sowing', completed: true },
      { name: 'Germination', completed: true },
      { name: 'Vegetative', completed: true },
      { name: 'Flowering', completed: false, current: true },
      { name: 'Maturation', completed: false },
      { name: 'Harvesting', completed: false }
    ],
    weatherAdvisory: 'Moderate showers predicted; beneficial for kernel moisture content.',
    planningTips: [
      'Monitor silk condition to verify completion of the pollination stage.',
      'Inspect crop stalks for corn borer larvae or stalk rot indicators.',
      'Verify harvesters and silage cutters are serviced and ready.'
    ],
    yieldPlan: {
      soil: {
        title: 'Soil & Sowing Plan',
        desc: 'Plant seeds when soil temperature stays above 10°C. Silt loam to clay loam soils with high organic content yield the largest cobs.',
        action: 'Sow at a depth of 5 cm with row spacing of 75 cm.'
      },
      irrigation: {
        title: 'Irrigation Strategy',
        desc: 'Drought sensitivity peaks during silking and pollination. Ensure steady root zone moisture; standard irrigation should be every 7–10 days in dry cycles.',
        action: 'Provide overhead sprinkler or drip water to avoid soil erosion.'
      },
      nutrient: {
        title: 'Nutrient Program',
        desc: 'Heavy Nitrogen feeding crop. Apply NPK at 150:75:50 kg/hectare. Side-dress with Nitrogen at the V6 leaf stage (knee-high stage).',
        action: 'Incorporate composted steer manure for organic enrichment.'
      },
      protection: {
        title: 'Crop Protection',
        desc: 'Regularly inspect stalks for Corn Borer and Earworm. Use pheromone traps to identify infestations early. Apply Bacillus thuringiensis (Bt) for worm control.',
        action: 'Remove and burn plants showing signs of Common Smut galls.'
      },
      harvest: {
        title: 'Harvesting Strategy',
        desc: 'Harvest sweet corn in the morning when sugar levels are highest. Verify kernels are plump and milky when pierced (milky stage).',
        action: 'Cool corn immediately to 4°C to preserve sweetness.'
      }
    }
  },
  tomato: {
    name: 'Hybrid Salad Tomato',
    daysLeft: 12,
    totalDays: 75,
    stages: [
      { name: 'Sowing', completed: true },
      { name: 'Germination', completed: true },
      { name: 'Vegetative', completed: true },
      { name: 'Flowering', completed: true },
      { name: 'Maturation', completed: true },
      { name: 'Harvesting', completed: false, current: true }
    ],
    weatherAdvisory: 'High relative humidity warning; monitor closely for early blight outbreak.',
    planningTips: [
      'Pick mature red tomatoes daily to encourage continuous vine production.',
      'Reduce irrigation amount to prevent skin cracking and flavor dilution.',
      'Inspect support stakes and trellis ties under fruit weight load.'
    ],
    yieldPlan: {
      soil: {
        title: 'Soil & Sowing Plan',
        desc: 'Transplant sturdy, disease-free seedlings into raised beds. Use black plastic mulch to suppress weeds, retain heat, and conserve moisture.',
        action: 'Keep soil pH at 6.0 to 6.8 with good organic drainage.'
      },
      irrigation: {
        title: 'Irrigation Strategy',
        desc: 'Provide consistent drip irrigation (2.5–5 cm water per week). Avoid overhead watering to prevent fungal spread on leaves and stems.',
        action: 'Implement deep watering to promote strong taproots.'
      },
      nutrient: {
        title: 'Nutrient Program',
        desc: 'Apply NPK at 80:120:100 kg/hectare. High Phosphorus encourages blooming. Boost Calcium availability to prevent Blossom End Rot.',
        action: 'Incorporate soluble gypsum at root level for calcium.'
      },
      protection: {
        title: 'Crop Protection',
        desc: 'Prune lower leaves up to 45 cm high to improve air circulation. Apply copper-based fungicide to suppress Early Blight and Septoria leaf spot.',
        action: 'Release predatory ladybugs to suppress aphid populations.'
      },
      harvest: {
        title: 'Harvesting Strategy',
        desc: 'Harvest when tomatoes are 90% colored (firm red stage). Pick with stalks attached if storing for multiple days to prevent mechanical damage.',
        action: 'Store harvested tomatoes at 12–15°C; never refrigerate.'
      }
    }
  },
  sunflower: {
    name: 'Oil-rich Sunflower',
    daysLeft: 35,
    totalDays: 100,
    stages: [
      { name: 'Sowing', completed: true },
      { name: 'Germination', completed: true },
      { name: 'Vegetative', completed: true },
      { name: 'Flowering', completed: true },
      { name: 'Maturation', completed: false, current: true },
      { name: 'Harvesting', completed: false }
    ],
    weatherAdvisory: 'Sunny skies ahead; optimal solar radiation for oil concentration development.',
    planningTips: [
      'Monitor head color; back of heads should turn yellow-brown before harvesting.',
      'Apply bird netting or mesh covers over prime seed heads if birds are active.',
      'Prepare drying sheets to air-dry harvested seeds.'
    ],
    yieldPlan: {
      soil: {
        title: 'Soil & Sowing Plan',
        desc: 'Sunflowers thrive in deep, well-drained soil with a pH of 6.0 to 7.5. Deep roots require free-draining sandy loam or clay loam soil.',
        action: 'Sow seeds 2.5 cm deep with 30 cm spacing between plants.'
      },
      irrigation: {
        title: 'Irrigation Strategy',
        desc: 'Moderate watering required. Ensure ample moisture during head development and flowering. Drought during these phases reduces seed oil content.',
        action: 'Water deeply once a week rather than light daily sprays.'
      },
      nutrient: {
        title: 'Nutrient Program',
        desc: 'Apply NPK at 80:60:40 kg/hectare. Sunflowers have a moderate nitrogen requirement but a critical need for Boron to prevent head deformity.',
        action: 'Foliar spray Borax (0.2%) at pre-bud stage.'
      },
      protection: {
        title: 'Crop Protection',
        desc: 'Inspect heads for Head Moth caterpillars and Sclerotinia rot. Use bird netting or mesh covers to prevent bird feeding losses on mature seed heads.',
        action: 'Remove and burn infected stalks to limit rot spreading.'
      },
      harvest: {
        title: 'Harvesting Strategy',
        desc: 'Harvest when the back of the seed head turns dark yellow/brown and outer bracts dry. Cut the head off leaving 10 cm of stem attached.',
        action: 'Hang heads upside down in a warm, dry room to cure.'
      }
    }
  },
  rice: {
    name: 'Aromatic Basmati Rice',
    daysLeft: 60,
    totalDays: 150,
    stages: [
      { name: 'Sowing', completed: true },
      { name: 'Germination', completed: true },
      { name: 'Vegetative', completed: false, current: true },
      { name: 'Flowering', completed: false },
      { name: 'Maturation', completed: false },
      { name: 'Harvesting', completed: false }
    ],
    weatherAdvisory: 'Monsoon inflow starting; maintain sound drainage channels to prevent field floods.',
    planningTips: [
      'Keep water level consistent at 5-10 cm during the vegetative stage.',
      'Apply final nitrogen top-dressing before the panicle initiation phase.',
      'Monitor water quality and check for root rot signs.'
    ],
    yieldPlan: {
      soil: {
        title: 'Soil & Sowing Plan',
        desc: 'Clayey or clay loam soils that can retain water are essential. Laser-level fields to ensure uniform water depth and crop growth.',
        action: 'Maintain seed beds and transplant healthy 25-day-old seedlings.'
      },
      irrigation: {
        title: 'Irrigation Strategy',
        desc: 'Maintain standing water at 5–10 cm depth throughout tillering and flowering. Basmati rice is highly sensitive to dry soil during reproductive phases.',
        action: 'Drain field completely 10–12 days prior to harvesting.'
      },
      nutrient: {
        title: 'Nutrient Program',
        desc: 'Apply NPK at 100:50:50 kg/hectare. Zinc Deficiency (Khaira disease) is common. Apply Zinc Sulfate to resolve leaf discoloration.',
        action: 'Top-dress with urea (Nitrogen) in 3 equal splits.'
      },
      protection: {
        title: 'Crop Protection',
        desc: 'Monitor for Rice Blast, Stem Borer, and Leaf Folder. Spray validamycin or hexaconazole for sheath blight control at panicle stage.',
        action: 'Introduce biological controls like Trichogramma cards.'
      },
      harvest: {
        title: 'Harvesting Strategy',
        desc: 'Harvest when 80–85% of grains in the panicle turn golden/straw-colored. Thresh promptly to prevent grain cracking and sun-checking.',
        action: 'Dry grains in shade to maintain optimal milling recovery.'
      }
    }
  },
  potato: {
    name: 'Irish Potato',
    daysLeft: 34,
    totalDays: 90,
    stages: [
      { name: 'Sowing', completed: true },
      { name: 'Germination', completed: true },
      { name: 'Vegetative', completed: true },
      { name: 'Flowering', completed: true },
      { name: 'Maturation', completed: false, current: true },
      { name: 'Harvesting', completed: false }
    ],
    weatherAdvisory: 'Cooler night temperatures expected; highly beneficial for tuber bulking and development.',
    planningTips: [
      'Monitor soil moisture to prevent common scab disease and root asphyxia.',
      'Look out for early signs of late blight on lower leaf undersides.',
      'Keep soil hilled around plant bases to protect developing tubers from sunlight.'
    ],
    yieldPlan: {
      soil: {
        title: 'Soil & Sowing Plan',
        desc: 'Plant seed potatoes in loose, well-drained, sandy loam soils with pH 5.0 to 6.0. Hill soil around plants to support tuber development and prevent greening.',
        action: 'Keep hills at 15-20 cm high and weed-free.'
      },
      irrigation: {
        title: 'Irrigation Strategy',
        desc: 'Maintain uniform soil moisture. Avoid waterlogging which causes rot, but ensure adequate watering during critical tuber initiation and bulking stages.',
        action: 'Use drip irrigation to keep soil moist but not soggy.'
      },
      nutrient: {
        title: 'Nutrient Program',
        desc: 'Apply NPK at 120:100:150 kg/hectare. Potatoes require high Potassium for premium size, dry matter content, and skin quality.',
        action: 'Side-dress with Potassium during tuber initiation.'
      },
      protection: {
        title: 'Crop Protection',
        desc: 'Regularly spray copper-based or metalaxyl systemic fungicides to prevent Late Blight. Treat fields for beetles or aphids using organic neem oil.',
        action: 'Spray preventative fungicide every 10-14 days.'
      },
      harvest: {
        title: 'Harvesting Strategy',
        desc: 'Harvest when vines have naturally died down. Allow tubers to cure in dry, shaded conditions for 10-14 days to thicken skin for storage.',
        action: 'Store in a dark, cool, well-ventilated warehouse.'
      }
    }
  },
  soybean: {
    name: 'Organic Soybean',
    daysLeft: 48,
    totalDays: 110,
    stages: [
      { name: 'Sowing', completed: true },
      { name: 'Germination', completed: true },
      { name: 'Vegetative', completed: true },
      { name: 'Flowering', completed: false, current: true },
      { name: 'Maturation', completed: false },
      { name: 'Harvesting', completed: false }
    ],
    weatherAdvisory: 'Consistent sunny days ahead; supports healthy nitrogen-fixing root nodule activity.',
    planningTips: [
      'Inspect foliage for leaf-roller caterpillars, beetles, and rust spores.',
      'Verify crop canopy closure to suppress late-season weed growth.',
      'Ensure steady irrigation supply during early pod development.'
    ],
    yieldPlan: {
      soil: {
        title: 'Soil & Sowing Plan',
        desc: 'Sow seeds 2.5-3 cm deep when soil temp reaches 15°C. Needs loose, loamy soil with a pH of 6.0-6.8.',
        action: 'Inoculate seeds with Rhizobium bacteria before sowing.'
      },
      irrigation: {
        title: 'Irrigation Strategy',
        desc: 'Water demands peak during flowering and pod development. Insufficient moisture during pod-fill reduces seed size and yield.',
        action: 'Maintain soil moisture at 65% capacity.'
      },
      nutrient: {
        title: 'Nutrient Program',
        desc: 'Soybeans fix their own Nitrogen. Apply NPK at 20:60:60 kg/hectare. Focus primarily on Phosphorus and Potassium.',
        action: 'Incorporate sulfur and calcium for premium seed quality.'
      },
      protection: {
        title: 'Crop Protection',
        desc: 'Monitor for pod borers and stink bugs. Use organic Bacillus thuringiensis (Bt) for caterpillars and neem oil for vector insects.',
        action: 'Monitor weekly starting from the vegetative stage.'
      },
      harvest: {
        title: 'Harvesting Strategy',
        desc: 'Harvest when 95% of pods turn mature brown and seeds rattle inside. Harvest at 13-14% seed moisture to avoid splits.',
        action: 'Adjust combine speed to minimize seed cracks.'
      }
    }
  },
  cotton: {
    name: 'Long-Staple Cotton',
    daysLeft: 72,
    totalDays: 160,
    stages: [
      { name: 'Sowing', completed: true },
      { name: 'Germination', completed: true },
      { name: 'Vegetative', completed: false, current: true },
      { name: 'Flowering', completed: false },
      { name: 'Maturation', completed: false },
      { name: 'Harvesting', completed: false }
    ],
    weatherAdvisory: 'Dry weather and high sunshine hours expected; excellent for early boll development.',
    planningTips: [
      'Scout leaf surfaces for pink bollworm moths and whiteflies.',
      'Monitor plant height to plan growth regulator applications.',
      'Perform soil checks to evaluate nitrogen reserves.'
    ],
    yieldPlan: {
      soil: {
        title: 'Soil & Sowing Plan',
        desc: 'Plant in deep, fertile soils with good water-holding capacity. Cotton prefers deep loam or clay loam with pH 6.0-7.5.',
        action: 'Sow at 2-3 cm depth in ridges.'
      },
      irrigation: {
        title: 'Irrigation Strategy',
        desc: 'Critical water phases are flowering and boll development. Suspend irrigation when bolls begin to crack open to prevent fiber rot.',
        action: 'Use furrow irrigation or sub-surface drip systems.'
      },
      nutrient: {
        title: 'Nutrient Program',
        desc: 'Apply NPK at 100:50:50 kg/hectare. Side-dress with Nitrogen during squaring and early flowering.',
        action: 'Foliar spray Zinc and Boron for boll retention.'
      },
      protection: {
        title: 'Crop Protection',
        desc: 'Highly susceptible to Bollworms and Whiteflies. Deploy pheromone traps and use Bt cotton hybrids or spinosad sprays.',
        action: 'Spray only when pest levels exceed economic thresholds.'
      },
      harvest: {
        title: 'Harvesting Strategy',
        desc: 'Harvest when 60-70% of bolls have opened. Ensure fibers are dry before picking. Avoid harvesting during high humidity to preserve lint color.',
        action: 'Store in dry modules covered with tarps.'
      }
    }
  },
  chili: {
    name: 'Spicy Chili Pepper',
    daysLeft: 25,
    totalDays: 85,
    stages: [
      { name: 'Sowing', completed: true },
      { name: 'Germination', completed: true },
      { name: 'Vegetative', completed: true },
      { name: 'Flowering', completed: true },
      { name: 'Maturation', completed: false, current: true },
      { name: 'Harvesting', completed: false }
    ],
    weatherAdvisory: 'Scattered warm showers expected; watch for damping-off or leaf spot diseases.',
    planningTips: [
      'Stake heavy branches loaded with ripening green and red peppers.',
      'Observe foliage for thrips, mites, or leaf curl symptoms.',
      'Prune top shoots to encourage bushy lateral branching.'
    ],
    yieldPlan: {
      soil: {
        title: 'Soil & Sowing Plan',
        desc: 'Transplant healthy 35-40 day seedlings into raised beds. Requires well-aerated loam soil rich in organic compost with pH 6.0-7.0.',
        action: 'Keep rows spaced at 60 cm.'
      },
      irrigation: {
        title: 'Irrigation Strategy',
        desc: 'Provide consistent moisture via drip irrigation. Avoid water stress during flowering, which causes flower and fruit drop.',
        action: 'Water every 3-5 days in dry spells.'
      },
      nutrient: {
        title: 'Nutrient Program',
        desc: 'Apply NPK at 80:60:60 kg/hectare. High Potassium improves pungency, color, and shelf-life of harvested chilis.',
        action: 'Apply organic compost booster at vegetative stage.'
      },
      protection: {
        title: 'Crop Protection',
        desc: 'Inspect for Thrips and Mites causing Leaf Curl. Spray neem oil or extract-based biopesticides preventing viral vector carriers.',
        action: 'Introduce yellow sticky traps to catch whiteflies.'
      },
      harvest: {
        title: 'Harvesting Strategy',
        desc: 'Pick chilis when firm and fully colored (either shiny green or bright red depending on market demand).',
        action: 'Pick in dry weather and handle with gloves.'
      }
    }
  }
};

import { useAppStore } from '../store/useAppStore';
import { harvestTranslations } from '../utils/harvestTranslations';

const HarvestCountdown = () => {
  const { language } = useAppStore();
  const t = harvestTranslations[language] || harvestTranslations.EN;

  const [selectedCrop, setSelectedCrop] = useState('wheat');
  const [activePlanTab, setActivePlanTab] = useState('soil');
  const crop = cropData[selectedCrop];
  const translatedCrop = t.crops[selectedCrop] || t.crops.wheat;

  const progress = ((crop.totalDays - crop.daysLeft) / crop.totalDays) * 100;

  const planTabs = [
    { id: 'soil', label: t.soilTab, icon: Layers },
    { id: 'irrigation', label: t.irrigationTab, icon: Droplets },
    { id: 'nutrient', label: t.nutrientTab, icon: FlaskConical },
    { id: 'protection', label: t.protectionTab, icon: ShieldAlert },
    { id: 'harvest', label: t.harvestTab, icon: Scissors }
  ];

  const formatDayOf = (day, total) => {
    if (language === 'ES') return `Día ${day} de ${total}`;
    if (language === 'HI') return `दिन ${day} (कुल ${total})`;
    if (language === 'TE') return `రోజు ${day} (మొత్తం ${total})`;
    if (language === 'TA') return `நாள் ${day} (மொத்தம் ${total})`;
    if (language === 'BN') return `दिन ${day} (মোট ${total})`;
    if (language === 'MR') return `दिवस ${day} (एकूण ${total})`;
    if (language === 'GU') return `દિવસ ${day} (કુલ ${total})`;
    return `Day ${day} of ${total}`;
  };

  const getTimelineTitle = (cropName) => {
    if (language === 'ES') return `Línea de Tiempo del Ciclo de ${cropName}`;
    if (language === 'HI') return `${cropName} चक्र समयरेखा`;
    if (language === 'TE') return `${cropName} చక్ర కాలక్రమం`;
    if (language === 'TA') return `${cropName} சுழற்சி காலவரிசை`;
    if (language === 'BN') return `${cropName} চক্র সময়রেখা`;
    if (language === 'MR') return `${cropName} चक्र वेळापत्रक`;
    if (language === 'GU') return `${cropName} ચક્ર સમયરેખા`;
    return `${cropName} Cycle Timeline`;
  };

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">{t.title}</h1>
            <p className="text-gray-500 dark:text-gray-400">{t.subtitle}</p>
          </div>
        </div>

        {/* Crop Select Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {Object.keys(cropData).map((key) => (
            <button
              key={key}
              onClick={() => {
                setSelectedCrop(key);
                setActivePlanTab('soil'); // reset plan tab on crop switch
              }}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl whitespace-nowrap text-sm font-semibold transition-all border ${
                selectedCrop === key
                  ? 'bg-leaf-green border-leaf-green text-white shadow-lg shadow-leaf-green/20'
                  : 'bg-white dark:bg-dark-card border-gray-200 dark:border-white/5 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/10'
              }`}
            >
              <Sprout className="w-4 h-4" />
              {t.crops[key]?.name || cropData[key].name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedCrop}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="col-span-1 lg:col-span-2 space-y-6"
            >
              {/* Countdown circle card */}
              <GlassCard className="p-8 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-leaf-green/10 rounded-full blur-3xl pointer-events-none" />
                
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-leaf-green" /> {getTimelineTitle(translatedCrop.name)}
                </h2>

                <div className="relative w-60 h-60 md:w-64 md:h-64 mb-8">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle 
                      cx="50" cy="50" r="45" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="6" 
                      className="text-gray-200 dark:text-white/10" 
                    />
                    <motion.circle 
                      cx="50" cy="50" r="45" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="6" 
                      strokeLinecap="round"
                      className="text-leaf-green"
                      initial={{ strokeDasharray: "283", strokeDashoffset: "283" }}
                      animate={{ strokeDashoffset: 283 - (283 * progress) / 100 }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Timer className="w-8 h-8 text-leaf-green mb-2" />
                    <span className="text-5xl font-black text-gray-900 dark:text-white">{crop.daysLeft}</span>
                    <span className="text-gray-500 font-medium text-sm">{t.daysToGo}</span>
                  </div>
                </div>

                <div className="w-full max-w-md">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">{formatDayOf(crop.totalDays - crop.daysLeft, crop.totalDays)}</span>
                    <span className="font-semibold text-leaf-green">{Math.round(progress)}% {t.growthCycleComplete}</span>
                  </div>
                  <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-light-green to-leaf-green" 
                    />
                  </div>
                </div>
              </GlassCard>

              {/* Yield Maximization Plan (Interactive tabs) */}
              <GlassCard className="p-6">
                <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
                  <BookOpen className="w-5 h-5 text-leaf-green" /> {t.yieldMaxPlan}
                </h3>
                
                {/* Plan navigation tabs */}
                <div className="flex gap-2 overflow-x-auto pb-4 border-b border-gray-100 dark:border-white/10 mb-6">
                  {planTabs.map((tab) => {
                    const TabIcon = tab.icon;
                    const isSelected = activePlanTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActivePlanTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                          isSelected
                            ? 'bg-leaf-green/10 text-leaf-green'
                            : 'text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'
                        }`}
                      >
                        <TabIcon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Plan Content */}
                <div className="min-h-[140px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePlanTab}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.15 }}
                      className="space-y-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-leaf-green/10 flex items-center justify-center text-leaf-green shrink-0">
                          {React.createElement(planTabs.find(t => t.id === activePlanTab).icon, { className: 'w-6 h-6' })}
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                            {translatedCrop[activePlanTab].title}
                          </h4>
                          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                            {translatedCrop[activePlanTab].desc}
                          </p>
                        </div>
                      </div>
                      <div className="bg-leaf-green/5 border border-leaf-green/10 rounded-xl p-4 flex gap-3 items-center">
                        <CheckCircle2 className="w-5 h-5 text-leaf-green shrink-0" />
                        <p className="text-xs text-leaf-green dark:text-light-green font-bold uppercase tracking-wider">
                          {t.recommendedAction} <span className="normal-case font-normal text-gray-700 dark:text-gray-300 text-sm ml-1">{translatedCrop[activePlanTab].action}</span>
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </GlassCard>
            </motion.div>
          </AnimatePresence>

          <div className="space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCrop}
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Growth Stage Log */}
                <GlassCard className="p-6">
                  <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
                    <ArrowRight className="w-5 h-5 text-leaf-green" /> {t.growthStageLog}
                  </h3>
                  <div className="space-y-0 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-leaf-green before:via-leaf-green/50 before:to-transparent">
                    {crop.stages.map((stage, idx) => (
                      <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active py-3">
                        <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-dark-bg shrink-0 z-10 shadow ml-0 md:mx-auto ${
                          stage.completed ? 'bg-leaf-green' : stage.current ? 'bg-amber-500' : 'bg-gray-200 dark:bg-gray-700'
                        }`}>
                          {stage.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-white" />
                          ) : (
                            <div className={`w-3 h-3 rounded-full ${stage.current ? 'bg-white animate-pulse' : 'bg-transparent'}`} />
                          )}
                        </div>
                        <div className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] px-4 ${
                          stage.current 
                            ? 'font-bold text-amber-600 dark:text-amber-400' 
                            : stage.completed 
                              ? 'text-gray-900 dark:text-white font-medium' 
                              : 'text-gray-400 dark:text-gray-600'
                        }`}>
                          {t.stages[stage.name] || stage.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Weather alert banner */}
                <GlassCard className="p-6 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-dark-card border border-blue-100 dark:border-blue-900/30">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-blue-900 dark:text-blue-100">
                    <CloudSun className="w-5 h-5 text-blue-500" /> {t.weatherImpactAlert}
                  </h3>
                  <div className="flex gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-800/85 dark:text-blue-200/80 leading-relaxed font-medium">
                      {translatedCrop.weatherAdvisory}
                    </p>
                  </div>
                </GlassCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default HarvestCountdown;
