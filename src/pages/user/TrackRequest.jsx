import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Navigation, CheckCircle, Clock } from 'lucide-react';
import UserLayout from './UserLayout';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';

export default function TrackRequest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRequest = async () => {
    try {
      const res = await axiosInstance.get(`/user/requests/${id}`);
      setRequest(res.data);
    } catch {
      toast.error('Failed to load request');
      navigate('/user/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequest();
    const interval = setInterval(fetchRequest, 5000);
    return () => clearInterval(interval);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return (
    <UserLayout title="Track Request" subtitle="Live tracking">
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    </UserLayout>
  );

  if (!request) return (
    <UserLayout title="Track Request">
      <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100">
        <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Not Found</h2>
        <button onClick={() => navigate('/user/dashboard')} className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold">
          Back to Dashboard
        </button>
      </div>
    </UserLayout>
  );

  const steps = ['pending', 'accepted', 'enroute', 'arrived', 'inprogress', 'completed'];
  const currentStepIdx = Math.max(steps.indexOf(request.status), 0);

  return (
    <UserLayout title="Track Request" subtitle="Live tracking">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Status Card */}
        <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-8 text-white shadow-2xl">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center">
              <Navigation className="w-7 h-7 text-blue-400" />
            </div>
            <div>
              <p className="text-blue-300 text-sm font-semibold uppercase tracking-wider">Status</p>
              <p className="text-2xl font-extrabold capitalize">{request.status}</p>
            </div>
          </div>
          {request.workshopId && (
            <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
              <p className="text-blue-300 text-xs font-bold uppercase tracking-wider mb-1">Assigned Workshop</p>
              <p className="text-white font-bold text-lg">{request.workshopId.shopName}</p>
            </div>
          )}
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Service Progress</h3>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-1 bg-gray-100 rounded-full" />
            <div className="space-y-6 relative">
              {[
                { key: 'pending', label: 'Finding Mechanic', desc: 'Alerting nearby workshops' },
                { key: 'accepted', label: 'Mechanic Assigned', desc: 'Workshop has accepted your request' },
                { key: 'enroute', label: 'En Route', desc: 'Mechanic is on the way' },
                { key: 'arrived', label: 'Arrived', desc: 'Mechanic has reached your vehicle' },
                { key: 'inprogress', label: 'Fixing Issue', desc: 'Service is in progress' },
                { key: 'completed', label: 'Completed', desc: 'Service successfully completed' },
              ].map((step, idx) => {
                const isCompleted = currentStepIdx >= idx;
                return (
                  <div key={step.key} className="flex items-start">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-sm z-10 transition-colors ${isCompleted ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                      {isCompleted ? <CheckCircle className="w-5 h-5" /> : <Clock className="w-4 h-4" />}
                    </div>
                    <div className="ml-4 pt-2">
                      <h4 className={`font-bold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</h4>
                      <p className={`text-sm ${isCompleted ? 'text-gray-600' : 'text-gray-400'}`}>{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Location */}
        {request.breakdownLocation?.address && (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Breakdown Location</p>
                <p className="text-gray-900 font-medium">{request.breakdownLocation.address}</p>
              </div>
            </div>
          </div>
        )}

        <button onClick={() => navigate('/user/dashboard')} className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-2xl transition-colors">
          ← Back to Dashboard
        </button>
      </div>
    </UserLayout>
  );
}
