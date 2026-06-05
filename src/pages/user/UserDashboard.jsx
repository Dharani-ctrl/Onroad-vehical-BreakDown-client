import React, { useState, useEffect } from 'react';
import {
  AlertTriangle, MapPin, Navigation, Car, History,
  ChevronRight, Zap, Phone, Shield, Clock, CheckCircle,
  TrendingUp, Activity
} from 'lucide-react';
import UserLayout from './UserLayout';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const PROBLEM_ICONS = ['🔋', '🔧', '🛞', '⛽', '🌡️', '🔑', '💨', '🚗'];

export default function UserDashboard() {
  const [step, setStep] = useState(0); // 0=idle, 1=problem, 2=location, 3=submitting
  const [vehicles, setVehicles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [selectedProblem, setSelectedProblem] = useState('');
  const [location, setLocation] = useState({ lat: null, lng: null, address: '' });
  const [locating, setLocating] = useState(false);

  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('user') || '{}');

  useEffect(() => {
    let isMounted = true;

    // Check for active request first
    axiosInstance.get('/user/requests/active')
      .then(res => { if (isMounted && res.data) navigate('/user/active-request'); })
      .catch(() => {});

    Promise.all([
      axiosInstance.get('/user/vehicles'),
      axiosInstance.get('/admin/categories'),
      axiosInstance.get('/user/requests'),
    ]).then(([vehRes, catRes, reqRes]) => {
      if (!isMounted) return;
      const veh = vehRes.data || [];
      const reqs = reqRes.data || [];
      setVehicles(veh);
      if (veh.length > 0) setSelectedVehicle(veh[0]._id);
      setCategories(catRes.data || []);
      setHistory(reqs.slice(0, 3));
      setStats({
        total: reqs.length,
        completed: reqs.filter(r => r.status === 'completed').length,
        pending: reqs.filter(r => ['pending', 'accepted', 'enroute', 'arrived', 'inprogress'].includes(r.status)).length,
      });
    }).catch(() => { if (isMounted) toast.error('Failed to load dashboard data'); })
      .finally(() => { if (isMounted) setLoading(false); });

    return () => { isMounted = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const detectLocation = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported by your browser');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)} (GPS Detected)`
        });
        setLocating(false);
        setStep(2);
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) {
          toast.error('Location access denied. Please allow location permission and try again.');
        } else if (err.code === 3) {
          toast.error('Location detection timed out. Please try again.');
        } else {
          toast.error('Unable to detect location. Please try again.');
        }
      },
      { timeout: 10000, enableHighAccuracy: false, maximumAge: 60000 }
    );
  };

  const handleSOSSubmit = async () => {
    if (!selectedVehicle || !selectedProblem || !location.lat) return toast.error('Please complete all steps');
    setStep(3);
    try {
      await axiosInstance.post('/request', {
        vehicleId: selectedVehicle,
        problemType: selectedProblem,
        description: 'Emergency SOS request',
        lat: location.lat,
        lng: location.lng,
        address: location.address
      });
      toast.success('🚨 SOS sent! Finding nearby mechanics...');
      setTimeout(() => navigate('/user/active-request'), 2000);
    } catch {
      toast.error('Failed to send SOS request');
      setStep(2);
    }
  };

  const resetSOS = () => {
    setStep(0);
    setSelectedProblem('');
    setLocation({ lat: null, lng: null, address: '' });
  };

  const statusColor = { completed: 'text-emerald-600 bg-emerald-50', cancelled: 'text-red-500 bg-red-50', pending: 'text-amber-600 bg-amber-50' };

  return (
    <UserLayout title="Dashboard" subtitle={`Welcome back, ${user?.name?.split(' ')[0] || 'User'} 👋`}>
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4" />
          <p className="text-gray-500 font-medium">Loading dashboard...</p>
        </div>
      ) : (
        <div className="space-y-8">

          {/* ── Stats Row ── */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm group hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                  <Activity className="w-5 h-5 text-blue-600" />
                </div>
                <TrendingUp className="w-4 h-4 text-gray-300" />
              </div>
              <p className="text-3xl font-extrabold text-gray-900">{stats.total}</p>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">Total Requests</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm group hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-emerald-600">{stats.completed}</p>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">Completed</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm group hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-500" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-amber-500">{stats.pending}</p>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">Active</p>
            </div>
          </div>

          {/* ── SOS Section ── */}
          <div className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-3xl overflow-hidden shadow-2xl">
            {/* Background decorations */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-red-500/10 rounded-full translate-y-1/2 -translate-x-1/3 blur-3xl" />

            <div className="relative z-10 p-8">
              {step === 0 && (
                <div className="flex flex-col md:flex-row items-center gap-8">
                  {/* SOS Button */}
                  <div className="relative flex items-center justify-center shrink-0">
                    <div className="absolute w-52 h-52 rounded-full bg-red-500/10 animate-ping" style={{ animationDuration: '3s' }} />
                    <div className="absolute w-44 h-44 rounded-full bg-red-500/15 animate-ping" style={{ animationDuration: '2s' }} />
                    <button
                      onClick={() => {
                        if (vehicles.length === 0) {
                          toast.error('Add a vehicle first to request help');
                          return navigate('/user/vehicles');
                        }
                        setStep(1);
                      }}
                      className="relative w-36 h-36 bg-gradient-to-b from-red-500 to-red-700 rounded-full shadow-[0_0_60px_rgba(239,68,68,0.5)] flex flex-col items-center justify-center border-4 border-red-400/30 active:scale-95 hover:shadow-[0_0_80px_rgba(239,68,68,0.7)] transition-all duration-300"
                    >
                      <AlertTriangle className="w-10 h-10 text-white mb-1" />
                      <span className="text-white font-black text-2xl tracking-widest">SOS</span>
                    </button>
                  </div>

                  {/* Info */}
                  <div className="text-white text-center md:text-left">
                    <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-xs font-bold text-red-300 border border-red-400/20 mb-4">
                      <Zap className="w-3.5 h-3.5" />
                      <span>EMERGENCY ASSISTANCE</span>
                    </div>
                    <h2 className="text-3xl font-extrabold mb-3 leading-tight">Stranded on the road?</h2>
                    <p className="text-blue-200 text-base mb-6 leading-relaxed max-w-sm">
                      Press SOS to instantly alert nearby verified mechanics. Help arrives in minutes.
                    </p>
                    <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                      {[{ icon: Shield, text: 'Verified Mechanics' }, { icon: Clock, text: 'Fast Response' }, { icon: Phone, text: '24/7 Support' }].map(({ icon: Icon, text }) => (
                        <div key={text} className="flex items-center space-x-2 bg-white/10 px-3 py-2 rounded-xl text-sm text-blue-200 border border-white/10">
                          <Icon className="w-3.5 h-3.5 text-blue-400" />
                          <span>{text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <p className="text-xs text-blue-400 font-bold uppercase tracking-wider mb-1">Step 1 of 2</p>
                      <h3 className="text-2xl font-bold text-white">What happened?</h3>
                    </div>
                    <button onClick={resetSOS} className="text-blue-300 hover:text-white bg-white/10 p-2 rounded-full transition-colors">✕</button>
                  </div>

                  {/* Problem grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                    {categories.map((cat, i) => (
                      <button
                        key={cat._id}
                        onClick={() => setSelectedProblem(cat._id)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all ${selectedProblem === cat._id ? 'border-red-400 bg-red-500/20 shadow-lg shadow-red-500/20' : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20'}`}
                      >
                        <div className="text-2xl mb-2">{PROBLEM_ICONS[i % PROBLEM_ICONS.length]}</div>
                        <p className={`text-sm font-semibold ${selectedProblem === cat._id ? 'text-red-300' : 'text-white'}`}>{cat.name}</p>
                      </button>
                    ))}
                  </div>

                  {/* Vehicle select */}
                  <div className="mb-6">
                    <label className="block text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">Select Vehicle</label>
                    <select
                      value={selectedVehicle}
                      onChange={e => setSelectedVehicle(e.target.value)}
                      className="w-full bg-white/10 border border-white/20 text-white rounded-xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-red-400 focus:border-red-400 backdrop-blur-sm"
                    >
                      {vehicles.map(v => (
                        <option key={v._id} value={v._id} className="text-gray-900 bg-white">
                          {v.brand} {v.model} — {v.plate}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    disabled={!selectedProblem || !selectedVehicle}
                    onClick={detectLocation}
                    className="w-full bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 disabled:opacity-40 text-white font-bold py-4 rounded-2xl shadow-xl shadow-red-500/30 transition-all flex items-center justify-center space-x-3 text-lg"
                  >
                    {locating ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        <span>Detecting Location...</span>
                      </>
                    ) : (
                      <>
                        <MapPin className="w-5 h-5" />
                        <span>Confirm My Location</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <p className="text-xs text-blue-400 font-bold uppercase tracking-wider mb-1">Step 2 of 2</p>
                      <h3 className="text-2xl font-bold text-white">Confirm & Send SOS</h3>
                    </div>
                    <button onClick={() => setStep(1)} className="text-blue-300 hover:text-white bg-white/10 px-3 py-1.5 rounded-lg text-sm transition-colors">← Back</button>
                  </div>

                  {/* Summary */}
                  <div className="grid md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
                      <p className="text-xs text-blue-400 font-bold uppercase tracking-wider mb-1">Problem</p>
                      <p className="text-white font-semibold">{categories.find(c => c._id === selectedProblem)?.name}</p>
                    </div>
                    <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
                      <p className="text-xs text-blue-400 font-bold uppercase tracking-wider mb-1">Vehicle</p>
                      <p className="text-white font-semibold">{vehicles.find(v => v._id === selectedVehicle)?.brand} {vehicles.find(v => v._id === selectedVehicle)?.model}</p>
                    </div>
                  </div>

                  <div className="bg-white/10 rounded-2xl p-4 border border-green-400/30 mb-6 flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center shrink-0">
                      <Navigation className="w-4 h-4 text-green-400" />
                    </div>
                    <div>
                      <p className="text-xs text-green-400 font-bold uppercase">Location Detected</p>
                      <p className="text-white text-sm">{location.address}</p>
                    </div>
                  </div>

                  <button
                    onClick={handleSOSSubmit}
                    className="w-full bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-black py-5 rounded-2xl shadow-2xl shadow-red-500/40 transition-all text-xl uppercase tracking-widest flex items-center justify-center space-x-3"
                  >
                    <AlertTriangle className="w-6 h-6" />
                    <span>🚨 Send SOS Now</span>
                  </button>
                </div>
              )}

              {step === 3 && (
                <div className="text-center py-8 animate-in fade-in duration-500">
                  <div className="w-24 h-24 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6 relative">
                    <div className="absolute inset-0 rounded-full border-4 border-blue-400/30 border-t-blue-400 animate-spin" />
                    <Navigation className="w-10 h-10 text-blue-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-3">Finding Mechanics...</h2>
                  <p className="text-blue-200">Alerting certified mechanics near your location. Please wait.</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Bottom Grid: Vehicles + History ── */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* My Vehicles */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Car className="w-4 h-4 text-blue-600" />
                  </div>
                  <span>My Vehicles</span>
                </h3>
                <button
                  onClick={() => navigate('/user/vehicles')}
                  className="text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-4 py-1.5 rounded-lg transition-colors flex items-center space-x-1"
                >
                  <span>+ Add</span>
                </button>
              </div>
              <div className="p-4 space-y-3">
                {vehicles.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Car className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="text-gray-500 text-sm font-medium">No vehicles added yet</p>
                    <button onClick={() => navigate('/user/vehicles')} className="mt-3 text-blue-600 text-sm font-bold hover:underline">Add your first vehicle →</button>
                  </div>
                ) : vehicles.map(v => (
                  <div key={v._id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-blue-50 hover:border-blue-100 transition-colors group">
                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center shrink-0 group-hover:border-blue-200 transition-colors">
                      <span className="text-2xl">{v.type === 'bike' ? '🏍️' : v.type === 'truck' ? '🚛' : v.type === 'van' ? '🚐' : '🚗'}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">{v.brand} {v.model}</h4>
                      <p className="text-xs text-gray-500 font-medium">{v.year} • {v.type?.toUpperCase()}</p>
                    </div>
                    <span className="text-xs font-black tracking-widest text-gray-700 bg-gray-200 px-3 py-1.5 rounded-lg font-mono border border-gray-300">
                      {v.plate}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent History */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 flex items-center space-x-2">
                  <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
                    <History className="w-4 h-4 text-purple-600" />
                  </div>
                  <span>Recent History</span>
                </h3>
                <button
                  onClick={() => navigate('/user/history')}
                  className="text-sm font-bold text-gray-500 hover:text-gray-700 bg-gray-100 px-4 py-1.5 rounded-lg transition-colors flex items-center space-x-1"
                >
                  <span>View All</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="divide-y divide-gray-50">
                {history.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <History className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="text-gray-500 text-sm font-medium">No service history yet</p>
                  </div>
                ) : history.map(req => (
                  <div key={req._id} className="flex items-center space-x-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${statusColor[req.status] || 'bg-gray-50 text-gray-400'}`}>
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 text-sm truncate">{req.problemType?.name || 'Service'}</h4>
                      <p className="text-xs text-gray-400 mt-0.5">{new Date(req.createdAt).toLocaleDateString()} • {req.vehicleId?.brand} {req.vehicleId?.model}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-gray-900">₹{req.serviceCharge || 0}</p>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${req.status === 'completed' ? 'text-emerald-600' : req.status === 'cancelled' ? 'text-red-500' : 'text-amber-500'}`}>
                        {req.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}
    </UserLayout>
  );
}
