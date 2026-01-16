import axios from 'axios';

// Use environment variable or default to localhost:4000
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include JWT token
api.interceptors.request.use(
  (config) => {
    // Add JWT token to all requests if available
    const token = localStorage.getItem('jwtToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.status, error.response?.data);
    // Handle 401 Unauthorized - token expired or invalid
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('jwtToken');
      localStorage.removeItem('warehouseId');
      localStorage.removeItem('username');
      localStorage.removeItem('isAuthenticated');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (username, password) => {
    try {
      const response = await api.post('/auth/login', { username, password });
      // Return the response data directly - it should have success, message, etc.
      const data = response.data;
      console.log('Login API response data:', data);
      
      // Store JWT token if login successful
      if (data.success && data.token) {
        localStorage.setItem('jwtToken', data.token);
        console.log('JWT token stored in localStorage');
      }
      
      // If response status is 200 but success is false, still return the data
      // The login component will handle it
      return data;
    } catch (error) {
      console.error('Login API error:', error);
      
      // Return error in a consistent format
      if (error.response) {
        // Server responded with error status - check if it has a message
        const errorData = error.response.data;
        if (errorData && errorData.message) {
          return {
            success: false,
            message: errorData.message
          };
        }
        // Otherwise throw
        throw {
          success: false,
          message: errorData?.message || 'Login failed',
          status: error.response.status
        };
      } else if (error.request) {
        // Request made but no response received
        throw {
          success: false,
          message: 'Cannot connect to server. Please check if backend is running on port 4000.',
          status: 0
        };
      } else {
        // Something else happened
        throw {
          success: false,
          message: error.message || 'An unexpected error occurred',
          status: 0
        };
      }
    }
  },
};

// Warehouse API
export const warehouseAPI = {
  getAll: () => api.get('/warehouses'),
  getById: (id) => api.get(`/warehouses/${id}`),
  getZones: (id) => api.get(`/warehouses/${id}/zones`),
};

// Product API
export const productAPI = {
  getAll: (warehouseId) => api.get('/products', { params: { warehouseId } }),
  getById: (skuId, warehouseId) => api.get(`/products/${skuId}`, { params: { warehouseId } }),
  create: (product) => api.post('/products', product),
  update: (skuId, product) => api.put(`/products/${skuId}`, product),
  getLowStock: (warehouseId) => api.get('/products/low-stock', { params: { warehouseId } }),
};

// Manufacturer Order API
export const manufacturerOrderAPI = {
  getProducts: (skuId) => api.get('/manufacturer-orders/products', { params: { skuId } }),
  calculateOrder: (request) => api.post('/manufacturer-orders/calculate', request),
  placeOrder: (request) => api.post('/manufacturer-orders', request),
  placeBulkOrder: (request) => api.post('/manufacturer-orders/bulk', request),
  getAll: (warehouseId) => api.get('/manufacturer-orders', { params: { warehouseId } }),
  getById: (orderId) => api.get(`/manufacturer-orders/${orderId}`),
};

// Receiving API
export const receivingAPI = {
  getAll: (warehouseId) => api.get('/received-orders', { params: { warehouseId } }),
  performPutaway: (receiptId, warehouseId, capacity) => 
    api.post(`/received-orders/${receiptId}/putaway`, {}, { params: { warehouseId, capacity } }),
};

// User Order API
export const userOrderAPI = {
  getPending: (warehouseId) => api.get('/user-orders', { params: { warehouseId } }),
  performPickPack: (orderId, warehouseId) => 
    api.post(`/user-orders/${orderId}/pick-pack`, {}, { params: { warehouseId } }),
};

// Pick Pack API
export const pickPackAPI = {
  getAll: (warehouseId) => api.get('/pick-pack', { params: { warehouseId } }),
  assignCarrier: (pickPackId, carrierId, warehouseId) => 
    api.post(`/pick-pack/${pickPackId}/assign-carrier`, {}, { 
      params: { carrierId, warehouseId } 
    }),
};

// Carrier API
export const carrierAPI = {
  getAll: () => api.get('/carriers'),
  getAvailable: (warehouseId, carrierType) => 
    api.get('/carriers/available', { params: { warehouseId, carrierType } }),
  getPending: (warehouseId) => api.get('/carriers/pending', { params: { warehouseId } }),
  assignCarrier: (pickPackId, carrierId, warehouseId) => 
    api.post('/carriers/assign', {}, { params: { pickPackId, carrierId, warehouseId } }),
  updateDeliveryTime: (pickPackId, timeInHours, warehouseId) => 
    api.post(`/carriers/${pickPackId}/update-time`, {}, { 
      params: { timeInHours, warehouseId } 
    }),
};

// Batch API
export const batchAPI = {
  getAll: (warehouseId, skuId) => 
    api.get('/batches', { params: { warehouseId, skuId } }),
  getExpiringSoon: (warehouseId, days = 30) => 
    api.get('/batches/expiring-soon', { params: { warehouseId, days } }),
};

export default api;
