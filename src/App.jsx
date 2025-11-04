import React, { useState, useEffect, useRef } from 'react';
import { Shield, Menu, X, Home, FileText, Plus, Settings, BarChart3, Bell, User, Search, Filter, Clock, CheckCircle, AlertCircle, MapPin, Phone, Mail, Calendar, TrendingUp, Activity, Construction, Zap, Trash2, Info, Eye, EyeOff, Upload, Edit2, Trash, ChevronLeft, ChevronRight, Download, MessageSquare, HelpCircle, BookOpen, Send } from 'lucide-react';
import { authAPI, complaintsAPI, getImageUrl } from './api/apiService';

const CATEGORIES = [
  { id: 'pothole', label: 'Potholes', icon: Construction },
  { id: 'road', label: 'Damaged Roads', icon: MapPin },
  { id: 'electricity', label: 'Electricity', icon: Zap },
  { id: 'garbage', label: 'Garbage Collection', icon: Trash2 },
  { id: 'other', label: 'Other', icon: FileText }
];

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Clock },
  in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Activity },
  resolved: { label: 'Resolved', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle }
};

export default function PGRS() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [userType, setUserType] = useState('citizen');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [complaints, setComplaints] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [signupData, setSignupData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    password: '', 
    confirmPassword: '',
    userType: 'citizen'
  });

  const [formData, setFormData] = useState({
    title: '',
    category: 'pothole',
    description: '',
    location: '',
    name: '',
    contact: '',
    images: []
  });

  // New state for enhanced features
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [editingComplaint, setEditingComplaint] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const fileInputRef = useRef(null);

  // Load saved session from localStorage
  useEffect(() => {
    const savedSession = localStorage.getItem('pgrs_session');
    if (savedSession) {
      const session = JSON.parse(savedSession);
      setIsAuthenticated(true);
      setUserType(session.userType);
      setLoginData({ email: session.email, password: '' });
    }
    
    const savedComplaints = localStorage.getItem('pgrs_complaints');
    if (savedComplaints) {
      setComplaints(JSON.parse(savedComplaints));
    }
  }, []);

  // Save complaints to localStorage
  useEffect(() => {
    if (complaints.length > 0) {
      localStorage.setItem('pgrs_complaints', JSON.stringify(complaints));
    }
  }, [complaints]);

  // Toast notification helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const sampleComplaints = [
      {
        id: 1,
        title: 'Large pothole on Main Street causing accidents',
        category: 'pothole',
        description: 'Deep pothole approximately 2 feet wide has developed near City Mall junction. Multiple vehicles have been damaged.',
        location: 'Main Street, near City Mall Junction',
        name: 'Rajesh Kumar',
        contact: '9876543210',
        status: 'in_progress',
        date: '2025-10-28',
        adminNotes: 'Repair work has been scheduled for November 8th. Municipal team assigned.',
        priority: 'high'
      },
      {
        id: 2,
        title: 'Street light not working for over a week',
        category: 'electricity',
        description: 'Street light has been non-functional for past 8 days creating safety concerns during night time.',
        location: 'Gandhi Road, Sector 12, Near Park Gate',
        name: 'Priya Sharma',
        contact: '9876543211',
        status: 'resolved',
        date: '2025-10-25',
        adminNotes: 'Faulty transformer replaced on October 30th. Issue resolved.',
        priority: 'medium'
      },
      {
        id: 3,
        title: 'Garbage accumulation in residential area',
        category: 'garbage',
        description: 'Garbage has not been collected for the past 7 days. Strong odor and health concerns.',
        location: 'Park Avenue, Block A, House No. 45-52',
        name: 'Amit Patel',
        contact: '9876543212',
        status: 'pending',
        date: '2025-11-01',
        adminNotes: '',
        priority: 'high'
      },
      {
        id: 4,
        title: 'Broken water pipeline leaking',
        category: 'other',
        description: 'Underground water pipeline has burst causing water wastage and road damage.',
        location: 'MG Road, opposite Bus Stand',
        name: 'Sunita Reddy',
        contact: '9876543213',
        status: 'in_progress',
        date: '2025-10-29',
        adminNotes: 'Plumbing team dispatched. Expected resolution in 48 hours.',
        priority: 'high'
      },
      {
        id: 5,
        title: 'Road damage after recent construction',
        category: 'road',
        description: 'Road surface severely damaged with cracks and uneven surface after cable laying work.',
        location: 'Station Road, near Railway Crossing',
        name: 'Vijay Singh',
        contact: '9876543214',
        status: 'pending',
        date: '2025-11-02',
        adminNotes: '',
        priority: 'medium'
      }
    ];
    if (complaints.length === 0) {
      setComplaints(sampleComplaints);
    }
  }, []);

  const handleLogin = async () => {
    const email = loginData.email.trim();
    const password = loginData.password.trim();
    
    if (!email || !password) {
      showToast('Please enter both email and password', 'error');
      return;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    
    if (password.length < 4) {
      showToast('Password must be at least 4 characters long', 'error');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await authAPI.login({ email, password });
      
      setIsAuthenticated(true);
      setUserType(response.user.userType);
      setShowAuthModal(false);
      
      // Save session with token
      const sessionData = {
        token: response.token,
        user: response.user,
        userType: response.user.userType
      };
      
      if (rememberMe) {
        localStorage.setItem('pgrs_session', JSON.stringify(sessionData));
      } else {
        sessionStorage.setItem('pgrs_session', JSON.stringify(sessionData));
      }
      
      showToast(`Welcome back, ${response.user.name}!`, 'success');
      
      // Load complaints after login
      loadComplaints(response.user.userType);
    } catch (error) {
      showToast(error.message || 'Login failed. Please check your credentials.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Load complaints from backend
  const loadComplaints = async (userType) => {
    try {
      let complaintsData;
      if (userType === 'admin') {
        complaintsData = await complaintsAPI.getAllComplaints();
      } else {
        complaintsData = await complaintsAPI.getUserComplaints();
      }
      
      // Transform backend data to match frontend format
      const transformedComplaints = complaintsData.map(c => ({
        id: c.id,
        title: c.title,
        description: c.description,
        category: c.category,
        location: c.location,
        name: c.user_name || c.name || 'User',
        contact: c.user_phone || c.phone || '',
        status: c.status.toLowerCase().replace(' ', '_'),
        date: new Date(c.created_at).toLocaleDateString(),
        adminNotes: c.admin_notes || '',
        priority: c.priority || 'medium',
        imagePath: c.image_path,
        assignedDepartment: c.assigned_department
      }));
      
      setComplaints(transformedComplaints);
    } catch (error) {
      console.error('Error loading complaints:', error);
      showToast('Failed to load complaints', 'error');
    }
  };

  const handleSignup = async () => {
    const name = signupData.name.trim();
    const email = signupData.email.trim();
    const phone = signupData.phone.trim();
    const password = signupData.password.trim();
    const confirmPassword = signupData.confirmPassword.trim();
    
    if (!name || !email || !phone || !password || !confirmPassword) {
      showToast('Please fill in all fields', 'error');
      return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    
    // Phone validation (10 digits)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
      showToast('Please enter a valid 10-digit phone number', 'error');
      return;
    }
    
    // Password validation
    if (password.length < 6) {
      showToast('Password must be at least 6 characters long', 'error');
      return;
    }
    
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    
    setIsLoading(true);
    
    try {
      await authAPI.register({
        name,
        email,
        phone,
        password,
        userType: signupData.userType
      });
      
      showToast('Account created successfully! Please login.', 'success');
      setAuthMode('login');
      setSignupData({ name: '', email: '', phone: '', password: '', confirmPassword: '', userType: 'citizen' });
    } catch (error) {
      showToast(error.message || 'Registration failed. Email may already exist.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('pgrs_session');
    setIsAuthenticated(false);
    setLoginData({ email: '', password: '' });
    setSignupData({ name: '', email: '', phone: '', password: '', confirmPassword: '', userType: 'citizen' });
    setActiveTab('dashboard');
    showToast('Logged out successfully', 'success');
  };

  const handleForgotPassword = () => {
    const email = forgotPasswordEmail.trim();
    
    if (!email) {
      showToast('Please enter your email address', 'error');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    
    setIsLoading(true);
    setTimeout(() => {
      showToast('Password reset link sent to your email!', 'success');
      setShowForgotPassword(false);
      setForgotPasswordEmail('');
      setIsLoading(false);
    }, 1000);
  };

  const handleSubmitComplaint = async () => {
    const title = formData.title.trim();
    const description = formData.description.trim();
    const location = formData.location.trim();
    
    if (!title || !description || !location) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    
    // Validate title length
    if (title.length < 10) {
      showToast('Complaint title must be at least 10 characters long', 'error');
      return;
    }
    
    // Validate description length
    if (description.length < 20) {
      showToast('Please provide a detailed description (at least 20 characters)', 'error');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Prepare complaint data
      const complaintData = {
        title,
        description,
        category: formData.category,
        location
      };
      
      // Get first image if exists
      const imageFile = formData.images.length > 0 ? formData.images[0].file : null;
      
      // Submit to backend
      const response = await complaintsAPI.submit(complaintData, imageFile);
      
      showToast('Complaint submitted successfully!', 'success');
      
      // Clear form
      setFormData({
        title: '',
        category: 'pothole',
        description: '',
        location: '',
        name: '',
        contact: '',
        images: []
      });
      
      // Reload complaints
      await loadComplaints(userType);
      
      // Add notification
      const notification = {
        id: Date.now(),
        message: `Complaint submitted: ${title}`,
        time: new Date().toLocaleTimeString(),
        read: false
      };
      setNotifications([notification, ...notifications]);
      
      setActiveTab('complaints');
    } catch (error) {
      showToast(error.message || 'Failed to submit complaint', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await complaintsAPI.updateStatus(id, newStatus);
      setComplaints(complaints.map(c => 
        c.id === id ? { ...c, status: newStatus } : c
      ));
      showToast('Status updated successfully', 'success');
    } catch (error) {
      showToast('Failed to update status', 'error');
    }
  };

  const updateAdminNotes = (id, notes) => {
    setComplaints(complaints.map(c => 
      c.id === id ? { ...c, adminNotes: notes } : c
    ));
  };

  const updatePriority = (id, priority) => {
    setComplaints(complaints.map(c => 
      c.id === id ? { ...c, priority } : c
    ));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + formData.images.length > 5) {
      showToast('Maximum 5 images allowed', 'error');
      return;
    }
    
    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Each image must be less than 5MB', 'error');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, { 
            name: file.name, 
            data: reader.result,
            file: file  // Store actual file for upload
          }]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const deleteComplaint = (id) => {
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      setComplaints(complaints.filter(c => c.id !== id));
      showToast('Complaint deleted successfully', 'success');
    }
  };

  const startEditComplaint = (complaint) => {
    setEditingComplaint(complaint);
    setFormData({
      title: complaint.title,
      category: complaint.category,
      description: complaint.description,
      location: complaint.location,
      name: complaint.name,
      contact: complaint.contact,
      images: complaint.images || []
    });
    setActiveTab('submit');
  };

  const saveEditComplaint = () => {
    setComplaints(complaints.map(c => 
      c.id === editingComplaint.id ? { ...c, ...formData } : c
    ));
    setEditingComplaint(null);
    setFormData({
      title: '',
      category: 'pothole',
      description: '',
      location: '',
      name: '',
      contact: '',
      images: []
    });
    showToast('Complaint updated successfully', 'success');
    setActiveTab('complaints');
  };

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         c.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || c.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentComplaints = filteredComplaints.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredComplaints.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Toast Component
  const Toast = ({ message, type }) => (
    <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3 animate-slide-in ${
      type === 'success' ? 'bg-green-500 text-white' : 
      type === 'error' ? 'bg-red-500 text-white' : 
      'bg-blue-500 text-white'
    }`}>
      {type === 'success' && <CheckCircle className="w-5 h-5" />}
      {type === 'error' && <AlertCircle className="w-5 h-5" />}
      {type === 'info' && <Info className="w-5 h-5" />}
      <span className="font-medium">{message}</span>
    </div>
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-100">
        {/* Navigation Bar */}
        <nav className="bg-white/80 backdrop-blur-md border-b border-blue-100 sticky top-0 z-50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-xl">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
                    PGRS Portal
                  </h1>
                  <p className="text-xs text-gray-600">Public Grievance Redressal</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setShowAuthModal(true);
                  }}
                  className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setAuthMode('signup');
                    setShowAuthModal(true);
                  }}
                  className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg"
                >
                  Sign Up
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-block">
                <span className="px-4 py-2 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 rounded-full text-sm font-semibold">
                  Your Voice Matters
                </span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Report Issues,
                <span className="block bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Drive Change
                </span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                Join thousands of citizens making their communities better. Report civic issues, track progress, and see real results with our Public Grievance Redressal System.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => {
                    setAuthMode('signup');
                    setShowAuthModal(true);
                  }}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl text-lg"
                >
                  Get Started Free
                </button>
                <button 
                  onClick={() => {
                    document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-8 py-4 bg-white text-blue-600 rounded-xl font-semibold hover:bg-gray-50 transition-all shadow-md border-2 border-blue-200 text-lg"
                >
                  Learn More
                </button>
              </div>
              <div className="flex items-center space-x-8 pt-4">
                <div>
                  <p className="text-3xl font-bold text-gray-900">500+</p>
                  <p className="text-sm text-gray-600">Issues Resolved</p>
                </div>
                <div className="h-12 w-px bg-gray-300"></div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">1000+</p>
                  <p className="text-sm text-gray-600">Active Citizens</p>
                </div>
                <div className="h-12 w-px bg-gray-300"></div>
                <div>
                  <p className="text-3xl font-bold text-gray-900">95%</p>
                  <p className="text-sm text-gray-600">Satisfaction Rate</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-indigo-700 rounded-3xl blur-3xl opacity-30"></div>
              <div className="relative bg-white rounded-3xl shadow-2xl p-8 border border-blue-100">
                <div className="space-y-6">
                  <div className="flex items-center space-x-4 p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-xl">
                      <Construction className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Pothole Repair</p>
                      <p className="text-sm text-gray-600">Main Street Junction</p>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                      Resolved
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-xl">
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Street Light Issue</p>
                      <p className="text-sm text-gray-600">Gandhi Road</p>
                    </div>
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                      In Progress
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-xl">
                      <Trash2 className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Garbage Collection</p>
                      <p className="text-sm text-gray-600">Park Avenue</p>
                    </div>
                    <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-semibold">
                      Pending
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div id="features-section" className="bg-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Why Choose PGRS?
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                A comprehensive platform designed to make civic engagement simple, transparent, and effective.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 hover:shadow-xl transition-shadow">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Easy Reporting</h3>
                <p className="text-gray-600 leading-relaxed">
                  Submit complaints in seconds with our intuitive interface. Add photos, location, and detailed descriptions effortlessly.
                </p>
              </div>
              <div className="p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 hover:shadow-xl transition-shadow">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                  <Activity className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Real-time Tracking</h3>
                <p className="text-gray-600 leading-relaxed">
                  Monitor the status of your complaints in real-time. Get notifications when actions are taken or issues are resolved.
                </p>
              </div>
              <div className="p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 hover:shadow-xl transition-shadow">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                  <CheckCircle className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Transparent Process</h3>
                <p className="text-gray-600 leading-relaxed">
                  Full transparency with admin updates, priority levels, and resolution timelines. Know exactly what's happening.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-blue-100">© 2025 PGRS Portal. All rights reserved.</p>
          </div>
        </footer>

        {/* Auth Modal */}
        {showAuthModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="px-8 pt-8 pb-6 bg-gradient-to-r from-blue-600 to-indigo-600">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-white p-2 rounded-full">
                      <Shield className="w-6 h-6 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">
                      {authMode === 'login' ? 'Welcome Back' : 'Join PGRS'}
                    </h2>
                  </div>
                  <button
                    onClick={() => setShowAuthModal(false)}
                    className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-blue-100 text-sm">
                  {authMode === 'login' ? 'Sign in to your account' : 'Create your account to get started'}
                </p>
              </div>

              <div className="p-8">
                <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setAuthMode('login')}
                    className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                      authMode === 'login'
                        ? 'bg-white text-blue-600 shadow-md'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    onClick={() => setAuthMode('signup')}
                    className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                      authMode === 'signup'
                        ? 'bg-white text-blue-600 shadow-md'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                {authMode === 'login' ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        value={loginData.email}
                        onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="you@example.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={loginData.password}
                          onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                          placeholder="Enter your password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">Remember me</span>
                      </label>
                      <button 
                        onClick={() => setShowForgotPassword(true)}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <button
                      onClick={handleLogin}
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                          Signing in...
                        </>
                      ) : 'Sign In'}
                    </button>
                    <div className="text-center text-sm text-gray-600 mt-4">
                      <p>Demo: Use any email (include admin for admin access)</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                      <input
                        type="text"
                        value={signupData.name}
                        onChange={(e) => setSignupData({...signupData, name: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        value={signupData.email}
                        onChange={(e) => setSignupData({...signupData, email: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="you@example.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        value={signupData.phone}
                        onChange={(e) => setSignupData({...signupData, phone: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="10-digit mobile number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Account Type</label>
                      <select
                        value={signupData.userType}
                        onChange={(e) => setSignupData({...signupData, userType: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="citizen">Citizen</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={signupData.password}
                          onChange={(e) => setSignupData({...signupData, password: e.target.value})}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                          placeholder="Create a password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          value={signupData.confirmPassword}
                          onChange={(e) => setSignupData({...signupData, confirmPassword: e.target.value})}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                          placeholder="Confirm your password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={handleSignup}
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                          Creating account...
                        </>
                      ) : 'Create Account'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Forgot Password Modal */}
        {showForgotPassword && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="px-8 pt-8 pb-6 bg-gradient-to-r from-blue-600 to-indigo-600">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-white">Reset Password</h2>
                  <button
                    onClick={() => {
                      setShowForgotPassword(false);
                      setForgotPasswordEmail('');
                    }}
                    className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-blue-100 text-sm">
                  Enter your email address and we'll send you a link to reset your password
                </p>
              </div>

              <div className="p-8">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      value={forgotPasswordEmail}
                      onChange={(e) => setForgotPasswordEmail(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="you@example.com"
                      onKeyPress={(e) => e.key === 'Enter' && handleForgotPassword()}
                    />
                  </div>
                  <button
                    onClick={handleForgotPassword}
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Sending...
                      </>
                    ) : 'Send Reset Link'}
                  </button>
                  <button
                    onClick={() => {
                      setShowForgotPassword(false);
                      setForgotPasswordEmail('');
                    }}
                    className="w-full text-sm text-gray-600 hover:text-gray-900 py-2"
                  >
                    Back to Login
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Toast Notification */}
        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    );
  }

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className="text-sm text-green-600 mt-2 flex items-center">
              <TrendingUp className="w-4 h-4 mr-1" />
              {trend}
            </p>
          )}
        </div>
        <div className={`p-4 rounded-xl ${color}`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
      </div>
    </div>
  );

  const ComplaintCard = ({ complaint, isAdmin }) => {
    const CategoryIcon = CATEGORIES.find(c => c.id === complaint.category)?.icon || FileText;
    const statusConfig = STATUS_CONFIG[complaint.status];
    const StatusIcon = statusConfig.icon;

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition-all overflow-hidden">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start space-x-4 flex-1">
              <div className={`p-3 rounded-xl ${
                complaint.priority === 'high' ? 'bg-red-100' : 
                complaint.priority === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
              }`}>
                <CategoryIcon className={`w-6 h-6 ${
                  complaint.priority === 'high' ? 'text-red-600' : 
                  complaint.priority === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{complaint.title}</h3>
                <p className="text-sm text-gray-500 flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    #{complaint.id}
                  </span>
                  <span>•</span>
                  <span>{complaint.date}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border ${statusConfig.color}`}>
                <StatusIcon className="w-3.5 h-3.5 mr-1.5" />
                {statusConfig.label}
              </span>
              {!isAdmin && (
                <div className="flex space-x-1">
                  <button
                    onClick={() => startEditComplaint(complaint)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit complaint"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteComplaint(complaint.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete complaint"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-gray-700 text-sm leading-relaxed">{complaint.description}</p>
            <div className="flex items-start text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              <MapPin className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-gray-400" />
              <span>{complaint.location}</span>
            </div>
            
            {/* Display images if available */}
            {complaint.images && complaint.images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
                {complaint.images.map((img, index) => (
                  <img
                    key={index}
                    src={img.data}
                    alt={`Complaint image ${index + 1}`}
                    className="w-full h-24 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => window.open(img.data, '_blank')}
                  />
                ))}
              </div>
            )}
          </div>

          {isAdmin && (
            <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
              <div className="flex items-center text-sm bg-blue-50 rounded-lg p-3">
                <User className="w-4 h-4 mr-2 text-blue-600" />
                <span className="font-medium text-gray-900">{complaint.name}</span>
                <span className="mx-2 text-gray-400">•</span>
                <span className="text-gray-600">{complaint.contact}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">Status</label>
                  <select
                    value={complaint.status}
                    onChange={(e) => updateStatus(complaint.id, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">Priority</label>
                  <select
                    value={complaint.priority}
                    onChange={(e) => updatePriority(complaint.id, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">Admin Notes</label>
                <textarea
                  value={complaint.adminNotes}
                  onChange={(e) => updateAdminNotes(complaint.id, e.target.value)}
                  placeholder="Add resolution notes or updates..."
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows="3"
                />
              </div>
            </div>
          )}

          {!isAdmin && complaint.adminNotes && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                <p className="text-xs font-semibold text-blue-900 mb-2 uppercase tracking-wide flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  Admin Update
                </p>
                <p className="text-sm text-blue-800 leading-relaxed">{complaint.adminNotes}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors lg:hidden"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-xl">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">PGRS Portal</h1>
                  <p className="text-xs text-gray-500">Grievance Management</p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative"
                >
                  <Bell className="w-5 h-5 text-gray-600" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>
                
                {/* Notification Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">Notifications</h3>
                        <span className="text-xs bg-purple-100 text-blue-600 px-2 py-1 rounded-full">
                          {notifications.filter(n => !n.read).length} new
                        </span>
                      </div>
                    </div>
                    <div className="divide-y divide-gray-100">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                          <p className="text-sm">No notifications yet</p>
                        </div>
                      ) : (
                        notifications.slice(0, 5).map(notif => (
                          <div key={notif.id} className={`p-4 hover:bg-gray-50 cursor-pointer ${!notif.read ? 'bg-blue-50' : ''}`}>
                            <p className="text-sm text-gray-900">{notif.message}</p>
                            <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                          </div>
                        ))
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <div className="p-3 border-t border-gray-200 text-center">
                        <button 
                          onClick={() => setNotifications([])}
                          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Clear all
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-gray-900">
                    {userType === 'admin' ? 'Admin User' : 'Citizen User'}
                  </p>
                  <p className="text-xs text-gray-500">{userType === 'admin' ? 'Administrator' : 'Member'}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center text-white font-semibold">
                  {userType === 'admin' ? 'A' : 'C'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out`}>
          <div className="h-full flex flex-col pt-20 lg:pt-0">
            <nav className="flex-1 px-4 py-6 space-y-2">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  activeTab === 'dashboard'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Home className="w-5 h-5" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => setActiveTab('complaints')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  activeTab === 'complaints'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span>All Complaints</span>
              </button>

              {userType === 'citizen' && (
                <button
                  onClick={() => setActiveTab('submit')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'submit'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Plus className="w-5 h-5" />
                  <span>Submit Complaint</span>
                </button>
              )}

              {userType === 'admin' && (
                <button
                  onClick={() => setActiveTab('analytics')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'analytics'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <BarChart3 className="w-5 h-5" />
                  <span>Analytics</span>
                </button>
              )}

              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  activeTab === 'settings'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </button>
            </nav>

            <div className="p-4 border-t border-gray-200">
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-red-600 hover:bg-red-50 transition-all"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-6 lg:p-8">
          {activeTab === 'dashboard' && (
            <div>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {userType === 'admin' ? 'Admin Dashboard' : 'My Dashboard'}
                </h2>
                <p className="text-gray-600">
                  {userType === 'admin' ? 'Overview of all grievances and system status' : 'Track your submitted complaints and their status'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                  title="Total Complaints"
                  value={complaints.length}
                  icon={FileText}
                  color="bg-gradient-to-r from-blue-600 to-indigo-600"
                  trend="+12% from last month"
                />
                <StatCard
                  title="Pending"
                  value={complaints.filter(c => c.status === 'pending').length}
                  icon={Clock}
                  color="bg-gradient-to-r from-amber-500 to-orange-600"
                />
                <StatCard
                  title="In Progress"
                  value={complaints.filter(c => c.status === 'in_progress').length}
                  icon={Activity}
                  color="bg-gradient-to-r from-blue-500 to-cyan-600"
                />
                <StatCard
                  title="Resolved"
                  value={complaints.filter(c => c.status === 'resolved').length}
                  icon={CheckCircle}
                  color="bg-gradient-to-r from-emerald-500 to-green-600"
                  trend="+8% this week"
                />
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Complaints</h3>
                <div className="space-y-4">
                  {complaints.slice(0, 3).map(complaint => (
                    <ComplaintCard key={complaint.id} complaint={complaint} isAdmin={userType === 'admin'} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'complaints' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">All Complaints</h2>
                <p className="text-gray-600">Browse and manage all submitted grievances</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Search complaints..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="all">All Categories</option>
                      {CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {filteredComplaints.length === 0 ? (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                    <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg font-medium">No complaints found</p>
                    <p className="text-gray-400 text-sm mt-2">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  <>
                    {currentComplaints.map(complaint => (
                      <ComplaintCard key={complaint.id} complaint={complaint} isAdmin={userType === 'admin'} />
                    ))}
                    
                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-center space-x-2 mt-8">
                        <button
                          onClick={() => paginate(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        
                        {[...Array(totalPages)].map((_, index) => (
                          <button
                            key={index + 1}
                            onClick={() => paginate(index + 1)}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                              currentPage === index + 1
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                                : 'border border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {index + 1}
                          </button>
                        ))}
                        
                        <button
                          onClick={() => paginate(currentPage + 1)}
                          disabled={currentPage === totalPages}
                          className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === 'submit' && userType === 'citizen' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Submit New Complaint</h2>
                <p className="text-gray-600">Report a civic issue in your area</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-semibold text-gray-700">
                        Complaint Title <span className="text-red-500">*</span>
                      </label>
                      <span className={`text-xs ${formData.title.length < 10 ? 'text-red-500' : 'text-gray-500'}`}>
                        {formData.title.length}/100 (min 10)
                      </span>
                    </div>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => e.target.value.length <= 100 && setFormData({...formData, title: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Brief title describing the issue"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-semibold text-gray-700">
                        Description <span className="text-red-500">*</span>
                      </label>
                      <span className={`text-xs ${formData.description.length < 20 ? 'text-red-500' : 'text-gray-500'}`}>
                        {formData.description.length}/500 (min 20)
                      </span>
                    </div>
                    <textarea
                      value={formData.description}
                      onChange={(e) => e.target.value.length <= 500 && setFormData({...formData, description: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      rows="5"
                      placeholder="Provide detailed information about the issue"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Location <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Exact location where the issue exists"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Your Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Full name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Contact Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={formData.contact}
                        onChange={(e) => setFormData({...formData, contact: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="10-digit mobile number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Upload Images (Optional)
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <Upload className="w-5 h-5" />
                        <span>Choose Images</span>
                      </button>
                      <p className="text-xs text-gray-500 mt-2">Max 5 images, 5MB each</p>
                    </div>
                    
                    {formData.images.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                        {formData.images.map((img, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={img.data}
                              alt={img.name}
                              className="w-full h-32 object-cover rounded-lg border border-gray-200"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            <p className="text-xs text-gray-600 mt-1 truncate">{img.name}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button
                      onClick={editingComplaint ? saveEditComplaint : handleSubmitComplaint}
                      disabled={isLoading}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                          Submitting...
                        </>
                      ) : editingComplaint ? 'Update Complaint' : 'Submit Complaint'}
                    </button>
                    <button
                      onClick={() => {
                        setFormData({
                          title: '',
                          category: 'pothole',
                          description: '',
                          location: '',
                          name: '',
                          contact: '',
                          images: []
                        });
                        setEditingComplaint(null);
                      }}
                      className="px-8 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && userType === 'admin' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Analytics & Reports</h2>
                <p className="text-gray-600">Insights into complaint patterns and resolution metrics</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Complaints by Category</h3>
                  <div className="space-y-3">
                    {CATEGORIES.map(cat => {
                      const count = complaints.filter(c => c.category === cat.id).length;
                      const percentage = complaints.length > 0 ? (count / complaints.length * 100).toFixed(1) : 0;
                      const Icon = cat.icon;
                      return (
                        <div key={cat.id} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Icon className="w-5 h-5 text-gray-600" />
                            <span className="text-sm font-medium text-gray-700">{cat.label}</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-32 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-indigo-600 to-purple-600 h-2 rounded-full"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-semibold text-gray-900 w-12 text-right">{count}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Overview</h3>
                  <div className="space-y-4">
                    {Object.entries(STATUS_CONFIG).map(([key, config]) => {
                      const count = complaints.filter(c => c.status === key).length;
                      const percentage = complaints.length > 0 ? (count / complaints.length * 100).toFixed(1) : 0;
                      const Icon = config.icon;
                      return (
                        <div key={key}>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <Icon className="w-5 h-5 text-gray-600" />
                              <span className="text-sm font-medium text-gray-700">{config.label}</span>
                            </div>
                            <span className="text-sm font-semibold text-gray-900">{count} ({percentage}%)</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                key === 'pending' ? 'bg-amber-500' :
                                key === 'in_progress' ? 'bg-blue-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">High Priority Complaints</h3>
                <div className="space-y-4">
                  {complaints.filter(c => c.priority === 'high' && c.status !== 'resolved').map(complaint => (
                    <ComplaintCard key={complaint.id} complaint={complaint} isAdmin={true} />
                  ))}
                  {complaints.filter(c => c.priority === 'high' && c.status !== 'resolved').length === 0 && (
                    <p className="text-center text-gray-500 py-8">No high priority pending complaints</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Settings</h2>
                <p className="text-gray-600">Manage your account preferences</p>
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                      <input
                        type="text"
                        defaultValue={userType === 'admin' ? 'Admin User' : 'Citizen User'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        defaultValue={userType === 'admin' ? 'admin@pgrs.gov' : 'citizen@example.com'}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        defaultValue="+91 9876543210"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <button className="mt-6 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all">
                    Save Changes
                  </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Notifications</h3>
                  <div className="space-y-4">
                    <label className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Email notifications</span>
                      <input type="checkbox" defaultChecked className="w-5 h-5 text-blue-600 rounded" />
                    </label>
                    <label className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">SMS notifications</span>
                      <input type="checkbox" defaultChecked className="w-5 h-5 text-blue-600 rounded" />
                    </label>
                    <label className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Status updates</span>
                      <input type="checkbox" defaultChecked className="w-5 h-5 text-blue-600 rounded" />
                    </label>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <button className="mt-6 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all">
                    Update Password
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      
      {/* Toast Notification */}
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}