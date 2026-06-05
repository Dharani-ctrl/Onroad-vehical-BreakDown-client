import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from './admin/AdminLayout';
import axiosInstance from '../api/axiosInstance';
import toast, { Toaster } from 'react-hot-toast';
import { Wrench, ArrowLeft, MapPin } from 'lucide-react';

export default function RegisterWorkshop() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [useGPS, setUseGPS] = useState(false);
  const [form, setForm] = useState({
    shopName: '', ownerName: '', email: '', phone: '', password: '',
    address: '',
    location: { lat: '', lng: '' },
    specializations: [],
    vehicleTypes: []
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleLocationChange = (e) => setForm({ ...form, location: { ...form.location, [e.target.name]: e.target.value } });

  const detectGPS = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(f => ({ ...f, location: { lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) } }));
        setUseGPS(true);
        toast.success('GPS location detected!');
      },
      () => toast.error('Unable to get GPS location')
    );
  };

  const toggleSpec = (val) => {
    setForm(f => ({
      ...f,
      specializations: f.specializations.includes(val)
        ? f.specializations.filter(s => s !== val)
        : [...f.specializations, val]
    }));
  };

  const toggleVehicle = (val) => {
    setForm(f => ({
      ...f,
      vehicleTypes: f.vehicleTypes.includes(val)
        ? f.vehicleTypes.filter(v => v !== val)
        : [...f.vehicleTypes, val]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.location.lat || !form.location.lng) {
      return toast.error('Please provide GPS coordinates or detect location');
    }
    setLoading(true);
    try {
      await axiosInstance.post('/admin/workshops', {
        ...form,
        location: { lat: parseFloat(form.location.lat), lng: parseFloat(form.location.lng) }
      });
      toast.success('Workshop created successfully!');
      setTimeout(() => navigate('/admin/workshops'), 1200);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create workshop');
    } finally {
      setLoading(false);
    }
  };

  const specs = ['Engine Repair', 'Tyre Service', 'Battery', 'AC Repair', 'Body & Paint', 'Electrical', 'Towing', 'Oil Change'];
  const vehicles = ['Car', 'Bike', 'Truck', 'Van', 'Bus'];

  return (
    <AdminLayout title="Add New Workshop" subtitle="Register a new workshop / service partner">
      <Toaster position="top-right" />
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => navigate('/admin/workshops')}
          className="flex items-center text-gray-500 hover:text-gray-700 mb-6 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Workshops
        </button>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center space-x-4 mb-8">
            <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center">
              <Wrench className="w-7 h-7 text-orange-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">New Workshop</h2>
              <p className="text-gray-500 text-sm">Fill in the workshop details to register a new service partner</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Shop Name</label>
                  <input name="shopName" required value={form.shopName} onChange={handleChange} placeholder="Auto Fix Pro"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Owner Name</label>
                  <input name="ownerName" required value={form.ownerName} onChange={handleChange} placeholder="Ravi Kumar"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                  <input name="email" type="email" required value={form.email} onChange={handleChange} placeholder="shop@example.com"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
                  <input name="phone" required value={form.phone} onChange={handleChange} placeholder="+91 98765 43210"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition-colors" />
                </div>
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <input name="password" type="password" required value={form.password} onChange={handleChange} placeholder="Minimum 6 characters"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition-colors" />
            </div>

            {/* Address & Location */}
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Location</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Shop Address</label>
                  <input name="address" required value={form.address} onChange={handleChange} placeholder="123 Main Street, City, State"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition-colors" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Latitude</label>
                    <input name="lat" type="number" step="any" required value={form.location.lat} onChange={handleLocationChange} placeholder="e.g. 13.0827"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Longitude</label>
                    <input name="lng" type="number" step="any" required value={form.location.lng} onChange={handleLocationChange} placeholder="e.g. 80.2707"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400 focus:bg-white transition-colors" />
                  </div>
                </div>
                <button type="button" onClick={detectGPS}
                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all border ${useGPS ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200'}`}>
                  <MapPin className="w-4 h-4" />
                  <span>{useGPS ? '✓ GPS Location Detected' : 'Auto-detect GPS Location'}</span>
                </button>
              </div>
            </div>

            {/* Specializations */}
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Specializations</h3>
              <div className="flex flex-wrap gap-2">
                {specs.map(s => (
                  <button key={s} type="button" onClick={() => toggleSpec(s)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.specializations.includes(s) ? 'bg-orange-600 text-white border-orange-600 shadow-sm' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-orange-300'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Vehicle Types */}
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Vehicle Types Handled</h3>
              <div className="flex flex-wrap gap-2">
                {vehicles.map(v => (
                  <button key={v} type="button" onClick={() => toggleVehicle(v)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.vehicleTypes.includes(v) ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-blue-300'}`}>
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex space-x-3 pt-4 border-t border-gray-100">
              <button type="button" onClick={() => navigate('/admin/workshops')}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3.5 rounded-xl font-bold transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={loading}
                className="flex-1 bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-600/30 transition-all">
                {loading ? 'Creating...' : 'Create Workshop'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
