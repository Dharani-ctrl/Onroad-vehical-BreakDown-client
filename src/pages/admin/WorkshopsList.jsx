import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { Search, CheckCircle2, XCircle, ShieldBan, Trash2, Eye, X, Pencil, Plus } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import toast, { Toaster } from 'react-hot-toast';

function WorkshopDetailModal({ workshopId, onClose }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    axiosInstance.get(`/admin/workshops/${workshopId}`)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load workshop'));
  }, [workshopId]);

  if (!data) return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-lg">Loading...</div>
    </div>
  );

  const { workshop, completedJobs } = data;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-lg font-bold text-gray-900">Workshop Profile</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <h4 className="text-xl font-bold text-gray-900">{workshop.shopName}</h4>
            <p className="text-gray-500">Owner: {workshop.ownerName}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-gray-400 text-xs">Email</p>
              <p className="font-medium text-gray-800">{workshop.email}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-gray-400 text-xs">Phone</p>
              <p className="font-medium text-gray-800">{workshop.phone}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg col-span-2">
              <p className="text-gray-400 text-xs">Address</p>
              <p className="font-medium text-gray-800">{workshop.address}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-blue-400 text-xs">Completed Jobs</p>
              <p className="font-bold text-blue-700 text-lg">{completedJobs}</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg">
              <p className="text-yellow-500 text-xs">Avg Rating</p>
              <p className="font-bold text-yellow-700 text-lg">★ {workshop.averageRating || 0}</p>
            </div>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-2">Specializations</p>
            <div className="flex flex-wrap gap-2">
              {workshop.specializations?.map(s => (
                <span key={s} className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">{s}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${workshop.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
              {workshop.isApproved ? '✓ Approved' : '⏳ Pending Approval'}
            </span>
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${!workshop.isBlocked ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
              {!workshop.isBlocked ? 'Active' : 'Blocked'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function EditWorkshopModal({ workshop, onClose, onSaved }) {
  const [form, setForm] = useState({
    shopName: workshop.shopName,
    ownerName: workshop.ownerName,
    phone: workshop.phone,
    address: workshop.address
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.put(`/admin/workshops/${workshop._id}`, form);
      toast.success('Workshop updated successfully');
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update workshop');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-white">Edit Workshop</h3>
            <p className="text-blue-100 text-xs mt-1">Update workshop details</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-gray-50/30">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Shop Name</label>
            <input required value={form.shopName} onChange={e => setForm({...form, shopName: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Owner Name</label>
            <input required value={form.ownerName} onChange={e => setForm({...form, ownerName: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
            <input required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Address</label>
            <input required value={form.address} onChange={e => setForm({...form, address: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" />
          </div>
          <div className="pt-2">
            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-70 transform hover:-translate-y-0.5">
              {loading ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Add Workshop Modal ─── */
function AddWorkshopModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    shopName: '',
    ownerName: '',
    email: '',
    phone: '',
    password: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.post('/admin/workshops', form);
      toast.success('Workshop added successfully');
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add workshop');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 flex justify-between items-center sticky top-0 z-10">
          <div>
            <h3 className="text-xl font-bold text-white">Add New Workshop</h3>
            <p className="text-blue-100 text-xs mt-1">Register a service center</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-gray-50/30">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Shop Name</label>
            <input required value={form.shopName} onChange={e => setForm({...form, shopName: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" placeholder="e.g. Quick Fix Auto" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Owner Name</label>
            <input required value={form.ownerName} onChange={e => setForm({...form, ownerName: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" placeholder="e.g. Michael Smith" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
            <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" placeholder="contact@quickfix.com" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
            <input required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" placeholder="9876543210" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Temporary Password</label>
            <input required type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" placeholder="••••••••" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Address</label>
            <input required value={form.address} onChange={e => setForm({...form, address: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" placeholder="Full address" />
          </div>
          <div className="pt-2">
            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-70 transform hover:-translate-y-0.5">
              {loading ? 'Adding Workshop...' : 'Add Workshop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WorkshopsList() {
  const [workshops, setWorkshops] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchWorkshops = async () => {
    setLoading(true);
    try {
      const r = await axiosInstance.get('/admin/workshops', {
        params: { search, status: statusFilter !== 'all' ? statusFilter : undefined }
      });
      setWorkshops(r.data);
    } catch { toast.error('Failed to load workshops'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchWorkshops(); }, [search, statusFilter]);

  const handleApproval = async (id, approve) => {
    try {
      await axiosInstance.put(`/admin/workshops/${id}/${approve ? 'approve' : 'reject'}`);
      toast.success(approve ? 'Workshop approved!' : 'Workshop rejected');
      fetchWorkshops();
    } catch { toast.error('Action failed'); }
  };

  const toggleBlock = async (id, isBlocked) => {
    try {
      await axiosInstance.put(`/admin/workshops/${id}/${isBlocked ? 'unblock' : 'block'}`);
      toast.success(`Workshop ${isBlocked ? 'unblocked' : 'blocked'}`);
      fetchWorkshops();
    } catch { toast.error('Action failed'); }
  };

  const deleteWorkshop = async (id) => {
    if (!window.confirm('Delete this workshop permanently?')) return;
    try {
      await axiosInstance.delete(`/admin/workshops/${id}`);
      toast.success('Workshop deleted');
      fetchWorkshops();
    } catch { toast.error('Failed to delete'); }
  };

  const pendingCount = workshops.filter(w => !w.isApproved).length;

  return (
    <AdminLayout title="Workshop Management" subtitle="Review registrations and manage mechanics">
      <Toaster position="top-right" />
      {selected && <WorkshopDetailModal workshopId={selected} onClose={() => setSelected(null)} />}
      {editModal && <EditWorkshopModal workshop={editModal} onClose={() => setEditModal(null)} onSaved={fetchWorkshops} />}
      {showAddModal && <AddWorkshopModal onClose={() => setShowAddModal(false)} onSaved={fetchWorkshops} />}

      <div className="mb-4 flex justify-end">
        <button onClick={() => setShowAddModal(true)} className="flex items-center space-x-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors">
          <Plus className="w-4 h-4" />
          <span>Add Workshop</span>
        </button>
      </div>

      {pendingCount > 0 && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-center space-x-3">
          <span className="text-yellow-700 font-medium text-sm">⚠ {pendingCount} workshop{pendingCount > 1 ? 's' : ''} pending approval</span>
          <button onClick={() => setStatusFilter('pending')} className="text-yellow-600 underline text-sm">Show only pending</button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-wrap gap-3 justify-between items-center">
          <div className="flex gap-3 flex-wrap">
            <div className="relative w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search workshops..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Workshops</option>
              <option value="pending">Pending Approval</option>
              <option value="approved">Approved</option>
            </select>
          </div>
          <span className="text-sm text-gray-500">{workshops.length} workshops</span>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
                  <th className="p-4 text-left font-medium">Workshop</th>
                  <th className="p-4 text-left font-medium">Contact</th>
                  <th className="p-4 text-left font-medium">Stats</th>
                  <th className="p-4 text-left font-medium">Approval</th>
                  <th className="p-4 text-left font-medium">Status</th>
                  <th className="p-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {workshops.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-gray-400">No workshops found</td></tr>
                ) : workshops.map(ws => (
                  <tr key={ws._id} className="hover:bg-gray-50/50">
                    <td className="p-4">
                      <p className="font-semibold text-gray-900">{ws.shopName}</p>
                      <p className="text-xs text-gray-400">Owner: {ws.ownerName}</p>
                    </td>
                    <td className="p-4">
                      <p className="text-gray-800">{ws.email}</p>
                      <p className="text-gray-500 text-xs">{ws.phone}</p>
                    </td>
                    <td className="p-4">
                      <p className="text-gray-700">{ws.totalJobs || 0} jobs</p>
                      <p className="text-yellow-600 text-xs font-medium">★ {ws.averageRating || 0}</p>
                    </td>
                    <td className="p-4">
                      {!ws.isApproved ? (
                        <div className="flex space-x-1.5">
                          <button onClick={() => handleApproval(ws._id, true)} className="flex items-center space-x-1 px-2 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-xs font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" /><span>Approve</span>
                          </button>
                          <button onClick={() => handleApproval(ws._id, false)} className="flex items-center space-x-1 px-2 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-xs font-medium">
                            <XCircle className="w-3.5 h-3.5" /><span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">Approved</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${!ws.isBlocked ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                        {!ws.isBlocked ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end space-x-1">
                        <button onClick={() => setSelected(ws._id)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="View"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => setEditModal(ws)} className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg" title="Edit"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => toggleBlock(ws._id, ws.isBlocked)} className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg" title="Block/Unblock"><ShieldBan className="w-4 h-4" /></button>
                        <button onClick={() => deleteWorkshop(ws._id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
