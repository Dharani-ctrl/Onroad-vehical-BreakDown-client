import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  BarChart3, Users, Wrench, AlertTriangle, Tag, FileText, UserCircle, LogOut, ShieldCheck, Menu, X, Bell
} from 'lucide-react';

export default function AdminLayout({ children, title, subtitle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = () => {
    sessionStorage.removeItem('token');
    navigate('/login');
  };

  const navItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: BarChart3 },
    { path: '/admin/users', label: 'Users', icon: Users },
    { path: '/admin/workshops', label: 'Workshops', icon: Wrench },
    { path: '/admin/requests', label: 'Requests', icon: AlertTriangle },
    { path: '/admin/categories', label: 'Categories', icon: Tag },
    { path: '/admin/reports', label: 'Reports', icon: FileText },
    { path: '/admin/profile', label: 'Profile', icon: UserCircle },
  ];

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="p-6 flex items-center space-x-3">
        <div className="w-10 h-10 bg-gradient-to-tr from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/30">
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white leading-tight">OnRoad</h1>
          <p className="text-xs text-rose-400 font-semibold uppercase tracking-wider">Admin Portal</p>
        </div>
      </div>

      {/* Admin Card */}
      <div className="mx-4 mb-4 p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
            A
          </div>
          <div className="overflow-hidden">
            <p className="text-white font-semibold text-sm truncate">Super Admin</p>
            <p className="text-rose-300 text-xs truncate">admin@onroad.com</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 pb-4 space-y-1 overflow-y-auto">
        <p className="text-xs text-rose-400/70 uppercase tracking-widest font-semibold px-3 mb-3">Management</p>
        {navItems.map(({ path: p, label, icon: Icon }) => {
          const isActive = location.pathname === p || location.pathname.startsWith(`${p}/`);
          return (
            <NavLink
              key={p}
              to={p}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between px-3 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-white/20 text-white shadow-inner'
                  : 'text-rose-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="font-medium text-sm">{label}</span>
              </div>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleSignOut}
          className="flex items-center space-x-3 px-3 py-3 w-full text-red-300 hover:bg-red-500/20 hover:text-red-200 rounded-xl transition-all font-medium text-sm"
        >
          <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
            <LogOut className="w-4 h-4" />
          </div>
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-gray-900 via-rose-950 to-gray-900 flex-col hidden md:flex shrink-0 border-r border-white/5 shadow-2xl">
        <SidebarContent />
      </aside>

      {/* Mobile Overlay Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 bg-gradient-to-b from-gray-900 via-rose-950 to-gray-900 flex flex-col h-full shadow-2xl">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 text-white/60 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-100 px-4 md:px-8 py-4 flex items-center justify-between shadow-sm z-10 shrink-0">
          <div className="flex items-center space-x-4">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{title}</h2>
              {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full" />
            </button>
            <div className="w-9 h-9 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
              A
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-[1400px] mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
