import React, { useState, useEffect } from 'react';
import { MapPin, Navigation2, CheckCircle, Clock, Phone, MessageSquare, Camera, Check } from 'lucide-react';
import WorkshopLayout from './WorkshopLayout';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function ActiveJob() {
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchActiveJob = async () => {
    try {
      const res = await axiosInstance.get('/workshop/job/active');
      setJob(res.data);
    } catch { toast.error('Failed to load active job'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchActiveJob();
    const interval = setInterval(fetchActiveJob, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (status) => {
    try {
      await axiosInstance.put(`/workshop/request/${job._id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      fetchActiveJob();
    } catch (err) { toast.error('Failed to update status'); }
  };

  const completeJob = async () => {
    try {
      await axiosInstance.post(`/workshop/request/${job._id}/complete`, {
        serviceCharge: job.problemType?.basePrice || 500
      });
      toast.success('Job completed successfully!');
      navigate('/workshop/history');
    } catch { toast.error('Failed to complete job'); }
  };

  if (loading) return <WorkshopLayout><div className="p-8 text-center text-gray-500">Loading Active Job...</div></WorkshopLayout>;

  if (!job) {
    return (
      <WorkshopLayout title="Active Job" subtitle="Manage your currently accepted SOS request">
        <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100 flex flex-col items-center">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Active Job</h2>
          <p className="text-gray-500 max-w-sm mb-8 text-lg">You don't have any ongoing breakdown requests right now.</p>
          <button onClick={() => navigate('/workshop/dashboard')} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 transition-all">
            Go to Dashboard
          </button>
        </div>
      </WorkshopLayout>
    );
  }

  const steps = ['accepted', 'enroute', 'arrived', 'inprogress', 'completed'];
  const currentStepIdx = steps.indexOf(job.status);

  return (
    <WorkshopLayout title="Active Job" subtitle="Manage your currently accepted SOS request">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col - Job Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase tracking-wider mb-3 inline-block">Emergency</span>
                <h2 className="text-3xl font-bold text-gray-900">{job.problemType?.name || 'Breakdown'}</h2>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 font-medium">Estimated Pay</p>
                <p className="text-2xl font-bold text-green-600">₹{job.problemType?.basePrice || 500}</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 mb-8 space-y-4">
              <div className="flex items-start">
                <MapPin className="w-5 h-5 text-gray-400 mt-1 mr-3 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Breakdown Location</p>
                  <p className="text-gray-600">{job.breakdownLocation?.address}</p>
                  <a href={`https://maps.google.com/?q=${job.breakdownLocation?.lat},${job.breakdownLocation?.lng}`} target="_blank" rel="noreferrer" className="text-blue-600 text-sm font-medium hover:underline mt-1 inline-block">
                    Open in Google Maps
                  </a>
                </div>
              </div>
              <div className="flex items-start">
                <Clock className="w-5 h-5 text-gray-400 mt-1 mr-3 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Requested At</p>
                  <p className="text-gray-600">{new Date(job.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Status Progress */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-6">Job Status</h3>
              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-1 bg-gray-100 rounded-full"></div>
                <div className="space-y-6 relative">
                  {[
                    { key: 'accepted', label: 'Job Accepted', desc: 'You have accepted the request' },
                    { key: 'enroute', label: 'En Route', desc: 'Heading to the customer location' },
                    { key: 'arrived', label: 'Arrived', desc: 'Reached the breakdown spot' },
                    { key: 'inprogress', label: 'In Progress', desc: 'Working on the vehicle' },
                    { key: 'completed', label: 'Completed', desc: 'Service finished and payment collected' }
                  ].map((step, idx) => {
                    const isCompleted = currentStepIdx >= idx;
                    const isCurrent = currentStepIdx === idx;
                    const isNext = currentStepIdx === idx - 1;

                    return (
                      <div key={step.key} className="flex items-start">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-sm z-10 transition-colors duration-300 ${isCompleted ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                          {isCompleted ? <Check className="w-5 h-5" /> : <div className="w-3 h-3 bg-white rounded-full"></div>}
                        </div>
                        <div className="ml-4 pt-2">
                          <h4 className={`text-lg font-bold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</h4>
                          <p className={`text-sm ${isCompleted ? 'text-gray-600' : 'text-gray-400'}`}>{step.desc}</p>
                          
                          {isCurrent && step.key !== 'completed' && (
                            <button 
                              onClick={() => {
                                if (step.key === 'inprogress') completeJob();
                                else updateStatus(steps[idx + 1]);
                              }}
                              className="mt-3 px-6 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-sm font-semibold shadow-md transition-colors"
                            >
                              {step.key === 'inprogress' ? 'Mark Job as Completed' : `Mark as ${steps[idx + 1]}`}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col - Customer Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Customer Details</h3>
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-14 h-14 bg-gradient-to-tr from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-xl font-bold text-white shadow-inner">
                {job.userId?.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-lg">{job.userId?.name || 'Customer'}</h4>
                <p className="text-gray-500 text-sm">Rating: 4.9 ★</p>
              </div>
            </div>
            
            <div className="flex space-x-3 mb-6">
              <button className="flex-1 bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 py-3 rounded-xl flex justify-center items-center font-semibold transition-colors">
                <Phone className="w-5 h-5 mr-2" /> Call
              </button>
              <button className="flex-1 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 py-3 rounded-xl flex justify-center items-center font-semibold transition-colors">
                <MessageSquare className="w-5 h-5 mr-2" /> Chat
              </button>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">Vehicle Information</h3>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="font-bold text-gray-900 text-lg">{job.vehicleId?.brand} {job.vehicleId?.model}</p>
                <p className="text-gray-600 mt-1 font-medium">{job.vehicleId?.plate}</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </WorkshopLayout>
  );
}
