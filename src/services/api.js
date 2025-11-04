import axios from 'axios';

// ============================================
// BASE CONFIGURATION (Vite)
// Use import.meta.env for Vite-powered frontend. Falls back to localhost:3000.
// You can set VITE_API_BASE_URL in .env to point to your Python backend.
// NOTE: `process` is not defined in the browser under Vite, so avoid process.env.
// ============================================
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// ============================================
// REQUEST INTERCEPTOR
// ============================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ============================================
// RESPONSE INTERCEPTOR
// ============================================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTHENTICATION APIs
// ============================================
export const authAPI = {
  /**
   * Send OTP to mobile number
   * @param {string} mobile - Phone number in format +911234567890
   */
  sendOTP: (mobile) => api.post('/api/auth/send-otp', { mobile }),

  /**
   * Resend OTP to mobile number
   * @param {string} mobile - Phone number
   */
  resendOTP: (mobile) => api.post('/api/auth/resend-otp', { mobile }),

  /**
   * Verify OTP and get JWT token
   * @param {string} mobile - Phone number
   * @param {string} otp - 6-digit OTP
   */
  verifyOTP: (mobile, otp) =>
    api.post('/api/auth/verify-otp', { mobile, otp }),
};

// ============================================
// USER APIs
// ============================================
export const userAPI = {
  /**
   * Get current user profile
   */
  getProfile: () => api.get('/api/users/me'),

  /**
   * Update user profile
   * @param {Object} data - Profile data {name, email, age, gender, location}
   */
  updateProfile: (data) => api.put('/api/users/update-profile', data),

  /**
   * Upload document
   * @param {FormData} formData - Must contain: user_id, file, notes (optional)
   */
  uploadDocument: (formData) =>
    api.post('/api/users/documents/upload-document', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// ============================================
// GRIEVANCE APIs (User)
// ============================================
export const grievanceAPI = {
  /**
   * Get all grievance categories
   */
  getCategories: () => api.get('/api/grievances/categories'),

  /**
   * Track grievance by ID (public)
   * @param {string} grievanceId
   */
  trackGrievance: (grievanceId) =>
    api.get(`/api/grievances/track/${grievanceId}`),

  /**
   * Create new grievance
   * @param {Object} data - Grievance data
   * {
   *   title, description, category, location, address,
   *   landmark, ward_number, pin_code, priority, anonymous
   * }
   */
  create: (data) => api.post('/api/grievances/create', data),

  /**
   * Get user's grievances with filters
   * @param {Object} params - {status, category, limit, skip}
   */
  getMyGrievances: (params = {}) =>
    api.get('/api/grievances/my-grievances', { params }),

  /**
   * Get grievance by ID
   * @param {string} grievanceId
   */
  getById: (grievanceId) => api.get(`/api/grievances/${grievanceId}`),

  /**
   * Update grievance
   * @param {string} grievanceId
   * @param {Object} data - Fields to update
   */
  update: (grievanceId, data) =>
    api.put(`/api/grievances/${grievanceId}`, data),

  /**
   * Upload attachment to grievance
   * @param {string} grievanceId
   * @param {File} file
   */
  uploadAttachment: (grievanceId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/api/grievances/${grievanceId}/upload-attachment`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /**
   * Delete grievance (only if status == SUBMITTED)
   * @param {string} grievanceId
   */
  delete: (grievanceId) => api.delete(`/api/grievances/${grievanceId}`),
};

// ============================================
// GRIEVANCE ADMIN APIs
// ============================================
export const grievanceAdminAPI = {
  /**
   * Get all grievances with filters (admin)
   * @param {Object} params - {status, category, priority, limit, skip}
   */
  getAll: (params = {}) =>
    api.get('/api/grievances/admin/all', { params }),

  /**
   * Update grievance status (admin)
   * @param {string} grievanceId
   * @param {Object} data - {status, admin_notes, estimated_resolution_date}
   */
  updateStatus: (grievanceId, data) =>
    api.put(`/api/grievances/admin/${grievanceId}/status`, null, {
      params: data,
    }),

  /**
   * Assign grievance to admin (admin)
   * @param {string} grievanceId
   * @param {string} assignedTo
   */
  assign: (grievanceId, assignedTo) =>
    api.put(`/api/grievances/admin/${grievanceId}/assign`, null, {
      params: { assigned_to: assignedTo },
    }),

  /**
   * Get grievance statistics (admin)
   */
  getStats: () => api.get('/api/grievances/admin/stats'),

  /**
   * Search grievances (admin)
   * @param {string} query - Search term
   * @param {number} limit - Results limit
   */
  search: (query, limit = 20) =>
    api.get('/api/grievances/admin/search', {
      params: { q: query, limit },
    }),

  /**
   * Get overdue grievances (admin)
   */
  getOverdue: () => api.get('/api/grievances/admin/overdue'),
};

// ============================================
// PLACEHOLDER APIs (To be implemented)
// ============================================

// These are NOT in your backend yet, but needed for frontend features
export const paymentsAPI = {
  /**
   * Get payment history (placeholder)
   */
  getHistory: (_userId) => {
    // Mock data for now
    return Promise.resolve({
      data: {
        payments: [
          {
            id: 1,
            type: 'Property Tax',
            amount: 5000,
            status: 'paid',
            date: new Date().toISOString(),
          },
          {
            id: 2,
            type: 'Water Bill',
            amount: 800,
            status: 'pending',
            date: new Date().toISOString(),
          },
        ],
      },
    });
  },

  /**
   * Process payment (placeholder)
   */
  processPayment: (_data) => {
    // Mock implementation
    return Promise.resolve({
      data: {
        message: 'Payment processed successfully',
        transaction_id: 'TXN' + Date.now(),
      },
    });
  },
};

export const creditsAPI = {
  /**
   * Get user's green credits (placeholder)
   */
  getUserCredits: (_userId) => {
    // Mock data
    return Promise.resolve({
      data: [
        {
          id: 1,
          action: 'Tree Plantation',
          points: 50,
          date: new Date().toISOString(),
          verified: true,
        },
        {
          id: 2,
          action: 'Solar Panel Installation',
          points: 200,
          date: new Date(Date.now() - 86400000 * 7).toISOString(),
          verified: true,
        },
      ],
    });
  },

  /**
   * Redeem credits (placeholder)
   */
  redeem: (_data) => {
    return Promise.resolve({
      data: { message: 'Credits redeemed successfully' },
    });
  },
};

export const plantationAPI = {
  /**
   * Get user's plantations (placeholder)
   */
  getUserPlantations: (_userId) => {
    return Promise.resolve({
      data: {
        plantations: [
          {
            id: 1,
            species: 'Neem Tree',
            location: 'Ward 10',
            date: new Date().toISOString(),
            status: 'verified',
          },
        ],
      },
    });
  },

  /**
   * Add plantation record (placeholder)
   */
  add: (_data) => {
    return Promise.resolve({
      data: { message: 'Plantation record added successfully' },
    });
  },
  /**
   * Get overall plantation survival stats (compat shim for admin dashboard)
   */
  getSurvival: () => {
    // If backend endpoint exists, it will be used; otherwise return mock
    if (api) {
      return api.get('/api/plantations/survival').catch(() => Promise.resolve({ data: { rate: 72 } }));
    }
    return Promise.resolve({ data: { rate: 72 } });
  },
};

export const pollutionAPI = {
  /**
   * Get pollution data (placeholder)
   */
  getPollutionData: () => {
    return Promise.resolve({
      data: {
        aqi: 156,
        pm25: 75,
        pm10: 120,
        location: 'Raipur City Center',
        timestamp: new Date().toISOString(),
      },
    });
  },
};

export const solarAPI = {
  /**
   * Calculate solar feasibility (placeholder)
   */
  calculateFeasibility: (data) => {
    return Promise.resolve({
      data: {
        feasible: true,
        estimated_capacity: 5.5,
        estimated_savings: 45000,
        payback_period: 5.2,
      },
    });
  },
};

// Compatibility shims for older frontend imports (some pages expect these named APIs)
export const revenueAPI = {
  /**
   * Get revenue summary for admin dashboard
   */
  getSummary: () => {
    if (api) {
      return api.get('/api/revenue/summary').catch(() =>
        Promise.resolve({ data: { total: 0, monthly: [] } })
      );
    }
    return Promise.resolve({ data: { total: 0, monthly: [] } });
  },
};

// Provide pollutionAPI.getLive as alias to getPollutionData for backward compatibility
if (typeof pollutionAPI.getLive !== 'function') {
  pollutionAPI.getLive = () => pollutionAPI.getPollutionData();
}

// NGO APIs (compatibility shim)
export const ngoAPI = {
  /**
   * Get plantations assigned to an NGO or user
   * @param {string} ngoId
   */
  getPlantations: (ngoId) => {
    if (api) {
      return api.get(`/api/ngos/plantations/${ngoId}`).catch(() => Promise.resolve({ data: { assignments: [], verificationQueue: [] } }));
    }
    return Promise.resolve({ data: { assignments: [], verificationQueue: [] } });
  },
};

export default api;
