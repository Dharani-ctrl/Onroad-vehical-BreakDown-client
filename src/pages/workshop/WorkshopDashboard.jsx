import React, { useState, useEffect } from 'react';
import { Power, MapPin, Navigation2, CheckCircle, Clock, Star, Phone, MessageSquare, TrendingUp, Briefcase } from 'lucide-react';
import WorkshopLayout from './WorkshopLayout';
import axiosInstance from '../../api/axiosInstance';
import toast, { Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function WorkshopDashboard() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ totalEarnings: 0, completedJobs: 0, rating: 0 });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      const [profRes, earnRes, reqRes] = await Promise.all([
        axiosInstance.get('/workshop/profile'),
        axiosInstance.get('/workshop/earnings'),
        axiosInstance.get('/workshop/requests/incoming')
      ]);
      setProfile(profRes.data);
      setStats({
        totalEarnings: earnRes.data.totalEarnings || 0,
        completedJobs: earnRes.data.completedJobs || 0,
        rating: earnRes.data.rating || 0
      });
      setRequests(reqRes.data || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(() => {
      axiosInstance.get('/workshop/requests/incoming').then(res => setRequests(res.data)).catch(console.error);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleAvailability = async () => {
    try {
      const res = await axiosInstance.put('/workshop/availability', { isAvailable: !profile.isAvailable });
      setProfile({ ...profile, isAvailable: res.data.isAvailable });
      toast.success(`You are now ${res.data.isAvailable ? 'Online' : 'Offline'}`);
      if (!res.data.isAvailable) setRequests([]);
    } catch (err) {
      toast.error('Failed to change availability');
    }
  };

  const acceptJob = async (reqId) => {
    try {
      await axiosInstance.post(`/workshop/request/${reqId}/accept`);
      toast.success('Job accepted successfully!');
      navigate('/workshop/active-job');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept job');
      fetchDashboardData();
    }
  };

  if (loading) return (
    <WorkshopLayout title="Workshop Dashboard">
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Loading dashboard...</p>
      </div>
    </WorkshopLayout>
  );

  return (
    <WorkshopLayout title="Dashboard" subtitle="Manage your daily operations and incoming SOS requests">
      <Toaster position="top-right" />
      
      <div className="space-y-8">
        {/* Top Banner Status */}
        <div className="relative bg-gradient-to-br from-slate-900 via-gray-900 to-black rounded-3xl overflow-hidden shadow-2xl">
          <div className={`absolute top-0 right-0 w-96 h-96 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl transition-colors duration-1000 ${profile?.isAvailable ? 'bg-emerald-500/20' : 'bg-red-500/10'}`} />
          <div className="relative z-10 p-8 flex flex-col md:flex-row justify-between items-center">
            
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left mb-6 md:mb-0">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-amber-500/30 border-4 border-white/10 shrink-0">
                {profile?.shopName?.charAt(0) || 'W'}
              </div>
              <div>
                <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-white border border-white/10 mb-2">
                  <span className={`w-2 h-2 rounded-full ${profile?.isAvailable ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`} />
                  <span>{profile?.isAvailable ? 'ONLINE & READY' : 'OFFLINE'}</span>
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">{profile?.shopName || 'Workshop'}</h2>
                <p className="text-gray-400 text-sm flex items-center justify-center md:justify-start">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-gray-500" /> {profile?.address || 'Location not set'}
                </p>
              </div>
            </div>
            
            <div className="flex flex-col items-center">
              <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Service Status</p>
              <button 
                onClick={toggleAvailability}
                className={`relative flex items-center space-x-3 px-6 py-3 rounded-2xl font-bold text-white shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 ${profile?.isAvailable ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-emerald-500/30' : 'bg-gradient-to-r from-gray-700 to-gray-800 shadow-gray-900/50'}`}
              >
                <Power className={`w-5 h-5 ${profile?.isAvailable ? 'text-emerald-100' : 'text-gray-400'}`} />
                <span>{profile?.isAvailable ? 'Go Offline' : 'Go Online'}</span>
              </button>
            </div>

          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm group hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-gray-900">₹{stats.totalEarnings}</p>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">Total Earnings</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm group hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-gray-900">{stats.completedJobs}</p>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">Completed Jobs</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm group hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                <Star className="w-5 h-5 text-amber-500 fill-current" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-gray-900">{stats.rating.toFixed(1)}</p>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">Average Rating</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm group hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-red-500" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-red-600">{requests.length}</p>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">Pending Requests</p>
          </div>
        </div>

        {/* Incoming Requests Section */}
        {profile?.isAvailable ? (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-bold text-gray-900 flex items-center space-x-2">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                  {requests.length > 0 ? (
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
                    </span>
                  ) : (
                    <Navigation2 className="w-4 h-4 text-red-600" />
                  )}
                </div>
                <span>Nearby SOS Requests</span>
              </h3>
            </div>
            
            <div className="p-6">
              {requests.length > 0 ? (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {requests.map(req => (
                    <div key={req._id} className="bg-white rounded-2xl border border-red-100 shadow-md hover:shadow-xl transition-all duration-300 relative overflow-hidden group flex flex-col">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-rose-500"></div>
                      
                      <div className="p-5 flex-1">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-bold text-lg text-gray-900">{req.problemType?.name || 'Emergency'}</h3>
                            <p className="text-gray-500 text-sm font-medium">{req.vehicleId?.brand} {req.vehicleId?.model}</p>
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-600 px-2 py-1 rounded-md border border-red-100">
                            {Math.floor((new Date() - new Date(req.createdAt)) / 60000)}m ago
                          </span>
                        </div>
                        
                        <div className="space-y-2 mb-6">
                          <div className="flex items-start text-xs text-gray-600 bg-gray-50 py-2 px-3 rounded-lg border border-gray-100">
                            <MapPin className="w-4 h-4 text-gray-400 mr-2 shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{req.breakdownLocation?.address || 'Unknown location'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-gray-50 border-t border-gray-100 flex space-x-2">
                        <button onClick={() => setRequests(prev => prev.filter(r => r._id !== req._id))} className="flex-1 bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-100 text-gray-600 py-2.5 rounded-xl text-sm font-bold transition-all">
                          Decline
                        </button>
                        <button onClick={() => acceptJob(req._id)} className="flex-[2] bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white py-2.5 rounded-xl text-sm font-bold shadow-md shadow-red-500/20 transition-all flex justify-center items-center space-x-1.5">
                          <CheckCircle className="w-4 h-4" />
                          <span>Accept Job</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                    <Navigation2 className="w-8 h-8 text-gray-300" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No active requests</h3>
                  <p className="text-gray-500 max-w-sm mx-auto">
                    You are online. We'll notify you when a breakdown request appears in your area.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm mt-4">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border border-gray-200">
              <Power className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">You are Offline</h3>
            <p className="text-gray-500 max-w-md mx-auto mb-8 text-lg">
              Go online to start receiving nearby breakdown requests, connect with users, and earn money.
            </p>
          </div>
        )}
      </div>
    </WorkshopLayout>
  );
}
