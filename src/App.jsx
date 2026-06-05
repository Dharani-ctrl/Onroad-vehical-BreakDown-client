import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UsersList from './pages/admin/UsersList';
import WorkshopsList from './pages/admin/WorkshopsList';
import RequestsList from './pages/admin/RequestsList';
import CategoriesPage from './pages/admin/CategoriesPage';
import ReportsPage from './pages/admin/ReportsPage';
import AdminProfile from './pages/admin/AdminProfile';
import RegisterUser from './pages/RegisterUser';
import RegisterWorkshop from './pages/RegisterWorkshop';

// User Pages
import UserDashboard from './pages/user/UserDashboard';
import UserVehicles from './pages/user/UserVehicles';
import UserHistory from './pages/user/UserHistory';
import UserProfile from './pages/user/UserProfile';
import ActiveRequest from './pages/user/ActiveRequest';
import TrackRequest from './pages/user/TrackRequest';

// Workshop Pages
import WorkshopDashboard from './pages/workshop/WorkshopDashboard';
import ActiveJob from './pages/workshop/ActiveJob';
import WorkshopHistory from './pages/workshop/WorkshopHistory';
import WorkshopEarnings from './pages/workshop/WorkshopEarnings';
import WorkshopProfile from './pages/workshop/WorkshopProfile';

const ProtectedRoute = ({ children, allowedRole }) => {
  const token = sessionStorage.getItem('token');
  const userRole = sessionStorage.getItem('role');

  if (!token) return <Navigate to="/login" replace />;
  if (allowedRole && userRole !== allowedRole) {
    if (userRole === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (userRole === 'workshop') return <Navigate to="/workshop/dashboard" replace />;
    return <Navigate to="/user/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRole="admin"><UsersList /></ProtectedRoute>} />
        <Route path="/admin/users/add" element={<ProtectedRoute allowedRole="admin"><RegisterUser /></ProtectedRoute>} />
        <Route path="/admin/workshops" element={<ProtectedRoute allowedRole="admin"><WorkshopsList /></ProtectedRoute>} />
        <Route path="/admin/workshops/add" element={<ProtectedRoute allowedRole="admin"><RegisterWorkshop /></ProtectedRoute>} />
        <Route path="/admin/requests" element={<ProtectedRoute allowedRole="admin"><RequestsList /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute allowedRole="admin"><CategoriesPage /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRole="admin"><ReportsPage /></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute allowedRole="admin"><AdminProfile /></ProtectedRoute>} />

        {/* User */}
        <Route path="/user/dashboard" element={<ProtectedRoute allowedRole="user"><UserDashboard /></ProtectedRoute>} />
        <Route path="/user/vehicles" element={<ProtectedRoute allowedRole="user"><UserVehicles /></ProtectedRoute>} />
        <Route path="/user/history" element={<ProtectedRoute allowedRole="user"><UserHistory /></ProtectedRoute>} />
        <Route path="/user/profile" element={<ProtectedRoute allowedRole="user"><UserProfile /></ProtectedRoute>} />
        <Route path="/user/active-request" element={<ProtectedRoute allowedRole="user"><ActiveRequest /></ProtectedRoute>} />
        <Route path="/user/track/:id" element={<ProtectedRoute allowedRole="user"><TrackRequest /></ProtectedRoute>} />

        {/* Workshop */}
        <Route path="/workshop/dashboard" element={<ProtectedRoute allowedRole="workshop"><WorkshopDashboard /></ProtectedRoute>} />
        <Route path="/workshop/active-job" element={<ProtectedRoute allowedRole="workshop"><ActiveJob /></ProtectedRoute>} />
        <Route path="/workshop/history" element={<ProtectedRoute allowedRole="workshop"><WorkshopHistory /></ProtectedRoute>} />
        <Route path="/workshop/earnings" element={<ProtectedRoute allowedRole="workshop"><WorkshopEarnings /></ProtectedRoute>} />
        <Route path="/workshop/profile" element={<ProtectedRoute allowedRole="workshop"><WorkshopProfile /></ProtectedRoute>} />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
