/**
 * Maps CNN classification classes and disease names to exact product names in the marketplace.
 * Covers all classes from class_mappings.json and offline heuristics.
 */
export const diseaseToProductMap = {
  // Maize / Corn
  "maize_Blight": "Mancozeb Blight Fungicide",
  "maize_Common_Rust": "Copper Rust Fungicide",
  "maize_Gray_Leaf_Spot": "Propiconazole Gray Spot Fungicide",
  "maize_Healthy": "Organic Neem Cake",
  "maize_CommonSmut": "Smut Gall Disinfectant",
  "maize_SouthernLeafBlight": "Mancozeb Blight Fungicide",

  // Potato
  "potato_Bacteria": "Streptomycin Bactericide Spray",
  "potato_Fungi": "Chlorothalonil Fungi Fungicide",
  "potato_Healthy": "Silicon Plant Booster",
  "potato_Nematode": "Bio-Nematicide Marigold Extract",
  "potato_Pest": "Neem Oil Pest Control",
  "potato_Phytopthora": "Metalaxyl Late Blight Fungicide",
  "potato_Virus": "Insecticidal Soap Vector Control",

  // Rice
  "rice_Bacterial Leaf Blight": "Copper Hydroxide Bactericide",
  "rice_Brown Spot": "Silicon Bio-Fertilizer for Brown Spot",
  "rice_Healthy Rice Leaf": "Premium Rice Bio-Stimulant",
  "rice_Leaf Blast": "Tricyclazole Leaf Blast Fungicide",
  "rice_Leaf scald": "Carbendazim Scald Fungicide",
  "rice_Narrow Brown Leaf Spot": "Hexaconazole Narrow Spot Fungicide",
  "rice_Rice Hispa": "Chlorpyrifos Hispa Insecticide",
  "rice_Sheath Blight": "Validamycin Sheath Blight Fungicide",

  // Tomato
  "tomato_bacterial spot": "Copper Bacterial Spot Fungicide",
  "tomato_early blight": "Copper Early Blight Fungicide",
  "tomato_healthy": "Premium Hybrid Tomato Seeds",
  "tomato_late blight": "Mancozeb Late Blight Fungicide",
  "tomato_leaf mold": "Organic Sulfur Leaf Mold Dust",
  "tomato_septoria leaf spot": "Chlorothalonil Septoria Fungicide",
  "tomato_spider mites two-spotted spider mite": "Abamectin Spider Mite Miticide",
  "tomato_target spot": "Azoxystrobin Target Spot Fungicide",
  "tomato_tomato mosaic virus": "Plant Sanitizer Disinfectant",
  "tomato_tomato yellow leaf curl virus": "Yellow Sticky Insect Traps",

  // Wheat
  "wheat_BlackPoint": "Tebuconazole BlackPoint Seed Treatment",
  "wheat_FusariumFootRot": "Carboxin-Thiram Foot Rot Fungicide",
  "wheat_HealthyLeaf": "Premium Micronutrient Foliar Spray",
  "wheat_LeafBlight": "Propiconazole Leaf Blight Fungicide",
  "wheat_WheatBlast": "Trifloxystrobin Wheat Blast Fungicide",
  "wheat_LeafRust": "Copper Rust Fungicide",
  "wheat_PowderyMildew": "Wettable Sulfur Powdery Mildew Spray",
  "wheat_SeptoriaBlight": "Chlorothalonil Septoria Fungicide",

  // Sunflower Heuristics
  "sunflower_DownyMildew": "Metalaxyl Mildew Spray",
  "sunflower_Rust": "Copper Rust Fungicide",

  // Others
  "others_non_crop": "Multi-Vitamin Crop Booster"
};

/**
 * Normalizes input text to find matching treatment product name.
 * @param {string} rawClass - The raw model output class (e.g. 'potato_Phytopthora')
 * @param {string} diseaseName - The human readable disease name (e.g. 'Leaf Rust (Puccinia)')
 * @returns {string} The exact marketplace product name.
 */
export const getTreatmentProduct = (rawClass, diseaseName) => {
  if (rawClass && diseaseToProductMap[rawClass]) {
    return diseaseToProductMap[rawClass];
  }

  // Attempt fuzzy checks on rawClass
  if (rawClass) {
    const cleanClass = rawClass.trim();
    if (diseaseToProductMap[cleanClass]) return diseaseToProductMap[cleanClass];

    // Try finding keys that are substrings of the class
    for (const key of Object.keys(diseaseToProductMap)) {
      if (cleanClass.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(cleanClass.toLowerCase())) {
        return diseaseToProductMap[key];
      }
    }
  }

  // Try checking diseaseName
  if (diseaseName) {
    const cleanName = diseaseName.toLowerCase();
    
    if (cleanName.includes("blight")) {
      if (cleanName.includes("tomato") || cleanName.includes("early")) return "Copper Early Blight Fungicide";
      if (cleanName.includes("late") || cleanName.includes("phytopthora")) return "Metalaxyl Late Blight Fungicide";
      return "Mancozeb Blight Fungicide";
    }
    if (cleanName.includes("rust")) return "Copper Rust Fungicide";
    if (cleanName.includes("mildew")) {
      if (cleanName.includes("downy")) return "Metalaxyl Mildew Spray";
      return "Wettable Sulfur Powdery Mildew Spray";
    }
    if (cleanName.includes("blast")) return "Tricyclazole Leaf Blast Fungicide";
    if (cleanName.includes("scald")) return "Carbendazim Scald Fungicide";
    if (cleanName.includes("smut")) return "Smut Gall Disinfectant";
    if (cleanName.includes("mold")) return "Organic Sulfur Leaf Mold Dust";
    if (cleanName.includes("spot")) {
      if (cleanName.includes("bacterial")) return "Copper Bacterial Spot Fungicide";
      if (cleanName.includes("target")) return "Azoxystrobin Target Spot Fungicide";
      if (cleanName.includes("septoria")) return "Chlorothalonil Septoria Fungicide";
      if (cleanName.includes("brown")) return "Silicon Bio-Fertilizer for Brown Spot";
      return "Propiconazole Gray Spot Fungicide";
    }
    if (cleanName.includes("mite")) return "Abamectin Spider Mite Miticide";
    if (cleanName.includes("virus")) {
      if (cleanName.includes("yellow") || cleanName.includes("curl")) return "Yellow Sticky Insect Traps";
      return "Plant Sanitizer Disinfectant";
    }
    if (cleanName.includes("bacteria")) return "Streptomycin Bactericide Spray";
    if (cleanName.includes("nematode")) return "Bio-Nematicide Marigold Extract";
    if (cleanName.includes("pest") || cleanName.includes("hispa")) return "Neem Oil Pest Control";
    if (cleanName.includes("fungi")) return "Chlorothalonil Fungi Fungicide";
    if (cleanName.includes("foot rot") || cleanName.includes("fusarium")) return "Carboxin-Thiram Foot Rot Fungicide";
    if (cleanName.includes("blackpoint") || cleanName.includes("black point")) return "Tebuconazole BlackPoint Seed Treatment";
  }

  // Final fallback
  return "Multi-Vitamin Crop Booster";
};
