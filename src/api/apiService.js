// API Service for PGRS Backend Integration

const API_BASE_URL = 'http://localhost:5000/api';

// Helper function to get auth token
const getAuthToken = () => {
  const session = localStorage.getItem('pgrs_session');
  if (session) {
    const { token } = JSON.parse(session);
    return token;
  }
  return null;
};

// Helper function to make API calls
const apiCall = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token && !options.skipAuth) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// ========== AUTH API ==========

export const authAPI = {
  // Register new user
  register: async (userData) => {
    return apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
      skipAuth: true,
    });
  },

  // Login user
  login: async (credentials) => {
    return apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
      skipAuth: true,
    });
  },
};

// ========== COMPLAINTS API ==========

export const complaintsAPI = {
  // Submit new complaint (with image support)
  submit: async (complaintData, imageFile = null) => {
    const token = getAuthToken();
    const formData = new FormData();
    
    formData.append('title', complaintData.title);
    formData.append('description', complaintData.description);
    formData.append('category', complaintData.category);
    formData.append('location', complaintData.location);
    
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/complaints`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit complaint');
      }

      return data;
    } catch (error) {
      console.error('Submit complaint error:', error);
      throw error;
    }
  },

  // Get user's own complaints
  getUserComplaints: async () => {
    return apiCall('/complaints', {
      method: 'GET',
    });
  },

  // Get all complaints (admin only)
  getAllComplaints: async () => {
    return apiCall('/complaints/all', {
      method: 'GET',
    });
  },

  // Update complaint status (admin only)
  updateStatus: async (complaintId, status) => {
    return apiCall(`/complaints/${complaintId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  // Assign department (admin only)
  assignDepartment: async (complaintId, department) => {
    return apiCall(`/complaints/${complaintId}/assign`, {
      method: 'PUT',
      body: JSON.stringify({ department }),
    });
  },
};

// Export API base URL for image paths
export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  return `http://localhost:5000/uploads/${imagePath}`;
};

export default {
  auth: authAPI,
  complaints: complaintsAPI,
  getImageUrl,
};
