import React, { useState, useEffect } from 'react';
import { FileText, MapPin, Search } from 'lucide-react';
import WorkshopLayout from './WorkshopLayout';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';

export default function WorkshopHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/workshop/history')
      .then(res => setHistory(res.data))
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <WorkshopLayout title="Job History" subtitle="Review your past completed and cancelled jobs">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="relative w-72">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search jobs..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm" />
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">Loading history...</div>
        ) : history.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Job History</h3>
            <p className="text-gray-500">You haven't completed any jobs yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Service</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Earnings</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {history.map(job => (
                  <tr key={job._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 font-medium">{new Date(job.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900">{job.userId?.name}</p>
                      <p className="text-xs text-gray-500">{job.userId?.phone}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900">{job.problemType?.name}</p>
                      <p className="text-xs text-gray-500">{job.vehicleId?.brand} - {job.vehicleId?.plate}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center max-w-[200px]">
                        <MapPin className="w-4 h-4 mr-1 text-gray-400 shrink-0" />
                        <span className="truncate">{job.breakdownLocation?.address}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">₹{job.serviceCharge || 0}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${job.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {job.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </WorkshopLayout>
  );
}
