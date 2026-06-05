import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { Eye, X, Ban } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import toast, { Toaster } from 'react-hot-toast';

const STATUS_OPTIONS = ['all', 'pending', 'accepted', 'enroute', 'arrived', 'inprogress', 'completed', 'cancelled'];

const statusBadge = (s) => {
  const m = {
    pending: 'bg-yellow-100 text-yellow-700',
    accepted: 'bg-blue-100 text-blue-700',
    enroute: 'bg-indigo-100 text-indigo-700',
    arrived: 'bg-purple-100 text-purple-700',
    inprogress: 'bg-orange-100 text-orange-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };
  return m[s] || 'bg-gray-100 text-gray-700';
};

function RequestDetailModal({ requestId, onClose, onCancel }) {
  const [req, setReq] = useState(null);
  useEffect(() => {
    axiosInstance.get(`/admin/requests/${requestId}`)
      .then(r => setReq(r.data))
      .catch(() => toast.error('Failed to load request'));
  }, [requestId]);

  if (!req) return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8">Loading...</div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-lg font-bold text-gray-900">Request Details</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-5">
          <div className="flex justify-between items-center">
            <span className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize ${statusBadge(req.status)}`}>{req.status}</span>
            <span className="text-gray-500 text-sm">{new Date(req.createdAt).toLocaleString()}</span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">User</p>
              <p className="font-semibold">{req.userId?.name}</p>
              <p className="text-gray-500">{req.userId?.phone}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Workshop</p>
              <p className="font-semibold">{req.workshopId?.shopName || '—'}</p>
              <p className="text-gray-500">{req.workshopId?.phone || ''}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Problem Type</p>
              <p className="font-semibold">{req.problemType?.name || 'Unknown'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Service Charge</p>
              <p className="font-semibold">₹{req.serviceCharge || '—'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg col-span-2">
              <p className="text-xs text-gray-400 mb-1">Location</p>
              <p className="font-medium">{req.breakdownLocation?.address}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg col-span-2">
              <p className="text-xs text-gray-400 mb-1">Description</p>
              <p>{req.description}</p>
            </div>
          </div>
          {!['completed','cancelled'].includes(req.status) && (
            <button
              onClick={() => { onCancel(requestId); onClose(); }}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium text-sm transition-colors"
            >
              Cancel This Request
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RequestsList() {
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const r = await axiosInstance.get('/admin/requests', { params: { status: statusFilter } });
      setRequests(r.data);
    } catch { toast.error('Failed to load requests'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRequests(); }, [statusFilter]);

  const cancelRequest = async (id) => {
    try {
      await axiosInstance.put(`/admin/requests/${id}/cancel`, { reason: 'Cancelled by admin' });
      toast.success('Request cancelled');
      fetchRequests();
    } catch { toast.error('Failed to cancel'); }
  };

  return (
    <AdminLayout title="Service Requests" subtitle="View and manage all breakdown requests">
      <Toaster position="top-right" />
      {selected && <RequestDetailModal requestId={selected} onClose={() => setSelected(null)} onCancel={cancelRequest} />}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-wrap gap-3 items-center">
          <div className="flex gap-2 flex-wrap">
            {STATUS_OPTIONS.map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${statusFilter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
                  <th className="p-4 text-left font-medium">User</th>
                  <th className="p-4 text-left font-medium">Problem</th>
                  <th className="p-4 text-left font-medium">Workshop</th>
                  <th className="p-4 text-left font-medium">Charge</th>
                  <th className="p-4 text-left font-medium">Status</th>
                  <th className="p-4 text-left font-medium">Date</th>
                  <th className="p-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {requests.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-gray-400">No requests found</td></tr>
                ) : requests.map(req => (
                  <tr key={req._id} className="hover:bg-gray-50/50">
                    <td className="p-4 font-medium text-gray-900">{req.userId?.name || 'N/A'}</td>
                    <td className="p-4 text-gray-600">{req.problemType?.name || 'Unknown'}</td>
                    <td className="p-4 text-gray-600">{req.workshopId?.shopName || '—'}</td>
                    <td className="p-4 text-gray-700">₹{req.serviceCharge || '—'}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusBadge(req.status)}`}>{req.status}</span>
                    </td>
                    <td className="p-4 text-gray-500">{new Date(req.createdAt).toLocaleDateString()}</td>
                    <td className="p-4">
                      <div className="flex justify-end space-x-1">
                        <button onClick={() => setSelected(req._id)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="View Details"><Eye className="w-4 h-4" /></button>
                        {!['completed','cancelled'].includes(req.status) && (
                          <button onClick={() => cancelRequest(req._id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Cancel Request"><Ban className="w-4 h-4" /></button>
                        )}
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
