import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, Clock, Truck, CheckCircle2, ShoppingBag } from 'lucide-react';
import { PageTransition } from '../components/common/PageTransition';
import { GlassCard } from '../components/common/GlassCard';
import { useAppStore } from '../store/useAppStore';
import { api } from '../utils/api';

const Orders = () => {
  const { user } = useAppStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.getOrders();
        // Filter orders placed by the current logged-in farmer/user
        const customerId = user?.farmerId || user?.email || 'CS-GUEST';
        const userOrders = response.filter(o => 
          o.customer.toLowerCase() === customerId.toLowerCase()
        );
        setOrders(userOrders);
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Placed': return <Clock className="w-5 h-5 text-blue-500" />;
      case 'Processing': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'Shipped': return <Truck className="w-5 h-5 text-indigo-500" />;
      case 'Delivered': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Placed': return 'bg-blue-500/10 text-blue-500 dark:text-blue-400';
      case 'Processing': return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400';
      case 'Shipped': return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400';
      case 'Delivered': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
      default: return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <ClipboardList className="w-8 h-8 text-leaf-green" /> My Orders
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Track and monitor your crop seeds shipment status in real-time.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-leaf-green"></div>
          </div>
        ) : orders.length === 0 ? (
          <GlassCard className="text-center py-16">
            <ShoppingBag className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">No Orders Found</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
              You haven't purchased any seeds yet. Head to the E-Marketplace to select seeds and buy.
            </p>
          </GlassCard>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <GlassCard key={order.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-mono text-leaf-green font-semibold">{order.order_id}</span>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${getStatusClass(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg">{order.item}</h3>
                    <p className="text-xs text-gray-400">Date Ordered: {order.date}</p>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-gray-400">Total Price</p>
                      <p className="text-xl font-black text-gray-900 dark:text-white">${parseFloat(order.amount).toFixed(2)}</p>
                    </div>
                    <div className="p-2 bg-gray-50 dark:bg-white/5 rounded-xl">
                      {getStatusIcon(order.status)}
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
};

export default Orders;
