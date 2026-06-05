import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, History, IndianRupee, Settings, LogOut, Wrench, Menu, X, ChevronRight, Bell } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

export default function WorkshopLayout({ children, title, subtitle }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/workshop/dashboard', color: 'blue' },
    { name: 'Active Job', icon: CheckSquare, path: '/workshop/active-job', color: 'indigo' },
    { name: 'Job History', icon: History, path: '/workshop/history', color: 'purple' },
    { name: 'Earnings', icon: IndianRupee, path: '/workshop/earnings', color: 'emerald' },
    { name: 'Profile', icon: Settings, path: '/workshop/profile', color: 'slate' },
  ];

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="p-6 flex items-center space-x-3">
        <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
          <Wrench className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white leading-tight">OnRoad</h1>
          <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">Partner Portal</p>
        </div>
      </div>

      {/* User Card */}
      <div className="mx-4 mb-4 p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
            {user?.shopName?.charAt(0)?.toUpperCase() || user?.name?.charAt(0)?.toUpperCase() || 'W'}
          </div>
          <div className="overflow-hidden">
            <p className="text-white font-semibold text-sm truncate">{user?.shopName || user?.name || 'Workshop'}</p>
            <p className="text-amber-300 text-xs truncate">{user?.email || ''}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 pb-4 space-y-1 overflow-y-auto">
        <p className="text-xs text-amber-400/70 uppercase tracking-widest font-semibold px-3 mb-3">Menu</p>
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between px-3 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-white/20 text-white shadow-inner'
                  : 'text-amber-200 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'}`}>
                    <item.icon className="w-4 h-4" />
                  </div>
                  <span className="font-medium text-sm">{item.name}</span>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 opacity-60" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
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
      <aside className="w-64 bg-gradient-to-b from-slate-900 via-gray-900 to-black flex-col hidden md:flex shrink-0 border-r border-white/5 shadow-2xl">
        <SidebarContent />
      </aside>

      {/* Mobile Overlay Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 bg-gradient-to-b from-slate-900 via-gray-900 to-black flex flex-col h-full shadow-2xl">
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
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full" />
            </button>
            <div className="w-9 h-9 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
              {user?.shopName?.charAt(0)?.toUpperCase() || user?.name?.charAt(0)?.toUpperCase() || 'W'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
