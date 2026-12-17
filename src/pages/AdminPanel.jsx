import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShoppingBag, 
  ShieldCheck, 
  FileCheck, 
  Activity, 
  RefreshCw, 
  TrendingUp, 
  DollarSign, 
  Image as ImageIcon, 
  Clock,
  Users
} from 'lucide-react';
import { PageTransition } from '../components/common/PageTransition';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { api } from '../utils/api';
import { useAppStore } from '../store/useAppStore';
import { translations } from '../utils/translations';

// Mock Initial Data (connecting to fallback DB state)
const initialOrders = [
  { id: 'ORD-89421', order_id: 'ORD-89421', customer: 'Jack Farmer', item: 'Premium Wheat Seeds', amount: 50.00, status: 'Placed', date: '2026-05-20' },
  { id: 'ORD-72105', order_id: 'ORD-72105', customer: 'Maria Rodriguez', item: 'Organic Pesticide', amount: 33.00, status: 'Processing', date: '2026-05-19' },
  { id: 'ORD-10493', order_id: 'ORD-10493', customer: 'Silas Vance', item: 'NPK Fertilizer 20-20-20', amount: 60.00, status: 'Shipped', date: '2026-05-18' },
  { id: 'ORD-65209', order_id: 'ORD-65209', customer: 'John Doe', item: 'Tomato Seeds (Hybrid)', amount: 17.00, status: 'Delivered', date: '2026-05-17' }
];

const initialMedia = [
  { id: 1, crop: 'Wheat', disease: 'Healthy', confidence: 98.7, media_type: 'image', date: '2026-05-20' },
  { id: 2, crop: 'Tomato', disease: 'Early Blight', confidence: 94.5, media_type: 'image', date: '2026-05-20' },
  { id: 3, crop: 'Corn', disease: 'Common Rust', confidence: 88.2, media_type: 'video', date: '2026-05-19' }
];

const initialPayments = [
  { id: 'TXN-7730129', txn_id: 'TXN-7730129', order_id: 'ORD-89421', amount: 50.00, method: 'Card', status: 'Success', date: '2026-05-20' },
  { id: 'TXN-9023485', txn_id: 'TXN-9023485', order_id: 'ORD-72105', amount: 33.00, method: 'UPI', status: 'Success', date: '2026-05-19' },
  { id: 'TXN-1102934', txn_id: 'TXN-1102934', order_id: 'ORD-10493', amount: 60.00, method: 'Card', status: 'Success', date: '2026-05-18' },
  { id: 'TXN-4493821', txn_id: 'TXN-4493821', order_id: 'ORD-65209', amount: 17.00, method: 'COD', status: 'Pending', date: '2026-05-17' }
];

const initialUsers = [
  { id: 1, name: 'Jack Farmer', email: 'farmer@cropsense.ai', farmer_id: 'CS-58392', role: 'user' },
  { id: 2, name: 'Maria Rodriguez', email: 'maria@gmail.com', farmer_id: 'CS-72901', role: 'user' },
  { id: 3, name: 'Silas Vance', email: 'silas@vance.com', farmer_id: 'CS-10943', role: 'user' },
  { id: 4, name: 'John Doe', email: 'john@doe.com', farmer_id: 'CS-65209', role: 'user' }
];

const AdminPanel = () => {
  const { language } = useAppStore();
  const t = (key) => translations[language]?.[key] || translations['EN']?.[key] || key;

  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState(initialOrders);
  const [media, setMedia] = useState(initialMedia);
  const [payments, setPayments] = useState(initialPayments);
  const [users, setUsers] = useState(initialUsers);
  const [stats, setStats] = useState({ revenue: 160.00, mediaCount: 3, pendingOrders: 3 });
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const dataRes = await api.getAdminData();
      if (dataRes && dataRes.success) {
        if (dataRes.orders) setOrders(dataRes.orders);
        if (dataRes.media) setMedia(dataRes.media);
        if (dataRes.payments) setPayments(dataRes.payments);
        if (dataRes.users) setUsers(dataRes.users);
      }
      const statsRes = await api.getAdminStats();
      if (statsRes) {
        setStats({
          revenue: statsRes.revenue || 0,
          mediaCount: statsRes.mediaCount || 0,
          pendingOrders: statsRes.pendingOrders || 0
        });
      }
    } catch (err) {
      console.error("Failed to load admin data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    // optimistic update
    setOrders(prevOrders => 
      prevOrders.map(order => 
        (order.order_id === orderId || order.id === orderId) ? { ...order, status: newStatus } : order
      )
    );
    try {
      await api.updateOrderStatus(orderId, newStatus);
      // reload stats
      const statsRes = await api.getAdminStats();
      if (statsRes) {
        setStats({
          revenue: statsRes.revenue || 0,
          mediaCount: statsRes.mediaCount || 0,
          pendingOrders: statsRes.pendingOrders || 0
        });
      }
    } catch (err) {
      console.error("Failed to update order status", err);
    }
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-8 h-8 text-leaf-green" /> Hidden Admin Dashboard
            </h1>
            <p className="text-gray-500 dark:text-gray-400">Exclusive controls for agronomy analysis, order shipping logs, and financial ledgers.</p>
          </div>
          <Button 
            variant="secondary" 
            className="flex items-center gap-2" 
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> 
            {loading ? 'Refreshing...' : 'Refresh System Logs'}
          </Button>
        </div>

        {/* Status Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <GlassCard className="p-6 flex items-center gap-4">
            <div className="p-4 bg-green-100 dark:bg-green-900/30 rounded-2xl text-leaf-green">
              <DollarSign className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Ledger Revenue</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                ${(typeof stats.revenue === 'number' ? stats.revenue : Number(stats.revenue || 0)).toFixed(2)}
              </h3>
            </div>
          </GlassCard>

          <GlassCard className="p-6 flex items-center gap-4">
            <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-2xl text-blue-500">
              <ImageIcon className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">AI Scanned Media Records</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.mediaCount || media.length} Uploads
              </h3>
            </div>
          </GlassCard>

          <GlassCard className="p-6 flex items-center gap-4">
            <div className="p-4 bg-yellow-100 dark:bg-yellow-900/30 rounded-2xl text-yellow-500">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Orders Pending Shipment</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.pendingOrders || orders.filter(o => o.status !== 'Delivered').length} Active
              </h3>
            </div>
          </GlassCard>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-200 dark:border-white/10 mb-6 overflow-x-auto gap-2">
          {[
            { id: 'orders', label: 'Order Tracking & Shipping', icon: ShoppingBag },
            { id: 'media', label: 'AI Analyzed Media Logs', icon: Activity },
            { id: 'payments', label: 'Payments Database', icon: FileCheck },
            { id: 'users', label: t('farmerRegistry'), icon: Users }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-leaf-green text-leaf-green'
                  : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="min-h-[400px]">
          {activeTab === 'orders' && (
            <GlassCard className="p-6 overflow-x-auto">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Manage Order Tracking Status</h3>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-white/5 text-gray-500 text-sm">
                    <th className="py-3 font-semibold">Order ID</th>
                    <th className="py-3 font-semibold">Customer</th>
                    <th className="py-3 font-semibold">Product</th>
                    <th className="py-3 font-semibold">Total Price</th>
                    <th className="py-3 font-semibold">Date Ordered</th>
                    <th className="py-3 font-semibold">Update Tracking Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.order_id || order.id} className="border-b border-gray-100 dark:border-white/5 text-gray-900 dark:text-gray-100 text-sm hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                      <td className="py-4 font-mono font-semibold">{order.order_id || order.id}</td>
                      <td className="py-4">{order.customer}</td>
                      <td className="py-4">{order.item}</td>
                      <td className="py-4 font-semibold text-leaf-green">${Number(order.amount || 0).toFixed(2)}</td>
                      <td className="py-4 text-gray-500">{order.date}</td>
                      <td className="py-4">
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.order_id || order.id, e.target.value)}
                          className="px-3 py-1.5 bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl outline-none focus:ring-1 focus:ring-leaf-green font-semibold text-xs cursor-pointer"
                        >
                          <option value="Placed" className="text-black">Placed</option>
                          <option value="Processing" className="text-black">Processing</option>
                          <option value="Shipped" className="text-black">Shipped</option>
                          <option value="Delivered" className="text-black">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </GlassCard>
          )}

          {activeTab === 'media' && (
            <GlassCard className="p-6 overflow-x-auto">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Crop Analysis Pipeline Logs</h3>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-white/5 text-gray-500 text-sm">
                    <th className="py-3 font-semibold">ID</th>
                    <th className="py-3 font-semibold">Crop Type</th>
                    <th className="py-3 font-semibold">Diagnosed Disease</th>
                    <th className="py-3 font-semibold">Confidence Rating</th>
                    <th className="py-3 font-semibold">Upload Type</th>
                    <th className="py-3 font-semibold">Date Analyzed</th>
                  </tr>
                </thead>
                <tbody>
                  {media.map(item => (
                    <tr key={item.id} className="border-b border-gray-100 dark:border-white/5 text-gray-900 dark:text-gray-100 text-sm hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                      <td className="py-4 font-semibold">#{item.id}</td>
                      <td className="py-4 font-semibold text-leaf-green">{item.crop}</td>
                      <td className="py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          item.disease === 'Healthy' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                        }`}>
                          {item.disease}
                        </span>
                      </td>
                      <td className="py-4 font-mono font-semibold">{item.confidence}%</td>
                      <td className="py-4 uppercase text-xs font-medium text-gray-500">{item.media_type}</td>
                      <td className="py-4 text-gray-500">{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </GlassCard>
          )}

          {activeTab === 'payments' && (
            <GlassCard className="p-6 overflow-x-auto">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Payments & Transactions Database</h3>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-white/5 text-gray-500 text-sm">
                    <th className="py-3 font-semibold">Transaction ID</th>
                    <th className="py-3 font-semibold">Order Reference</th>
                    <th className="py-3 font-semibold">Amount Received</th>
                    <th className="py-3 font-semibold">Payment Channel</th>
                    <th className="py-3 font-semibold">Settlement Status</th>
                    <th className="py-3 font-semibold">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(pay => (
                    <tr key={pay.txn_id || pay.id} className="border-b border-gray-100 dark:border-white/5 text-gray-900 dark:text-gray-100 text-sm hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                      <td className="py-4 font-mono font-semibold text-xs">{pay.txn_id || pay.id}</td>
                      <td className="py-4 font-mono text-gray-500">{pay.order_id || pay.orderId}</td>
                      <td className="py-4 font-semibold text-leaf-green">${Number(pay.amount || 0).toFixed(2)}</td>
                      <td className="py-4 font-medium text-gray-700 dark:text-gray-300">{pay.method}</td>
                      <td className="py-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          pay.status === 'Success' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' 
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                        }`}>
                          {pay.status}
                        </span>
                      </td>
                      <td className="py-4 text-gray-500">{pay.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </GlassCard>
          )}

          {activeTab === 'users' && (
            <GlassCard className="p-6 overflow-x-auto">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t('registeredFarmers')}</h3>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-white/5 text-gray-500 text-sm">
                    <th className="py-3 font-semibold">{t('farmerName')}</th>
                    <th className="py-3 font-semibold">{t('emailAddress')}</th>
                    <th className="py-3 font-semibold">{t('farmerIdLabel')}</th>
                    <th className="py-3 font-semibold">{t('role')}</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id || u.email} className="border-b border-gray-100 dark:border-white/5 text-gray-900 dark:text-gray-100 text-sm hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                      <td className="py-4 font-semibold">{u.name}</td>
                      <td className="py-4">{u.email}</td>
                      <td className="py-4 font-mono font-semibold text-leaf-green">{u.farmer_id || u.farmerId}</td>
                      <td className="py-4 font-semibold capitalize">{u.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </GlassCard>
          )}
        </div>
      </div>
    </PageTransition>
  );
};

export default AdminPanel;
