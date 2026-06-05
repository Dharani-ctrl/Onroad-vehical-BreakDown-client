import React, { useState, useEffect } from 'react';
import { IndianRupee, TrendingUp, Calendar, DownloadCloud } from 'lucide-react';
import WorkshopLayout from './WorkshopLayout';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';

export default function WorkshopEarnings() {
  const [data, setData] = useState({ totalEarnings: 0, completedJobs: 0, requests: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/workshop/earnings')
      .then(res => setData(res.data))
      .catch(() => toast.error('Failed to load earnings'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <WorkshopLayout><div className="p-8 text-center text-gray-500">Loading Earnings...</div></WorkshopLayout>;

  return (
    <WorkshopLayout title="Earnings Overview" subtitle="Track your revenue and platform payouts">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-6 shadow-lg shadow-green-600/20 text-white relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <IndianRupee className="w-8 h-8 text-white/80 mb-4" />
          <p className="text-green-100 font-medium mb-1">Total Lifetime Earnings</p>
          <h2 className="text-4xl font-extrabold">₹{data.totalEarnings}</h2>
        </div>
        
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col justify-center">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-blue-50 rounded-lg"><TrendingUp className="w-5 h-5 text-blue-600" /></div>
            <p className="text-gray-500 font-medium">Completed Jobs</p>
          </div>
          <h3 className="text-3xl font-extrabold text-gray-900 mt-2">{data.completedJobs}</h3>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col justify-center">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-purple-50 rounded-lg"><Calendar className="w-5 h-5 text-purple-600" /></div>
            <p className="text-gray-500 font-medium">This Month</p>
          </div>
          <h3 className="text-3xl font-extrabold text-gray-900 mt-2">₹{data.totalEarnings}</h3>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-900">Recent Payouts</h3>
          <button className="flex items-center space-x-2 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-4 py-2 rounded-lg transition-colors">
            <DownloadCloud className="w-4 h-4" />
            <span>Download Statement</span>
          </button>
        </div>
        
        {data.requests.length === 0 ? (
          <div className="p-10 text-center text-gray-500">No earnings data available yet.</div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Job ID</th>
                <th className="px-6 py-4">Gross Earnings</th>
                <th className="px-6 py-4">Platform Fee (10%)</th>
                <th className="px-6 py-4 text-right">Net Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.requests.map(req => {
                const gross = req.serviceCharge || 0;
                const fee = gross * 0.1;
                const net = gross - fee;
                return (
                  <tr key={req._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-600">{new Date(req.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-gray-500 font-mono text-xs">#{req._id.substring(18)}</td>
                    <td className="px-6 py-4 text-gray-900">₹{gross.toFixed(2)}</td>
                    <td className="px-6 py-4 text-red-500">-₹{fee.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right font-bold text-green-600">₹{net.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </WorkshopLayout>
  );
}
