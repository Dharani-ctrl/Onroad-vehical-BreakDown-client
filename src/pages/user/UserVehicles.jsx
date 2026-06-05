import React, { useState, useEffect } from 'react';
import { Car, Plus, Trash2, Edit2 } from 'lucide-react';
import UserLayout from './UserLayout';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';

export default function UserVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ type: 'car', brand: '', model: '', year: '', plate: '' });

  const fetchVehicles = async () => {
    try {
      const res = await axiosInstance.get('/user/vehicles');
      setVehicles(res.data);
    } catch { toast.error('Failed to load vehicles'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchVehicles(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axiosInstance.put(`/user/vehicles/${editingId}`, form);
        toast.success('Vehicle updated');
      } else {
        await axiosInstance.post('/user/vehicles', form);
        toast.success('Vehicle added');
      }
      setModalOpen(false);
      fetchVehicles();
    } catch (err) { toast.error('Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return;
    try {
      await axiosInstance.delete(`/user/vehicles/${id}`);
      toast.success('Vehicle deleted');
      fetchVehicles();
    } catch { toast.error('Failed to delete'); }
  };

  const openAddModal = () => {
    setForm({ type: 'car', brand: '', model: '', year: '', plate: '' });
    setEditingId(null);
    setModalOpen(true);
  };

  const openEditModal = (v) => {
    setForm({ type: v.type, brand: v.brand, model: v.model, year: v.year, plate: v.plate });
    setEditingId(v._id);
    setModalOpen(true);
  };

  return (
    <UserLayout title="My Vehicles" subtitle="Manage vehicles associated with your account">
      <div className="flex justify-end mb-6">
        <button onClick={openAddModal} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center shadow-lg shadow-blue-600/30 transition-all">
          <Plus className="w-5 h-5 mr-2" /> Add Vehicle
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">Loading vehicles...</div>
      ) : vehicles.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Car className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Vehicles Found</h3>
          <p className="text-gray-500 mb-6">Add your vehicles to easily request SOS services.</p>
          <button onClick={openAddModal} className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-6 py-3 rounded-xl font-bold transition-colors">
            Add Your First Vehicle
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map(v => (
            <div key={v._id} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-50 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100">
                  <Car className="w-8 h-8 text-gray-500" />
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => openEditModal(v)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(v._id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-gray-900">{v.brand} {v.model}</h3>
                <p className="text-gray-500 mb-4">{v.year} • {v.type.toUpperCase()}</p>
                <div className="inline-block bg-gray-100 px-4 py-2 rounded-lg font-mono font-bold tracking-widest text-gray-800 border border-gray-200 shadow-sm">
                  {v.plate}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">{editingId ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Vehicle Type</label>
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="car">Car</option>
                  <option value="bike">Bike</option>
                  <option value="truck">Truck</option>
                  <option value="van">Van</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Brand</label>
                  <input required value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Toyota" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Model</label>
                  <input required value={form.model} onChange={e => setForm({...form, model: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Camry" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Year</label>
                  <input required type="number" value={form.year} onChange={e => setForm({...form, year: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="2022" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Reg. Plate</label>
                  <input required value={form.plate} onChange={e => setForm({...form, plate: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 uppercase" placeholder="CA-1234" />
                </div>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-bold">
                  Cancel
                </button>
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-600/30">
                  {editingId ? 'Save Changes' : 'Add Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </UserLayout>
  );
}
