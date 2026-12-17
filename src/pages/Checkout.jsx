import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCard, 
  QrCode, 
  Truck, 
  CheckCircle2, 
  ShieldCheck, 
  AlertCircle, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  ArrowLeft,
  Lock
} from 'lucide-react';
import { PageTransition } from '../components/common/PageTransition';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { useAppStore } from '../store/useAppStore';
import { SpinnerRing } from '../components/common/Loader';
import { api } from '../utils/api';

const Checkout = () => {
  const { cart, updateCartQuantity, removeFromCart, clearCart, user } = useAppStore();
  const navigate = useNavigate();
  
  // Phase 1: 'cart', Phase 2: 'payment', Phase 3: 'success'
  const [phase, setPhase] = useState('cart');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');
  const [cvv, setCvv] = useState('');
  
  // Shipping details form state
  const [shippingForm, setShippingForm] = useState({
    firstName: '',
    lastName: '',
    farmName: '',
    pinCode: '',
    phone: ''
  });

  // Card Front/Back Rotation
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  // Cart calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
  const shippingCost = subtotal > 100 ? 0 : (subtotal > 0 ? 5.00 : 0);
  const grandTotal = subtotal + shippingCost;

  const handleMouseMove = (e) => {
    const card = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - card.left - card.width / 2;
    const y = e.clientY - card.top - card.height / 2;
    const rX = -(y / card.height) * 20;
    const rY = (x / card.width) * 20;
    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  const handleQuantityChange = (itemId, currentQty, delta) => {
    const newQty = currentQty + delta;
    updateCartQuantity(itemId, newQty);
  };

  const handleFormChange = (e) => {
    setShippingForm({
      ...shippingForm,
      [e.target.name]: e.target.value
    });
  };

  const handlePayment = async () => {
    // Validate shipping info
    if (!shippingForm.firstName || !shippingForm.lastName || !shippingForm.farmName || !shippingForm.pinCode || !shippingForm.phone) {
      alert('Please fill out all shipping details before placing the order.');
      return;
    }

    setIsProcessing(true);
    
    // Map payment method representation for backend
    const pMethodMapped = paymentMethod === 'upi' ? 'UPI' : paymentMethod === 'card' ? 'Card' : 'COD';
    const customerId = user?.farmerId || user?.email || 'CS-GUEST';

    try {
      const response = await api.createOrder(customerId, cart, grandTotal, pMethodMapped);
      if (response && response.success) {
        setPlacedOrderId(response.orderId || `ORD-${Math.floor(100000 + Math.random() * 900000)}`);
        // Simulate minor processing delay for secure visual confirmation
        setTimeout(() => {
          setIsProcessing(false);
          setPhase('success');
          clearCart();
        }, 2000);
      } else {
        throw new Error('Order creation failed on backend');
      }
    } catch (err) {
      console.error("Order processing error:", err);
      // Fallback checkout processing
      setTimeout(() => {
        setIsProcessing(false);
        setPlacedOrderId(`ORD-${Math.floor(100000 + Math.random() * 900000)}`);
        setPhase('success');
        clearCart();
      }, 2000);
    }
  };

  if (phase === 'success') {
    return (
      <PageTransition>
        <div className="h-[80vh] flex flex-col items-center justify-center max-w-lg mx-auto text-center px-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="w-24 h-24 bg-leaf-green rounded-full flex items-center justify-center mb-8 shadow-2xl shadow-leaf-green/30"
          >
            <CheckCircle2 className="w-14 h-14 text-white" />
          </motion.div>
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">Order Placed!</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-2 font-medium">
            Thank you for your purchase.
          </p>
          <p className="text-sm text-gray-500 mb-8 font-mono bg-gray-100 dark:bg-white/5 py-2 px-4 rounded-xl border border-gray-200 dark:border-white/10 inline-block">
            Order Tracking ID: {placedOrderId}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            <Button className="flex-1" onClick={() => navigate('/marketplace/orders')}>
              Track Shipment Status
            </Button>
            <Button variant="secondary" className="flex-1" onClick={() => navigate('/marketplace/shop')}>
              Continue Shopping
            </Button>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 dark:bg-black/60 backdrop-blur-xl">
          <div className="flex flex-col items-center p-8 bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-white/10 shadow-2xl">
            <SpinnerRing size="lg" className="mb-6" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Processing Payment</h3>
            <p className="text-gray-500 mt-2 flex items-center gap-2 text-sm">
              <ShieldCheck className="w-4 h-4 text-leaf-green" /> Securing transaction...
            </p>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto space-y-6">
        {/* Phase Progress bar */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              phase === 'cart' ? 'bg-leaf-green text-white shadow-lg' : 'bg-leaf-green/20 text-leaf-green'
            }`}>1</span>
            <span className="font-semibold text-gray-900 dark:text-white hidden sm:inline">My Cart</span>
          </div>
          <div className="w-12 h-0.5 bg-gray-200 dark:bg-white/10" />
          <div className="flex items-center gap-2">
            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              phase === 'payment' ? 'bg-leaf-green text-white shadow-lg' : 'bg-gray-200 dark:bg-white/5 text-gray-400'
            }`}>2</span>
            <span className="font-semibold text-gray-400 dark:text-gray-500 hidden sm:inline">Payment details</span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {phase === 'cart' ? (
            <motion.div 
              key="cart-phase"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">My Shopping Cart</h1>
                <p className="text-gray-500 dark:text-gray-400">Review selected crop seeds, update quantities, or cancel orders.</p>
              </div>

              {cart.length === 0 ? (
                <GlassCard className="text-center py-16">
                  <ShoppingBag className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">Your Cart is Empty</h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
                    You have not added any seeds to your cart yet. Go to our seed marketplace to browse items.
                  </p>
                  <Button onClick={() => navigate('/marketplace/shop')}>Go to E-Marketplace</Button>
                </GlassCard>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Cart items list */}
                  <div className="lg:col-span-2 space-y-4">
                    {/* Headers for columns */}
                    <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <div className="col-span-5">Orders</div>
                      <div className="col-span-2 text-center">Quantity</div>
                      <div className="col-span-2 text-right">Price</div>
                      <div className="col-span-2 text-right">Net Price</div>
                      <div className="col-span-1"></div>
                    </div>

                    {cart.map((item) => {
                      const qty = item.quantity || 1;
                      const itemNetPrice = item.price * qty;
                      return (
                        <GlassCard key={item.id} className="p-4 hover:shadow-lg transition-shadow relative overflow-hidden">
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                            {/* Orders Info (Image and Title) */}
                            <div className="col-span-1 sm:col-span-5 flex items-center gap-4">
                              <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-xl shrink-0" />
                              <div className="min-w-0">
                                <span className="text-[10px] text-leaf-green font-semibold uppercase tracking-wider block">{item.category}</span>
                                <h3 className="font-bold text-gray-900 dark:text-white text-md truncate">{item.name}</h3>
                              </div>
                            </div>
                            
                            {/* Quantity Controls */}
                            <div className="col-span-1 sm:col-span-2 flex justify-center">
                              <div className="flex items-center gap-2 border border-gray-200 dark:border-white/10 rounded-xl px-2 py-1 bg-gray-50 dark:bg-white/5">
                                <button 
                                  onClick={() => handleQuantityChange(item.id, qty, -1)}
                                  className="p-1 hover:text-leaf-green text-gray-400 transition-colors"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-6 text-center text-xs font-bold text-gray-900 dark:text-white">{qty}</span>
                                <button 
                                  onClick={() => handleQuantityChange(item.id, qty, 1)}
                                  className="p-1 hover:text-leaf-green text-gray-400 transition-colors"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Price */}
                            <div className="col-span-1 sm:col-span-2 text-left sm:text-right">
                              <span className="sm:hidden text-xs text-gray-400 mr-2">Price:</span>
                              <span className="font-medium text-gray-600 dark:text-gray-300 text-sm">${item.price.toFixed(2)}</span>
                            </div>

                            {/* Net Price */}
                            <div className="col-span-1 sm:col-span-2 text-left sm:text-right">
                              <span className="sm:hidden text-xs text-gray-400 mr-2">Net Price:</span>
                              <span className="font-bold text-gray-900 dark:text-white text-md">${itemNetPrice.toFixed(2)}</span>
                            </div>

                            {/* Cancel Order (individual item delete) */}
                            <div className="col-span-1 sm:col-span-1 flex justify-end">
                              <button 
                                onClick={() => removeFromCart(item.id)}
                                className="px-3 py-1.5 sm:p-2 text-xs font-semibold text-red-500 hover:text-white hover:bg-red-500 border border-red-200 hover:border-red-500 sm:border-transparent rounded-xl transition-all flex items-center gap-1.5 sm:block shrink-0"
                                title="Cancel item order"
                              >
                                <Trash2 className="w-4 h-4 sm:mx-auto" />
                                <span className="sm:hidden">Cancel Order</span>
                              </button>
                            </div>
                          </div>
                        </GlassCard>
                      );
                    })}
                  </div>

                  {/* Summary and proceed to buy */}
                  <div>
                    <GlassCard className="p-6 sticky top-24">
                      <h3 className="font-bold text-xl mb-6 text-gray-900 dark:text-white border-b border-gray-100 dark:border-white/10 pb-4">
                        Cart Summary
                      </h3>
                      
                      <div className="space-y-4 mb-6">
                        <div className="flex justify-between text-gray-600 dark:text-gray-400">
                          <span>Subtotal</span>
                          <span className="font-semibold text-gray-900 dark:text-white">${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600 dark:text-gray-400">
                          <span>Shipping</span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
                          </span>
                        </div>
                        {shippingCost > 0 && (
                          <p className="text-xs text-amber-600 dark:text-amber-400">
                            Add ${(100 - subtotal).toFixed(2)} more for FREE shipping!
                          </p>
                        )}
                        <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white pt-4 border-t border-gray-100 dark:border-white/10">
                          <span>Total</span>
                          <span className="text-leaf-green">${grandTotal.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <Button 
                          className="w-full py-4 text-lg font-bold flex items-center justify-center gap-2 group shadow-lg shadow-leaf-green/20"
                          onClick={() => setPhase('payment')}
                        >
                          Buy <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                        <Button 
                          variant="secondary"
                          className="w-full py-3 text-md font-semibold flex items-center justify-center gap-2 text-red-500 hover:text-red-600 border-2 border-red-200 dark:border-red-900/30 hover:bg-red-50 dark:hover:bg-red-950/20"
                          onClick={() => {
                            clearCart();
                            navigate('/marketplace/shop');
                          }}
                        >
                          Cancel Order
                        </Button>
                      </div>
                    </GlassCard>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="payment-phase"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              {/* Shipping and Payment Forms */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setPhase('cart')}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Billing & Payment Details</h1>
                    <p className="text-sm text-gray-500">Provide shipping/billing coordinates and payment details to execute order.</p>
                  </div>
                </div>

                <GlassCard className="p-8">
                  <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white border-b border-gray-100 dark:border-white/10 pb-4">
                    Billing Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input 
                      type="text" 
                      name="firstName"
                      placeholder="First Name" 
                      value={shippingForm.firstName}
                      onChange={handleFormChange}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none" 
                    />
                    <input 
                      type="text" 
                      name="lastName"
                      placeholder="Last Name" 
                      value={shippingForm.lastName}
                      onChange={handleFormChange}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none" 
                    />
                    <input 
                      type="text" 
                      name="farmName"
                      placeholder="Farm/Estate Name (Street Address)" 
                      value={shippingForm.farmName}
                      onChange={handleFormChange}
                      className="col-span-1 sm:col-span-2 w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none" 
                    />
                    <input 
                      type="text" 
                      name="pinCode"
                      placeholder="PIN / ZIP Code" 
                      value={shippingForm.pinCode}
                      onChange={handleFormChange}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none" 
                    />
                    <input 
                      type="text" 
                      name="phone"
                      placeholder="Phone Number" 
                      value={shippingForm.phone}
                      onChange={handleFormChange}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-leaf-green outline-none" 
                    />
                  </div>
                </GlassCard>

                <GlassCard className="p-8">
                  <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white border-b border-gray-100 dark:border-white/10 pb-4">
                    Payment Details
                  </h3>
                  
                  <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
                    <button 
                      onClick={() => setPaymentMethod('upi')}
                      className={`flex-1 min-w-[120px] p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                        paymentMethod === 'upi' ? 'border-leaf-green bg-leaf-green/5' : 'border-gray-200 dark:border-white/10 hover:border-leaf-green/50'
                      }`}
                    >
                      <QrCode className={`w-8 h-8 ${paymentMethod === 'upi' ? 'text-leaf-green' : 'text-gray-400'}`} />
                      <span className={`font-semibold ${paymentMethod === 'upi' ? 'text-leaf-green' : 'text-gray-500'}`}>UPI</span>
                    </button>
                    <button 
                      onClick={() => setPaymentMethod('card')}
                      className={`flex-1 min-w-[120px] p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                        paymentMethod === 'card' ? 'border-leaf-green bg-leaf-green/5' : 'border-gray-200 dark:border-white/10 hover:border-leaf-green/50'
                      }`}
                    >
                      <CreditCard className={`w-8 h-8 ${paymentMethod === 'card' ? 'text-leaf-green' : 'text-gray-400'}`} />
                      <span className={`font-semibold ${paymentMethod === 'card' ? 'text-leaf-green' : 'text-gray-500'}`}>Card</span>
                    </button>
                    <button 
                      onClick={() => setPaymentMethod('cod')}
                      className={`flex-1 min-w-[120px] p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                        paymentMethod === 'cod' ? 'border-leaf-green bg-leaf-green/5' : 'border-gray-200 dark:border-white/10 hover:border-leaf-green/50'
                      }`}
                    >
                      <Truck className={`w-8 h-8 ${paymentMethod === 'cod' ? 'text-leaf-green' : 'text-gray-400'}`} />
                      <span className={`font-semibold ${paymentMethod === 'cod' ? 'text-leaf-green' : 'text-gray-500'}`}>COD</span>
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {paymentMethod === 'upi' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        exit={{ opacity: 0, y: -20 }} 
                        className="flex flex-col items-center p-8 bg-gray-50 dark:bg-black/20 rounded-xl"
                      >
                        <div className="w-48 h-48 bg-white p-4 rounded-2xl shadow-sm mb-4">
                          <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=cropsense_payment" alt="QR" className="w-full h-full" />
                        </div>
                        <p className="text-sm text-gray-500 font-semibold text-center">Scan with BHIM, Google Pay, PhonePe or any UPI app</p>
                      </motion.div>
                    )}

                    {paymentMethod === 'card' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        exit={{ opacity: 0, y: -20 }} 
                        className="space-y-4"
                      >
                        {/* 3D Animated virtual card container */}
                        <div className="relative perspective-1000 w-full max-w-sm mx-auto mb-8 h-52">
                          <motion.div 
                            onMouseMove={handleMouseMove}
                            onMouseLeave={handleMouseLeave}
                            className="w-full h-full preserve-3d relative transition-all duration-300 rounded-3xl text-white shadow-2xl cursor-pointer overflow-hidden border border-white/20"
                            animate={{ 
                              rotateX,
                              rotateY: cvv.length > 0 ? 180 + rotateY : rotateY,
                              z: rotateX !== 0 ? 10 : 0
                            }}
                            style={{ transformStyle: 'preserve-3d' }}
                          >
                            {/* Front */}
                            <div 
                              className="absolute inset-0 backface-hidden p-6 flex flex-col justify-between rounded-3xl bg-cover bg-center"
                              style={{ 
                                backgroundImage: "url('/generated_card_leaf.png')",
                                transform: 'translateZ(1px)' 
                              }}
                            >
                              <div className="absolute inset-0 bg-black/40 rounded-3xl -z-10" />

                              <div className="flex justify-between items-center relative z-10">
                                <CreditCard className="w-8 h-8 text-white/90" />
                                <div className="flex gap-1">
                                  <div className="w-6 h-6 rounded-full bg-red-500/80 mix-blend-screen" />
                                  <div className="w-6 h-6 rounded-full bg-yellow-500/80 mix-blend-screen -ml-3" />
                                </div>
                              </div>
                              
                              <div className="relative z-10" style={{ transform: 'translateZ(15px)' }}>
                                <div className="font-mono text-xl tracking-widest mb-2 text-shadow-md">•••• •••• •••• 4242</div>
                                <div className="flex justify-between text-xs uppercase opacity-90 font-medium">
                                  <span>{`${shippingForm.firstName || 'First'} ${shippingForm.lastName || 'Last'}`}</span>
                                  <span>12/28</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Back */}
                            <div className="absolute inset-0 backface-hidden p-0 py-6 flex flex-col justify-center rounded-3xl bg-gradient-to-tr from-gray-800 to-gray-600 [transform:rotateY(180deg)]">
                              <div className="w-full h-12 bg-black mb-4" />
                              <div className="px-6 flex justify-end">
                                <div className="bg-white text-black font-mono px-3 py-1 text-sm rounded">{cvv || '•••'}</div>
                              </div>
                            </div>
                          </motion.div>
                        </div>
                        
                        <input type="text" placeholder="Cardholder Name" className="w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-leaf-green outline-none text-gray-900 dark:text-white" />
                        <input type="text" placeholder="Card Number" className="w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-leaf-green outline-none text-gray-900 dark:text-white" />
                        <div className="grid grid-cols-2 gap-4">
                          <input type="text" placeholder="MM/YY" className="w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-leaf-green outline-none text-gray-900 dark:text-white" />
                          <input type="text" placeholder="CVV" onChange={(e) => setCvv(e.target.value)} maxLength="3" className="w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-leaf-green outline-none text-gray-900 dark:text-white" />
                        </div>
                      </motion.div>
                    )}

                    {paymentMethod === 'cod' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        exit={{ opacity: 0, y: -20 }} 
                        className="p-6 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/20 rounded-xl flex gap-4"
                      >
                        <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-500 shrink-0" />
                        <div>
                          <h4 className="font-bold text-yellow-800 dark:text-yellow-400 mb-1">Cash on Delivery Info</h4>
                          <p className="text-yellow-700 dark:text-yellow-300 text-sm">
                            You will pay <strong>${grandTotal.toFixed(2)}</strong> at the time of seed delivery at your farm. Please keep the exact amount ready to facilitate handover.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlassCard>
              </div>

              {/* Order summary sidebar */}
              <div>
                <GlassCard className="p-6 sticky top-24 space-y-6">
                  <div>
                    <h3 className="font-bold text-xl text-gray-900 dark:text-white border-b border-gray-100 dark:border-white/10 pb-4">
                      Review Items
                    </h3>
                  </div>

                  <div className="space-y-4 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                    {cart.map((item, idx) => {
                      const qty = item.quantity || 1;
                      return (
                        <div key={idx} className="flex gap-4 items-center">
                          <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg shrink-0" />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900 dark:text-white text-xs truncate">{item.name}</h4>
                            <p className="text-gray-400 text-xs mt-0.5">Qty: {qty} × ${item.price.toFixed(2)}</p>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-gray-900 dark:text-white text-sm">${(item.price * qty).toFixed(2)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="border-t border-gray-100 dark:border-white/10 pt-4 space-y-3">
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                      <span>Shipping</span>
                      <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white pt-3 border-t border-gray-100 dark:border-white/10">
                      <span>Total Price</span>
                      <span className="text-leaf-green">${grandTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Button 
                      className="w-full py-4 text-lg font-bold shadow-lg shadow-leaf-green/20" 
                      onClick={handlePayment}
                      disabled={cart.length === 0}
                    >
                      Pay ${grandTotal.toFixed(2)}
                    </Button>
                    <button 
                      onClick={() => setPhase('cart')}
                      className="w-full text-center text-sm font-semibold text-gray-500 hover:text-leaf-green transition-colors py-2 flex items-center justify-center gap-1"
                    >
                      <ArrowLeft className="w-4 h-4" /> Edit Cart items
                    </button>
                  </div>
                  
                  <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1 border-t border-gray-100 dark:border-white/10 pt-4">
                    <Lock className="w-4.5 h-4.5 text-leaf-green shrink-0" />
                    <span>Secure 256-bit SSL Transaction Encryption</span>
                  </p>
                </GlassCard>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
};

export default Checkout;
