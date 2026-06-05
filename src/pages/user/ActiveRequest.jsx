import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Phone, MessageSquare, Clock, CheckCircle, Car } from 'lucide-react';
import UserLayout from './UserLayout';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function ActiveRequest() {
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const navigate = useNavigate();

  const fetchActiveRequest = async () => {
    try {
      const res = await axiosInstance.get('/user/requests/active');
      setRequest(res.data);
    } catch { toast.error('Failed to fetch request status'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchActiveRequest();
    const interval = setInterval(fetchActiveRequest, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  const handleCancel = async () => {
    if (!cancelReason) return toast.error('Please provide a reason');
    try {
      await axiosInstance.put(`/request/${request._id}/cancel`, { reason: cancelReason });
      toast.success('Request cancelled successfully');
      navigate('/user/dashboard');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to cancel'); }
  };

  if (loading) return <UserLayout title="Active Request" subtitle="Track your mechanic in real-time"><div className="flex items-center justify-center min-h-[60vh]"><div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div></UserLayout>;

  if (!request) {
    return (
      <UserLayout title="Active Request">
        <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100 flex flex-col items-center">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Active Request</h2>
          <p className="text-gray-500 max-w-sm mb-8 text-lg">You don't have any ongoing breakdown requests right now.</p>
          <button onClick={() => navigate('/user/dashboard')} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 transition-all">
            Go to Dashboard
          </button>
        </div>
      </UserLayout>
    );
  }

  const isPending = request.status === 'pending';
  const steps = ['pending', 'accepted', 'enroute', 'arrived', 'inprogress'];
  let currentStepIdx = steps.indexOf(request.status);
  if (currentStepIdx === -1) currentStepIdx = 0; // fallback

  return (
    <UserLayout title="Live Tracking" subtitle="Track your mechanic in real-time">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col - Live Map & Status */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 h-[400px] flex items-center justify-center relative overflow-hidden">
            {isPending ? (
              <div className="text-center">
                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 relative">
                  <div className="absolute inset-0 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"></div>
                  <Navigation className="w-10 h-10 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Finding a Mechanic...</h2>
                <p className="text-gray-500">Please wait while we assign the nearest workshop.</p>
              </div>
            ) : (
              <div className="w-full h-full bg-blue-50 rounded-2xl relative flex items-center justify-center border border-blue-100">
                <MapPin className="w-12 h-12 text-red-600 drop-shadow-lg absolute z-10" />
                <p className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm p-4 rounded-xl border border-white shadow-sm text-center font-bold text-gray-900">
                  Mechanic is {request.status}
                </p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
             <h3 className="text-xl font-bold text-gray-900 mb-6">Service Progress</h3>
              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-1 bg-gray-100 rounded-full"></div>
                <div className="space-y-6 relative">
                  {[
                    { key: 'pending', label: 'Finding Mechanic', desc: 'Alerting nearby workshops' },
                    { key: 'accepted', label: 'Mechanic Assigned', desc: 'Workshop has accepted your request' },
                    { key: 'enroute', label: 'En Route', desc: 'Mechanic is on the way to your location' },
                    { key: 'arrived', label: 'Arrived', desc: 'Mechanic has reached your vehicle' },
                    { key: 'inprogress', label: 'Fixing Issue', desc: 'Service is currently in progress' }
                  ].map((step, idx) => {
                    const isCompleted = currentStepIdx >= idx;
                    return (
                      <div key={step.key} className="flex items-start">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-sm z-10 transition-colors duration-300 ${isCompleted ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                          {isCompleted ? <CheckCircle className="w-6 h-6" /> : <div className="w-3 h-3 bg-white rounded-full"></div>}
                        </div>
                        <div className="ml-4 pt-2">
                          <h4 className={`text-lg font-bold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</h4>
                          <p className={`text-sm ${isCompleted ? 'text-gray-600' : 'text-gray-400'}`}>{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
          </div>
        </div>

        {/* Right Col - Workshop Info & Actions */}
        <div className="space-y-6">
          {!isPending && request.workshopId && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Assigned Workshop</h3>
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl font-bold text-blue-600">
                  {request.workshopId.shopName.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-lg">{request.workshopId.shopName}</h4>
                  <p className="text-gray-500 text-sm">Rating: {request.workshopId.rating || '4.8'} ★</p>
                </div>
              </div>
              
              <div className="flex space-x-3 mb-6">
                <a href={`tel:${request.workshopId.phone}`} className="flex-1 bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 py-3 rounded-xl flex justify-center items-center font-bold transition-colors">
                  <Phone className="w-5 h-5 mr-2" /> Call
                </a>
                <button className="flex-1 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 py-3 rounded-xl flex justify-center items-center font-bold transition-colors">
                  <MessageSquare className="w-5 h-5 mr-2" /> Chat
                </button>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-xl flex items-center justify-center space-x-2 text-blue-800 font-bold">
                <Clock className="w-5 h-5" />
                <span>ETA: 15 mins</span>
              </div>
            </div>
          )}

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Request Details</h3>
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Vehicle</p>
                <p className="font-bold text-gray-900">{request.vehicleId?.brand} {request.vehicleId?.model}</p>
                <p className="text-sm font-medium text-gray-600">{request.vehicleId?.plate}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Issue</p>
                <p className="font-bold text-gray-900">{request.problemType?.name}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Location</p>
                <p className="text-sm font-medium text-gray-900 line-clamp-2">{request.breakdownLocation?.address}</p>
              </div>
            </div>
            
            {['pending', 'accepted'].includes(request.status) && (
              <button onClick={() => setCancelModal(true)} className="w-full mt-6 py-3 text-red-600 font-bold hover:bg-red-50 rounded-xl transition-colors">
                Cancel Request
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {cancelModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Cancel Request?</h3>
            <p className="text-gray-500 mb-6">Please let us know why you are cancelling.</p>
            
            <textarea 
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              placeholder="e.g. Issue resolved myself"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 outline-none focus:ring-2 focus:ring-red-500 mb-6 resize-none h-32"
            />
            
            <div className="flex space-x-3">
              <button onClick={() => setCancelModal(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-bold">
                Go Back
              </button>
              <button onClick={handleCancel} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-red-600/30">
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
}
