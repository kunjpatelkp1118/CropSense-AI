// CropSense AI Backend API client wrapper with smart mock fallbacks
const getBaseUrl = () => {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '127.0.0.1';
  return `http://${hostname}:5000/api`;
};
const BASE_URL = getBaseUrl();

const isBackendAvailable = async () => {
  try {
    const res = await fetch(`${BASE_URL}/health`, { method: 'GET', signal: AbortSignal.timeout(1000) });
    return res.ok;
  } catch (err) {
    return false;
  }
};

export const api = {
  // Authentication
  login: async (identifier, password) => {
    try {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      return await response.json();
    } catch (err) {
      console.warn("Backend not running, falling back to client mock authentication.");
    }
    
    // Fallback Mock Logic
    if ((identifier.toLowerCase() === 'admin@cropsense.ai' || identifier.toUpperCase() === 'CS-ADMIN') && password === 'admin123') {
      return { success: true, user: { name: 'Admin Account', email: 'admin@cropsense.ai', farmerId: 'CS-ADMIN', role: 'admin' } };
    }
    
    try {
      const mockUsers = JSON.parse(localStorage.getItem('cropsense_mock_users') || '[]');
      const foundUser = mockUsers.find(u => 
        (u.email.toLowerCase() === identifier.toLowerCase() || u.farmerId.toUpperCase() === identifier.toUpperCase()) && 
        u.password === password
      );
      if (foundUser) {
        return {
          success: true,
          user: {
            name: foundUser.name,
            email: foundUser.email,
            farmerId: foundUser.farmerId,
            role: foundUser.role || 'user'
          }
        };
      }
    } catch (e) {}
    
    return {
      success: false,
      error: "Invalid Farmer ID / Email or Password. Please register first."
    };
  },

  register: async (name, email, password) => {
    const generatedFarmerId = 'CS-' + Math.floor(10000 + Math.random() * 90000);
    try {
      const response = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      return await response.json();
    } catch (err) {
      console.warn("Backend not running, falling back to client mock registration.");
      // save to local mock list if backend is offline
      try {
        const mockUsers = JSON.parse(localStorage.getItem('cropsense_mock_users') || '[]');
        if (mockUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
          return { success: false, error: "Email address already registered" };
        }
        mockUsers.push({ name, email, farmerId: generatedFarmerId, password, role: 'user' });
        localStorage.setItem('cropsense_mock_users', JSON.stringify(mockUsers));
      } catch (e) {}
      
      return {
        success: true,
        farmerId: generatedFarmerId
      };
    }
  },

  // E-Marketplace
  getProducts: async () => {
    try {
      const response = await fetch(`${BASE_URL}/market/products`);
      if (response.ok) return await response.json();
    } catch (err) {
      console.warn("Backend not running, using local product catalog.");
    }
    return [
      { id: 1, name: "Premium Wheat Seeds", category: "Cereals", price: 45.00, rating: 4.8, image: "/images/products/1.jpg", tag: "Bestseller" },
      { id: 2, name: "Organic Corn Seeds", category: "Cereals", price: 38.50, rating: 4.6, image: "/images/products/2.jpg" },
      { id: 3, name: "Tomato (Hybrid)", category: "Vegetables", price: 12.00, rating: 4.9, image: "/images/products/3.jpg", tag: "New" },
      { id: 4, name: "NPK Fertilizer 20-20-20", category: "Fertilizer", price: 55.00, rating: 4.7, image: "/images/products/11.jpg" },
      { id: 5, name: "Organic Pesticide", category: "Protection", price: 28.00, rating: 4.5, image: "/images/products/30.jpg" },
      { id: 6, name: "Sunflower Seeds", category: "Flowers", price: 15.00, rating: 4.4, image: "/images/products/5.jpg" },
    ];
  },

  createOrder: async (userId, cart, total, paymentMethod) => {
    try {
      const response = await fetch(`${BASE_URL}/market/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, cart, total, paymentMethod }),
      });
      if (response.ok) return await response.json();
    } catch (err) {
      console.warn("Backend not running, recording mock order locally.");
    }
    return { success: true, orderId: 'ORD-' + Math.floor(100000 + Math.random() * 900000) };
  },

  getOrders: async () => {
    try {
      const response = await fetch(`${BASE_URL}/admin/data`);
      if (response.ok) {
        const data = await response.json();
        return data.orders || [];
      }
    } catch (err) {
      console.warn("Backend not running, fetching local orders.");
    }
    return [
      { id: 1, order_id: "ORD-128492", customer: "CS-ADMIN", item: "Premium Wheat Seeds", amount: 45.00, status: "Placed", date: "2026-05-19" },
      { id: 2, order_id: "ORD-849204", customer: "CS-ADMIN", item: "Hybrid Tomato Seeds", amount: 12.00, status: "Processing", date: "2026-05-20" }
    ];
  },


  // AI Pipeline
  analyzeMedia: async (file, type, extraParams = {}) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('media_type', type);
      for (const [key, val] of Object.entries(extraParams)) {
        formData.append(key, val);
      }

      const response = await fetch(`${BASE_URL}/ai/analyze`, {
        method: 'POST',
        body: formData
      });
      if (response.ok) return await response.json();
    } catch (err) {
      console.warn("Backend not running, executing client-side mock CNN diagnostic.");
    }
    
    // Fallback diagnostic with Crop vs Non-crop support
    const fn = file ? file.name.toLowerCase() : '';
    if (fn && ['car', 'bike', 'dog', 'cat', 'person', 'screenshot', 'face', 'test'].some(k => fn.includes(k))) {
      return {
        success: true,
        is_crop: false,
        error: "Upload proper image or invalid crop"
      };
    }

    let detectedCrop = 'Tomato';
    if (fn.includes('wheat')) detectedCrop = 'Wheat';
    else if (fn.includes('corn') || fn.includes('maize')) detectedCrop = 'Maize (Corn)';
    else if (fn.includes('rice')) detectedCrop = 'Rice';
    else if (fn.includes('potato')) detectedCrop = 'Potato';

    return {
      success: true,
      is_crop: true,
      crop: detectedCrop,
      disease: 'Early Blight',
      confidence: 94.5,
      status: 'warning',
      description: 'Fungal infection detected primarily on the leaves. Concentric rings are visible within the lesions.',
      recommendation: 'Apply copper-based fungicide. Improve air circulation and avoid overhead watering.'
    };
  },

  // Admin Module
  getAdminData: async () => {
    try {
      const response = await fetch(`${BASE_URL}/admin/data`);
      if (response.ok) return await response.json();
    } catch (err) {
      console.warn("Backend not running, loading local admin logs.");
    }
    
    // Fallback Mock data
    let mockUsers = [];
    try {
      mockUsers = JSON.parse(localStorage.getItem('cropsense_mock_users') || '[]');
    } catch (e) {}
    
    // Add default mock users for rendering context
    const defaultMockUsers = [
      { id: 1, name: 'Jack Farmer', email: 'farmer@cropsense.ai', farmerId: 'CS-58392', role: 'user' },
      { id: 2, name: 'Maria Rodriguez', email: 'maria@gmail.com', farmerId: 'CS-72901', role: 'user' },
      { id: 3, name: 'Silas Vance', email: 'silas@vance.com', farmerId: 'CS-10943', role: 'user' },
      { id: 4, name: 'John Doe', email: 'john@doe.com', farmerId: 'CS-65209', role: 'user' }
    ];
    
    // Combine defaults and registered users
    const combinedUsers = [...mockUsers.map((u, i) => ({ id: i + 10, ...u })), ...defaultMockUsers];
    
    return {
      success: true,
      orders: [
        { id: 'ORD-89421', order_id: 'ORD-89421', customer: 'Jack Farmer', item: 'Premium Wheat Seeds', amount: 50.00, status: 'Placed', date: '2026-05-20' },
        { id: 'ORD-72105', order_id: 'ORD-72105', customer: 'Maria Rodriguez', item: 'Organic Pesticide', amount: 33.00, status: 'Processing', date: '2026-05-19' },
        { id: 'ORD-10493', order_id: 'ORD-10493', customer: 'Silas Vance', item: 'NPK Fertilizer 20-20-20', amount: 60.00, status: 'Shipped', date: '2026-05-18' },
        { id: 'ORD-65209', order_id: 'ORD-65209', customer: 'John Doe', item: 'Tomato Seeds (Hybrid)', amount: 17.00, status: 'Delivered', date: '2026-05-17' }
      ],
      media: [
        { id: 1, crop: 'Wheat', disease: 'Healthy', confidence: 98.7, media_type: 'image', date: '2026-05-20' },
        { id: 2, crop: 'Tomato', disease: 'Early Blight', confidence: 94.5, media_type: 'image', date: '2026-05-20' },
        { id: 3, crop: 'Corn', disease: 'Common Rust', confidence: 88.2, media_type: 'video', date: '2026-05-19' }
      ],
      payments: [
        { id: 'TXN-7730129', txn_id: 'TXN-7730129', order_id: 'ORD-89421', amount: 50.00, method: 'Card', status: 'Success', date: '2026-05-20' },
        { id: 'TXN-9023485', txn_id: 'TXN-9023485', order_id: 'ORD-72105', amount: 33.00, method: 'UPI', status: 'Success', date: '2026-05-19' },
        { id: 'TXN-1102934', txn_id: 'TXN-1102934', order_id: 'ORD-10493', amount: 60.00, method: 'Card', status: 'Success', date: '2026-05-18' },
        { id: 'TXN-4493821', txn_id: 'TXN-4493821', order_id: 'ORD-65209', amount: 17.00, method: 'COD', status: 'Pending', date: '2026-05-17' }
      ],
      users: combinedUsers
    };
  },

  getAdminStats: async () => {
    try {
      const response = await fetch(`${BASE_URL}/admin/stats`);
      if (response.ok) return await response.json();
    } catch (err) {
      console.warn("Backend not running, loading local admin dashboards.");
    }
    return {
      revenue: 160.00,
      mediaCount: 3,
      pendingOrders: 3
    };
  },

  updateOrderStatus: async (orderId, status) => {
    try {
      const response = await fetch(`${BASE_URL}/admin/order/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status }),
      });
      if (response.ok) return await response.json();
    } catch (err) {
      console.warn("Backend not running, updating status locally.");
    }
    return { success: true };
  }
};
