import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../store/slices/authSlice';
import { Car, Wrench, Shield, ArrowRight } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import toast, { Toaster } from 'react-hot-toast';

export default function Login() {
  const [role, setRole] = useState('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Auto-redirect if already logged in for this tab
  useEffect(() => {
    const token = sessionStorage.getItem('token');
    const existingRole = sessionStorage.getItem('role');
    if (token && existingRole) {
      if (existingRole === 'admin') navigate('/admin/dashboard');
      else if (existingRole === 'workshop') navigate('/workshop/dashboard');
      else navigate('/user/dashboard');
    }
  }, [navigate]);

  // Pre-fill Admin credentials when Admin role is selected
  useEffect(() => {
    if (role === 'admin') {
      setEmail('admin');
      setPassword('admin');
    } else {
      setEmail('');
      setPassword('');
    }
  }, [role]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axiosInstance.post('/auth/login', { email, password, role });
      
      // Save to Redux & sessionStorage
      dispatch(loginSuccess({ user: response.data, token: response.data.token }));
      toast.success('Login successful!');

      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'workshop') navigate('/workshop/dashboard');
      else navigate('/user/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4">
      <Toaster position="top-right" />
      <div className="max-w-4xl w-full bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        
        {/* Left Side - Branding & Info */}
        <div className="w-full md:w-1/2 p-10 md:p-16 flex flex-col justify-center relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 text-white">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-white/10 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center space-x-3 mb-8">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Car className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight">OnRoad Assist</h1>
            </div>
            
            <h2 className="text-4xl font-extrabold mb-6 leading-tight">
              Stranded?<br/>We've got your back.
            </h2>
            <p className="text-blue-100 text-lg mb-8 leading-relaxed">
              Instant vehicle breakdown assistance connecting you to nearby certified mechanics in real-time.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-blue-100">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-300"></div>
                <p>24/7 Emergency Support</p>
              </div>
              <div className="flex items-center space-x-3 text-blue-100">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-300"></div>
                <p>Verified Mechanics</p>
              </div>
              <div className="flex items-center space-x-3 text-blue-100">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-300"></div>
                <p>Live Tracking & ETA</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full md:w-1/2 p-10 md:p-16 bg-white flex flex-col justify-center">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
            <p className="text-gray-500">Sign in to your account to continue</p>
          </div>

          {/* Role Selector */}
          <div className="flex p-1 bg-gray-100 rounded-xl mb-8">
            <button
              type="button"
              onClick={() => setRole('user')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg flex items-center justify-center space-x-2 transition-all duration-200 ${
                role === 'user' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Car className="w-4 h-4" />
              <span>User</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('workshop')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg flex items-center justify-center space-x-2 transition-all duration-200 ${
                role === 'workshop' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>Mechanic</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('admin')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg flex items-center justify-center space-x-2 transition-all duration-200 ${
                role === 'admin' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>Admin</span>
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-gray-50 focus:bg-white"
                placeholder={role === 'admin' ? 'admin' : 'you@example.com'}
              />
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <a href="#" className="text-sm text-blue-600 hover:text-blue-700 font-medium">Forgot password?</a>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-gray-50 focus:bg-white"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-600/30 transition-all duration-200 flex items-center justify-center space-x-2 group ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          {role !== 'admin' && (
            <p className="mt-8 text-center text-gray-600 text-sm">
              Don't have an account?{' '}
              <Link
                to={`/register?role=${role}`}
                className="text-blue-600 font-semibold hover:text-blue-700"
              >
                Create one now
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
