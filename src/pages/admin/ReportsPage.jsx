import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { BarChart, Bar, PieChart, Pie, Cell, Tooltip, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import axiosInstance from '../../api/axiosInstance';
import toast, { Toaster } from 'react-hot-toast';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COLORS = ['#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6','#EC4899'];

export default function ReportsPage() {
  const [revenue, setRevenue] = useState([]);
  const [reqStats, setReqStats] = useState({ byStatus: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axiosInstance.get('/admin/reports/revenue'),
      axiosInstance.get('/admin/reports/requests'),
    ]).then(([revRes, reqRes]) => {
      setRevenue(revRes.data.map(d => ({ name: MONTHS[d._id.month - 1], revenue: d.revenue, jobs: d.count })));
      setReqStats(reqRes.data);
    }).catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = () => {
    const rows = [['Month','Revenue (₹)','Jobs'], ...revenue.map(r => [r.name, r.revenue, r.jobs])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
      download: 'onroad_revenue_report.csv'
    });
    a.click();
  };

  const totalRevenue = revenue.reduce((s, r) => s + r.revenue, 0);
  const totalJobs = revenue.reduce((s, r) => s + r.jobs, 0);
  const pieData = reqStats.byStatus?.map(s => ({ name: s._id, value: s.count })) || [];

  return (
    <AdminLayout title="Reports & Analytics" subtitle="Platform performance and revenue insights">
      <Toaster position="top-right" />
      <div className="flex justify-end mb-6">
        <button onClick={handleExport} className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium text-sm transition-colors">
          ⬇ Export CSV
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">₹{totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500">Completed Jobs</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{totalJobs}</p>
        </div>
      </div>
      {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-5">Monthly Revenue (₹)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenue}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '10px', border: 'none' }} />
                  <Bar dataKey="revenue" fill="#3B82F6" radius={[4,4,0,0]} name="Revenue (₹)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-5">Requests by Status</h3>
            {pieData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No request data yet</div>}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
