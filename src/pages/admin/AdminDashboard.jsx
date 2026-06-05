import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { Users, Wrench, AlertTriangle, IndianRupee, CheckCircle, Clock, ShieldCheck, TrendingUp, Activity } from 'lucide-react';
import {
  BarChart, Bar, PieChart, Pie, Cell, Tooltip,
  XAxis, YAxis, CartesianGrid, ResponsiveContainer
} from 'recharts';
import axiosInstance from '../../api/axiosInstance';
import toast, { Toaster } from 'react-hot-toast';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COLORS = ['#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6','#EC4899'];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers:0, totalWorkshops:0, activeRequests:0, completedJobs:0, pendingApprovals:0, totalRevenue:0 });
  const [revenueData, setRevenueData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axiosInstance.get('/admin/stats').then(r => setStats(r.data)).catch(() => {}),
      axiosInstance.get('/admin/reports/revenue').then(r => setRevenueData(r.data.map(d => ({ name: MONTHS[d._id.month - 1], revenue: d.revenue, jobs: d.count })))).catch(() => {}),
      axiosInstance.get('/admin/reports/requests').then(r => setPieData((r.data.byStatus || []).map(s => ({ name: s._id, value: s.count })))).catch(() => {}),
      axiosInstance.get('/admin/requests').then(r => setRecentRequests(r.data.slice(0, 5))).catch(() => {})
    ]).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, bg: 'bg-blue-50', text: 'text-blue-600', hover: 'hover:border-blue-200' },
    { label: 'Workshops', value: stats.totalWorkshops, icon: Wrench, bg: 'bg-indigo-50', text: 'text-indigo-600', hover: 'hover:border-indigo-200' },
    { label: 'Active Requests', value: stats.activeRequests, icon: AlertTriangle, bg: 'bg-rose-50', text: 'text-rose-600', hover: 'hover:border-rose-200' },
    { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: IndianRupee, bg: 'bg-emerald-50', text: 'text-emerald-600', hover: 'hover:border-emerald-200' },
    { label: 'Completed Jobs', value: stats.completedJobs, icon: CheckCircle, bg: 'bg-teal-50', text: 'text-teal-600', hover: 'hover:border-teal-200' },
    { label: 'Pending Approvals', value: stats.pendingApprovals, icon: Clock, bg: 'bg-amber-50', text: 'text-amber-600', hover: 'hover:border-amber-200' },
  ];

  const statusBadge = (s) => {
    const m = { 
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200', 
      accepted: 'bg-blue-100 text-blue-700 border-blue-200', 
      enroute: 'bg-indigo-100 text-indigo-700 border-indigo-200', 
      inprogress: 'bg-orange-100 text-orange-700 border-orange-200', 
      completed: 'bg-emerald-100 text-emerald-700 border-emerald-200', 
      cancelled: 'bg-red-100 text-red-700 border-red-200' 
    };
    return m[s] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  if (loading) return (
    <AdminLayout title="Dashboard Overview">
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-rose-200 border-t-rose-600 rounded-full animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Loading command center...</p>
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout title="Dashboard Overview" subtitle="High-level metrics and system activity">
      <Toaster position="top-right" />

      <div className="space-y-8">
        
        {/* Hero Welcome Banner */}
        <div className="relative bg-gradient-to-br from-gray-900 via-rose-950 to-gray-900 rounded-3xl overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
          <div className="relative z-10 p-8 flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-6 mb-6 md:mb-0">
              <div className="w-20 h-20 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-rose-500/30 border-4 border-white/10 shrink-0">
                <ShieldCheck className="w-10 h-10" />
              </div>
              <div>
                <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-rose-300 border border-white/10 mb-2">
                  <Activity className="w-3.5 h-3.5" />
                  <span>SYSTEM ONLINE</span>
                </div>
                <h2 className="text-3xl font-bold text-white mb-1">Welcome back, Admin</h2>
                <p className="text-gray-400 text-sm">Here's what's happening across the OnRoad network today.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {statCards.map(({ label, value, icon: Icon, bg, text, hover }) => (
            <div key={label} className={`bg-white rounded-2xl border border-gray-100 p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${hover} group`}>
              <div className="flex justify-between items-start mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg} group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-5 h-5 ${text}`} />
                </div>
                {label === 'Total Revenue' && <TrendingUp className="w-4 h-4 text-emerald-500" />}
              </div>
              <p className={`text-2xl font-extrabold ${label === 'Total Revenue' ? 'text-emerald-600' : 'text-gray-900'} mt-1`}>{value}</p>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center mr-3">
                <BarChart className="w-4 h-4 text-blue-600" />
              </div>
              Revenue Overview
            </h3>
            <div className="h-72">
              {revenueData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} dx={-10} />
                    <Tooltip 
                      cursor={{ fill: '#F3F4F6', opacity: 0.4 }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontWeight: 'bold' }} 
                    />
                    <Bar dataKey="revenue" fill="#f43f5e" radius={[6, 6, 0, 0]} name="Revenue (₹)" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                  <BarChart className="w-12 h-12 mb-3 text-gray-300" />
                  <p className="text-sm font-semibold">No revenue data yet</p>
                  <p className="text-xs mt-1">Metrics will appear after completed jobs</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
              <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center mr-3">
                <PieChart className="w-4 h-4 text-purple-600" />
              </div>
              Requests Distribution
            </h3>
            <div className="h-72">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} dataKey="value" stroke="none">
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                  <PieChart className="w-12 h-12 mb-3 text-gray-300" />
                  <p className="text-sm font-semibold">No requests yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Requests Table */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
            <h3 className="text-lg font-bold text-gray-900 flex items-center">
              <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center mr-3">
                <Clock className="w-4 h-4 text-orange-500" />
              </div>
              Recent Service Requests
            </h3>
            <a href="/admin/requests" className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl font-bold transition-colors">
              View All
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50/50 text-xs text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-6 py-4 text-left font-bold">User</th>
                  <th className="px-6 py-4 text-left font-bold">Problem Type</th>
                  <th className="px-6 py-4 text-left font-bold">Workshop</th>
                  <th className="px-6 py-4 text-left font-bold">Status</th>
                  <th className="px-6 py-4 text-right font-bold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentRequests.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-gray-400 font-medium">No service requests yet</td></tr>
                ) : recentRequests.map(req => (
                  <tr key={req._id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-900">{req.userId?.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{req.problemType?.name || 'Unknown'}</td>
                    <td className="px-6 py-4 text-gray-600">{req.workshopId?.shopName || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize border ${statusBadge(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-right font-medium">{new Date(req.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
