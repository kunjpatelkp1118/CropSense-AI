import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Star, Search, Check } from 'lucide-react';
import { PageTransition } from '../components/common/PageTransition';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { useAppStore } from '../store/useAppStore';

const products = [
  // Seeds
  { id: 1, name: "Premium Wheat Seeds", category: "Seeds", price: 45.00, rating: 4.8, image: "/images/products/1.jpg", tag: "Bestseller" },
  { id: 2, name: "Organic Corn Seeds", category: "Seeds", price: 38.50, rating: 4.6, image: "/images/products/2.jpg" },
  { id: 3, name: "Tomato (Hybrid) Seeds", category: "Seeds", price: 12.00, rating: 4.9, image: "/images/products/3.jpg", tag: "New" },
  { id: 4, name: "Sweet Pepper Seeds", category: "Seeds", price: 18.00, rating: 4.7, image: "/images/products/4.jpg" },
  { id: 5, name: "Golden Sunflower Seeds", category: "Seeds", price: 15.00, rating: 4.4, image: "/images/products/5.jpg" },
  { id: 6, name: "Organic Soybean Seeds", category: "Seeds", price: 24.50, rating: 4.5, image: "/images/products/6.jpg" },
  { id: 7, name: "Aromatic Basmati Rice Seeds", category: "Seeds", price: 50.00, rating: 4.8, image: "/images/products/7.jpg" },
  { id: 8, name: "Irish Potato Tubers", category: "Seeds", price: 32.00, rating: 4.6, image: "/images/products/8.jpg" },
  { id: 9, name: "Long-Staple Cotton Seeds", category: "Seeds", price: 28.00, rating: 4.4, image: "/images/products/9.jpg" },
  { id: 10, name: "Spicy Chili Seeds", category: "Seeds", price: 14.50, rating: 4.7, image: "/images/products/10.jpg" },

  // Fertilizers
  { id: 11, name: "NPK 19-19-19 Soluble Fertilizer", category: "Fertilizers", price: 22.00, rating: 4.7, image: "/images/products/11.jpg" },
  { id: 12, name: "Silicon Bio-Fertilizer for Brown Spot", category: "Fertilizers", price: 26.50, rating: 4.5, image: "/images/products/12.jpg" },
  { id: 13, name: "Organic Neem Cake Fertilizer", category: "Fertilizers", price: 19.00, rating: 4.8, image: "/images/products/13.jpg", tag: "Organic" },
  { id: 14, name: "Soluble Gypsum (Calcium Boost)", category: "Fertilizers", price: 15.50, rating: 4.4, image: "/images/products/14.jpg" },
  { id: 15, name: "Epsom Salt (Magnesium Sulfate)", category: "Fertilizers", price: 10.00, rating: 4.3, image: "/images/products/15.jpg" },
  { id: 16, name: "Liquid Seaweed Extract Stimulant", category: "Fertilizers", price: 18.50, rating: 4.9, image: "/images/products/16.jpg", tag: "Top Rated" },
  { id: 17, name: "Bio-Phosphate Solubilizer", category: "Fertilizers", price: 21.00, rating: 4.6, image: "/images/products/17.jpg" },

  // Farmer Equipment
  { id: 18, name: "Backpack Sprayer (16L)", category: "Farmer Equipment", price: 65.00, rating: 4.8, image: "/images/products/18.jpg", tag: "Popular" },
  { id: 19, name: "Soil pH & Moisture Meter", category: "Farmer Equipment", price: 24.00, rating: 4.5, image: "/images/products/19.jpg" },
  { id: 20, name: "Automatic Drip Irrigation Kit", category: "Farmer Equipment", price: 120.00, rating: 4.9, image: "/images/products/20.jpg" },
  { id: 21, name: "Ergonomic Pruning Shears", category: "Farmer Equipment", price: 18.00, rating: 4.7, image: "/images/products/21.jpg" },
  { id: 22, name: "Premium Crop Bird Netting", category: "Farmer Equipment", price: 29.50, rating: 4.3, image: "/images/products/22.jpg" },
  { id: 23, name: "Yellow Sticky Insect Traps", category: "Farmer Equipment", price: 8.00, rating: 4.6, image: "/images/products/23.jpg" },

  // Treatments - Chemical / Biological
  { id: 24, name: "Mancozeb Blight Fungicide", category: "Treatments", price: 35.00, rating: 4.7, image: "/images/products/24.jpg", tag: "Blight Cure" },
  { id: 25, name: "Copper Rust Fungicide", category: "Treatments", price: 28.00, rating: 4.8, image: "/images/products/25.jpg" },
  { id: 26, name: "Propiconazole Gray Spot Fungicide", category: "Treatments", price: 42.00, rating: 4.6, image: "/images/products/26.jpg" },
  { id: 27, name: "Streptomycin Bactericide Spray", category: "Treatments", price: 48.50, rating: 4.7, image: "/images/products/27.jpg" },
  { id: 28, name: "Chlorothalonil Fungi Fungicide", category: "Treatments", price: 37.00, rating: 4.5, image: "/images/products/28.jpg" },
  { id: 29, name: "Bio-Nematicide Marigold Extract", category: "Treatments", price: 29.00, rating: 4.8, image: "/images/products/29.jpg", tag: "Bio-Active" },
  { id: 30, name: "Neem Oil Pest Control", category: "Treatments", price: 24.00, rating: 4.9, image: "/images/products/30.jpg", tag: "Organic" },
  { id: 31, name: "Metalaxyl Late Blight Fungicide", category: "Treatments", price: 46.00, rating: 4.8, image: "/images/products/31.jpg" },
  { id: 32, name: "Insecticidal Soap Vector Control", category: "Treatments", price: 16.00, rating: 4.4, image: "/images/products/32.jpg" },
  { id: 33, name: "Copper Hydroxide Bactericide", category: "Treatments", price: 33.50, rating: 4.6, image: "/images/products/33.jpg" },
  { id: 34, name: "Tricyclazole Leaf Blast Fungicide", category: "Treatments", price: 55.00, rating: 4.9, image: "/images/products/34.jpg", tag: "Blast Cure" },
  { id: 35, name: "Carbendazim Scald Fungicide", category: "Treatments", price: 39.00, rating: 4.5, image: "/images/products/35.jpg" },
  { id: 36, name: "Hexaconazole Narrow Spot Fungicide", category: "Treatments", price: 36.00, rating: 4.6, image: "/images/products/36.jpg" },
  { id: 37, name: "Chlorpyrifos Hispa Insecticide", category: "Treatments", price: 41.50, rating: 4.4, image: "/images/products/37.jpg" },
  { id: 38, name: "Validamycin Sheath Blight Fungicide", category: "Treatments", price: 34.00, rating: 4.7, image: "/images/products/38.jpg" },
  { id: 39, name: "Copper Bacterial Spot Fungicide", category: "Treatments", price: 32.50, rating: 4.5, image: "/images/products/39.jpg" },
  { id: 40, name: "Copper Early Blight Fungicide", category: "Treatments", price: 31.00, rating: 4.7, image: "/images/products/40.jpg" },
  { id: 41, name: "Organic Sulfur Leaf Mold Dust", category: "Treatments", price: 22.50, rating: 4.6, image: "/images/products/41.jpg" },
  { id: 42, name: "Chlorothalonil Septoria Fungicide", category: "Treatments", price: 38.00, rating: 4.6, image: "/images/products/42.jpg" },
  { id: 43, name: "Abamectin Spider Mite Miticide", category: "Treatments", price: 44.00, rating: 4.7, image: "/images/products/43.jpg" },
  { id: 44, name: "Azoxystrobin Target Spot Fungicide", category: "Treatments", price: 49.00, rating: 4.8, image: "/images/products/44.jpg" },
  { id: 45, name: "Plant Sanitizer Disinfectant", category: "Treatments", price: 19.50, rating: 4.5, image: "/images/products/45.jpg" },
  { id: 46, name: "Tebuconazole BlackPoint Seed Treatment", category: "Treatments", price: 39.50, rating: 4.6, image: "/images/products/46.jpg" },
  { id: 47, name: "Carboxin-Thiram Foot Rot Fungicide", category: "Treatments", price: 34.50, rating: 4.5, image: "/images/products/47.jpg" },
  { id: 48, name: "Propiconazole Leaf Blight Fungicide", category: "Treatments", price: 40.00, rating: 4.7, image: "/images/products/48.jpg" },
  { id: 49, name: "Trifloxystrobin Wheat Blast Fungicide", category: "Treatments", price: 52.00, rating: 4.8, image: "/images/products/49.jpg" },
  { id: 50, name: "Smut Gall Disinfectant", category: "Treatments", price: 27.00, rating: 4.5, image: "/images/products/50.jpg" },
  { id: 51, name: "Metalaxyl Mildew Spray", category: "Treatments", price: 31.50, rating: 4.6, image: "/images/products/51.jpg" },
  { id: 52, name: "Wettable Sulfur Powdery Mildew Spray", category: "Treatments", price: 25.00, rating: 4.7, image: "/images/products/52.jpg" },
  { id: 53, name: "Multi-Vitamin Crop Booster", category: "Treatments", price: 18.00, rating: 4.8, image: "/images/products/53.jpg" }
];

const Shop = () => {
  const { cart, addToCart } = useAppStore();
  const [addingId, setAddingId] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  
  const initialQuery = searchParams.get('search') || '';
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const navigate = useNavigate();

  // Sync state if URL query param changes
  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearchQuery(q);
      // Auto switch category to matching category if exact match is found
      if (q) {
        const matchingProduct = products.find(p => p.name.toLowerCase().includes(q.toLowerCase()));
        if (matchingProduct) {
          setSelectedCategory(matchingProduct.category);
        } else {
          setSelectedCategory('All');
        }
      }
    }
  }, [searchParams]);

  const handleAddToCart = (product) => {
    setAddingId(product.id);
    setTimeout(() => {
      addToCart(product);
      setAddingId(null);
    }, 800);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    setSearchParams(val ? { search: val } : {});
  };

  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto space-y-8 relative min-h-[70vh]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">E-Marketplace</h1>
            <p className="text-gray-500 dark:text-gray-400">Buy high-quality, lab-certified crop inputs and tools.</p>
          </div>
          
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search marketplace..." 
                className="pl-10 pr-4 py-2 bg-white dark:bg-dark-card border border-gray-200 dark:border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-leaf-green w-full md:w-64"
              />
            </div>
          </div>
        </div>

        {/* Category Selector Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide border-b border-gray-200 dark:border-white/10">
          {['All', 'Seeds', 'Fertilizers', 'Farmer Equipment', 'Treatments'].map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setSearchQuery('');
                setSearchParams({});
              }}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-leaf-green border-leaf-green text-white shadow-lg shadow-leaf-green/20'
                  : 'bg-white dark:bg-dark-card border-gray-200 dark:border-white/5 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <GlassCard key={product.id} className="flex flex-col group p-0 relative overflow-hidden">
              {product.tag && (
                <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full shadow-lg">
                  {product.tag}
                </div>
              )}
              
              <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-black/20">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>

              <div className="p-5 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs text-leaf-green font-semibold uppercase tracking-wider">{product.category}</span>
                  <div className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    {product.rating}
                  </div>
                </div>
                
                <h3 className="font-bold text-base text-gray-900 dark:text-white mb-1 leading-snug h-12 line-clamp-2">{product.name}</h3>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-auto pt-4">${product.price.toFixed(2)}</p>
                
                <Button 
                  onClick={() => handleAddToCart(product)}
                  className="w-full mt-4 flex items-center justify-center gap-2 relative overflow-hidden"
                  variant={addingId === product.id ? 'ghost' : 'primary'}
                  disabled={addingId === product.id}
                >
                  <AnimatePresence mode="wait">
                    {addingId === product.id ? (
                      <motion.div
                        key="added"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-2 text-leaf-green font-bold animate-pulse"
                      >
                        <Check className="w-5 h-5" /> Added
                      </motion.div>
                    ) : (
                      <motion.div
                        key="add"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-2"
                      >
                        <ShoppingCart className="w-5 h-5" /> {
                          product.category === 'Seeds' ? 'Buy Seed' : 
                          product.category === 'Treatments' ? 'Buy Treatment' : 'Buy Item'
                        }
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Button>
              </div>
            </GlassCard>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 text-lg">No products found matching "{searchQuery}".</p>
          </div>
        )}

        {/* Floating Cart Button at bottom right */}
        <AnimatePresence>
          <motion.button
            key="floating-cart"
            initial={{ scale: 0, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0, y: 50 }}
            onClick={() => navigate('/marketplace/checkout')}
            className="fixed bottom-6 right-6 z-50 bg-leaf-green hover:bg-leaf-green/90 text-white rounded-full px-6 py-4 shadow-2xl flex items-center gap-3 cursor-pointer transition-transform hover:scale-105 active:scale-95 group font-bold"
          >
            <ShoppingCart className="w-6 h-6 animate-pulse" />
            <span>My Cart ({cart.length})</span>
          </motion.button>
        </AnimatePresence>
      </div>
    </PageTransition>
  );
};

export default Shop;
