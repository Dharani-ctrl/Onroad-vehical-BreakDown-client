import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Car, Wrench, ArrowRight, CheckCircle2 } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';

export default function Register() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'workshop' ? 'workshop' : 'user';
  
  const [role, setRole] = useState(initialRole);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...formData, role };
      if (role === 'workshop') {
        payload.lat = 0;
        payload.lng = 0;
      }
      
      const res = await axiosInstance.post('/auth/register', payload);
      toast.success(res.data.message || 'Registration successful!');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4 md:p-8">
      <div className="max-w-6xl w-full bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row">
        
        {/* Left Side - Info */}
        <div className="w-full lg:w-5/12 p-10 md:p-16 flex flex-col justify-center relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 text-white">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-white/10 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl"></div>
          
          <div className="relative z-10">
            <Link to="/login" className="flex items-center space-x-3 mb-12 hover:opacity-80 transition-opacity">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Car className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">OnRoad Assist</h1>
            </Link>
            
            <h2 className="text-4xl font-extrabold mb-6 leading-tight">
              {role === 'user' ? 'Join our community of drivers.' : 'Partner with us and grow your business.'}
            </h2>
            <p className="text-blue-100 text-lg mb-8 leading-relaxed">
              {role === 'user' 
                ? 'Get 24/7 access to thousands of certified mechanics wherever you are.' 
                : 'Connect with stranded drivers nearby and increase your daily revenue.'}
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-blue-100">
                <CheckCircle2 className="w-5 h-5 text-blue-300 shrink-0" />
                <p>{role === 'user' ? 'No subscription fees' : 'Zero upfront costs'}</p>
              </div>
              <div className="flex items-center space-x-3 text-blue-100">
                <CheckCircle2 className="w-5 h-5 text-blue-300 shrink-0" />
                <p>{role === 'user' ? 'Transparent pricing' : 'Guaranteed payments'}</p>
              </div>
              <div className="flex items-center space-x-3 text-blue-100">
                <CheckCircle2 className="w-5 h-5 text-blue-300 shrink-0" />
                <p>{role === 'user' ? 'Live tracking & ETA' : 'Flexible working hours'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full lg:w-7/12 p-10 md:p-16 bg-white flex flex-col justify-center overflow-y-auto max-h-[90vh]">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Create an Account</h2>
            <p className="text-gray-500">Please fill in your details to get started</p>
          </div>

          {/* Role Selector */}
          <div className="flex p-1 bg-gray-100 rounded-xl mb-8 max-w-sm">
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
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            {role === 'user' ? (
              // USER FORM
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input type="text" name="name" onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white" placeholder="John Doe" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                  <input type="email" name="email" onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white" placeholder="john@example.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                  <input type="tel" name="phone" onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white" placeholder="+1 (555) 000-0000" />
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                  <input type="password" name="password" onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white" placeholder="••••••••" />
                </div>
              </div>
            ) : (
              // WORKSHOP FORM
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Workshop / Business Name</label>
                  <input type="text" name="shopName" onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white" placeholder="AutoFix Garage" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Owner Name</label>
                  <input type="text" name="ownerName" onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white" placeholder="Jane Doe" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                  <input type="tel" name="phone" onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white" placeholder="+1 (555) 000-0000" />
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                  <input type="email" name="email" onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white" placeholder="contact@autofix.com" />
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Workshop Address</label>
                  <textarea name="address" onChange={handleChange} rows="2" required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white resize-none" placeholder="123 Main St, City, State"></textarea>
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                  <input type="password" name="password" onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white" placeholder="••••••••" />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white rounded-xl font-semibold shadow-lg shadow-blue-600/30 transition-all duration-200 flex items-center justify-center space-x-2 group mt-6"
            >
              <span>{loading ? 'Processing...' : (role === 'user' ? 'Create User Account' : 'Register Workshop')}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <p className="mt-8 text-center text-gray-600 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-semibold hover:text-blue-700">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
