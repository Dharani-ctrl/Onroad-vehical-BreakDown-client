import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { Search, ShieldBan, Trash2, Eye, X, Pencil, Plus } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import toast, { Toaster } from 'react-hot-toast';

/* ─── Edit User Modal ─── */
function EditUserModal({ user, onClose, onSaved }) {
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.put(`/admin/users/${user._id}`, form);
      toast.success('User updated successfully');
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-white">Edit User</h3>
            <p className="text-blue-100 text-xs mt-1">Update the user's details</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-gray-50/30">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
            <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
            <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
            <input required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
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

/* ─── Add User Modal ─── */
function AddUserModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.post('/admin/users', form);
      toast.success('User added successfully');
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add user');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-white">Add New User</h3>
            <p className="text-blue-100 text-xs mt-1">Register a new vehicle owner</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-gray-50/30">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
            <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" placeholder="e.g. John Doe" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
            <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm" placeholder="john@example.com" />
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
          <div className="pt-2">
            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-70 transform hover:-translate-y-0.5">
              {loading ? 'Adding User...' : 'Add User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── View User Modal ─── */
function UserDetailModal({ userId, onClose }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    axiosInstance.get(`/admin/users/${userId}`)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load user'));
  }, [userId]);

  if (!data) return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 text-gray-500">Loading...</div>
    </div>
  );

  const { user, history } = data;
  const statusBadge = (s) => ({ pending:'bg-yellow-100 text-yellow-700', completed:'bg-green-100 text-green-700', cancelled:'bg-red-100 text-red-700', accepted:'bg-blue-100 text-blue-700' }[s] || 'bg-gray-100 text-gray-700');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-lg font-bold text-gray-900">User Profile</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-2xl font-bold text-blue-600">{user.name.charAt(0)}</div>
            <div>
              <h4 className="text-xl font-bold text-gray-900">{user.name}</h4>
              <p className="text-gray-500">{user.email} · {user.phone}</p>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{user.isActive ? 'Active' : 'Blocked'}</span>
            </div>
          </div>
          <div>
            <h5 className="font-semibold text-gray-700 mb-2">Vehicles ({user.vehicles?.length || 0})</h5>
            {user.vehicles?.length > 0 ? user.vehicles.map(v => (
              <div key={v._id} className="flex justify-between bg-gray-50 p-3 rounded-lg text-sm mb-2">
                <span className="font-medium">{v.brand} {v.model} ({v.year})</span>
                <span className="text-gray-500">{v.plate}</span>
              </div>
            )) : <p className="text-gray-400 text-sm">No vehicles registered</p>}
          </div>
          <div>
            <h5 className="font-semibold text-gray-700 mb-2">Service History</h5>
            {history?.length > 0 ? history.map(h => (
              <div key={h._id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg text-sm mb-2">
                <div>
                  <p className="font-medium">{h.problemType?.name || 'Unknown'}</p>
                  <p className="text-gray-500">{h.workshopId?.shopName || 'Unassigned'}</p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusBadge(h.status)}`}>{h.status}</span>
                  <p className="text-gray-400 text-xs mt-1">{new Date(h.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            )) : <p className="text-gray-400 text-sm">No service history</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchUsers = async (q = '') => {
    setLoading(true);
    try {
      const r = await axiosInstance.get('/admin/users', { params: { search: q } });
      setUsers(r.data);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchUsers(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const toggleBlock = async (id, isActive) => {
    try {
      await axiosInstance.put(`/admin/users/${id}/${isActive ? 'block' : 'unblock'}`);
      toast.success(`User ${isActive ? 'blocked' : 'unblocked'}`);
      fetchUsers(search);
    } catch { toast.error('Action failed'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await axiosInstance.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      fetchUsers(search);
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <AdminLayout title="User Management" subtitle="Manage all registered vehicle owners">
      <Toaster position="top-right" />
      {viewModal && <UserDetailModal userId={viewModal} onClose={() => setViewModal(null)} />}
      {editModal && <EditUserModal user={editModal} onClose={() => setEditModal(null)} onSaved={() => fetchUsers(search)} />}
      {showAddModal && <AddUserModal onClose={() => setShowAddModal(false)} onSaved={() => fetchUsers(search)} />}

      <div className="mb-4 flex justify-end">
        <button onClick={() => setShowAddModal(true)} className="flex items-center space-x-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors">
          <Plus className="w-4 h-4" />
          <span>Add User</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-wrap gap-3 justify-between items-center">
          <div className="relative w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search by name, email, phone..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <span className="text-sm text-gray-500">{users.length} users found</span>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading users...</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
                  <th className="p-4 text-left font-medium">User</th>
                  <th className="p-4 text-left font-medium">Contact</th>
                  <th className="p-4 text-left font-medium">Vehicles</th>
                  <th className="p-4 text-left font-medium">Joined</th>
                  <th className="p-4 text-left font-medium">Status</th>
                  <th className="p-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-gray-400">No users found</td></tr>
                ) : users.map(user => (
                  <tr key={user._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm shrink-0">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-400">#{user._id.substring(18)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="text-gray-800">{user.email}</p>
                      <p className="text-gray-500 text-xs">{user.phone}</p>
                    </td>
                    <td className="p-4 text-gray-700">{user.vehicles?.length || 0}</td>
                    <td className="p-4 text-gray-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {user.isActive ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end space-x-1">
                        <button onClick={() => setViewModal(user._id)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="View Profile"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => setEditModal(user)} className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg" title="Edit User"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => toggleBlock(user._id, user.isActive)} className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg" title={user.isActive ? 'Block' : 'Unblock'}><ShieldBan className="w-4 h-4" /></button>
                        <button onClick={() => deleteUser(user._id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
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
