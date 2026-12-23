import React, { useState, useEffect } from 'react';
import { Calendar, Phone, MapPin, IndianRupee, Check, X, Clock, AlertCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import axios from 'axios';

const RentalRequests = () => {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/booking/owner-bookings');
            const pendingRequests = res.data.filter(b => b.status === 'pending').map(b => ({
                id: b.booking_id,
                equipmentName: b.equipment_name,
                farmerDetails: {
                    name: b.farmer_name,
                    phone: b.farmer_phone,
                    location: b.farmer_location || 'See Details'
                },
                dates: `${new Date(b.start_time).toLocaleDateString()} - ${new Date(b.end_time).toLocaleDateString()}`,
                totalPrice: b.total_price,
                status: b.status,
                requestedOn: 'Recently',
                includeOperator: b.include_operator,
                operatorCost: b.operator_cost
            }));
            setRequests(pendingRequests);
        } catch (err) {
            console.error("Failed to fetch requests", err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (bookingId) => {
        try {
            await axios.post(`/api/booking/approve/${bookingId}`);
            alert('Booking approved successfully!');
            fetchRequests(); 
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to approve booking');
        }
    };

    const handleReject = async (bookingId) => {
        try {
            await axios.post(`/api/booking/reject/${bookingId}`);
            alert('Booking rejected.');
            fetchRequests(); 
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to reject booking');
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Rental Requests</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Review and manage incoming booking requests from verified farmers.</p>
                </div>
            </div>

            {user?.verification_status !== 'approved' && (
                <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 mb-8 flex items-start gap-4">
                    <div className="bg-white text-orange-500 p-2.5 rounded-xl shadow-sm mt-0.5">
                        <AlertCircle size={20} />
                    </div>
                    <div>
                        <h3 className="text-sm font-extrabold text-orange-900">Account Pending Admin Approval</h3>
                        <p className="text-sm font-medium text-orange-800 mt-1 leading-relaxed max-w-4xl">
                            You cannot receive new rental requests because your equipment listings are currently hidden.
                            Once an admin verifies your identity documents, your listings will go live.
                        </p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6">
                {loading ? (
                    <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div></div>
                ) : (
                    requests.map(request => (
                        <div key={request.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 sm:p-8 flex flex-col md:flex-row justify-between gap-8 relative hover:shadow-md transition-shadow">

                            <div className="absolute top-0 left-0 w-1.5 h-full bg-yellow-400"></div>

                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="bg-yellow-50 text-yellow-700 border border-yellow-200 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest shadow-sm flex items-center gap-1.5">
                                        <Clock size={12} /> Pending
                                    </span>
                                    <span className="text-xs text-gray-400 font-bold tracking-wide">REQUEST: {request.id}</span>
                                    <span className="text-xs text-gray-400 font-semibold">• {request.requestedOn}</span>
                                </div>

                                <h3 className="text-xl font-black text-gray-900 mb-6">{request.equipmentName}</h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-12">
                                    <div>
                                        <p className="text-[11px] font-extrabold text-gray-500 uppercase tracking-widest mb-3 border-b border-gray-100 pb-2">Farmer Details</p>
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3 text-sm">
                                                <div className="bg-gray-50 p-1.5 rounded-lg text-gray-400 border border-gray-100"><Phone size={16} /></div>
                                                <div>
                                                    <p className="font-bold text-gray-900">{request.farmerDetails.name}</p>
                                                    <p className="text-nature-600 font-semibold">{request.farmerDetails.phone}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 text-sm">
                                                <div className="bg-gray-50 p-1.5 rounded-lg text-gray-400 border border-gray-100"><MapPin size={16} /></div>
                                                <span className="font-medium text-gray-600">{request.farmerDetails.location}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-[11px] font-extrabold text-gray-500 uppercase tracking-widest mb-3 border-b border-gray-100 pb-2">Booking Details</p>
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3 text-sm">
                                                <div className="bg-gray-50 p-1.5 rounded-lg text-gray-400 border border-gray-100"><Calendar size={16} /></div>
                                                <span className="font-bold text-gray-800">{request.dates}</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-sm">
                                                <div className="bg-green-50 p-1.5 rounded-lg text-green-600 border border-green-100"><IndianRupee size={16} /></div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-gray-500 font-semibold">Total Revenue Potential</span>
                                                    <span className="font-black text-nature-700 text-lg">₹{request.totalPrice.toLocaleString()}</span>
                                                </div>
                                            </div>
                                            {request.includeOperator && (
                                                <div className="bg-nature-50 border border-nature-100 rounded-xl px-3 py-1.5 mt-2 max-w-[240px]">
                                                    <p className="text-xs font-bold text-nature-800 flex items-center gap-1">
                                                        🚜 Operator Requested
                                                    </p>
                                                    <p className="text-[10px] text-gray-500 font-bold mt-0.5">
                                                        Includes ₹{request.operatorCost.toLocaleString()} operator fee
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-row md:flex-col gap-3 pt-6 md:pt-0 border-t md:border-t-0 md:border-l border-gray-100 md:pl-8 justify-center min-w-[200px]">
                                <button
                                    onClick={() => handleApprove(request.id)}
                                    disabled={user?.verification_status !== 'approved'}
                                    className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold shadow-sm transition-all text-sm ${user?.verification_status === 'approved'
                                        ? 'bg-nature-600 hover:bg-nature-500 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'
                                        : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                        }`}
                                >
                                    <Check size={18} /> Approve Booking
                                </button>
                                <button
                                    onClick={() => handleReject(request.id)}
                                    disabled={user?.verification_status !== 'approved'}
                                    className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold bg-white border-2 text-sm transition-colors ${user?.verification_status === 'approved'
                                        ? 'border-gray-200 text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                                        : 'border-gray-100 text-gray-400 cursor-not-allowed'
                                        }`}
                                >
                                    <X size={18} /> Decline
                                </button>
                            </div>
                        </div>
                    )))}

                {!loading && requests.length === 0 && (
                    <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm mt-4">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                            <Clock size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-extrabold text-gray-900 mb-1">No pending requests</h3>
                        <p className="text-gray-500 font-medium text-sm">When farmers book your equipment, the requests will appear here for your approval.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RentalRequests;
