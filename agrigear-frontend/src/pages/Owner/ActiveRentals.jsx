import React, { useState, useEffect } from 'react';
import { Calendar, Phone, MapPin, CheckCircle, PackageCheck, Clock, XCircle } from 'lucide-react';
import axios from 'axios';

const ActiveRentals = () => {
    const [rentals, setRentals] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchActiveRentals();
    }, []);

    const fetchActiveRentals = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/booking/owner-bookings');
            const activeBookings = res.data
                .filter(b => b.status === 'active' || b.status === 'approved')
                .map(b => ({
                    id: `RNT-${b.booking_id}`,
                    bookingId: b.booking_id,
                    equipmentName: b.equipment_name,
                    category: b.equipment_category || 'Equipment',
                    farmerDetails: {
                        name: b.farmer_name,
                        phone: b.farmer_phone,
                        location: b.farmer_location || b.location || 'N/A'
                    },
                    duration: `${new Date(b.start_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} - ${new Date(b.end_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
                    deadline: new Date(b.end_time).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                    status: b.status,
                    paymentStatus: b.status === 'active' ? 'Paid' : 'Pending',
                    totalAmount: b.total_price,
                    includeOperator: b.include_operator,
                    operatorCost: b.operator_cost
                }));
            setRentals(activeBookings);
        } catch (err) {
            console.error("Failed to fetch active rentals", err);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkReturned = async (bookingId) => {
        try {
            await axios.post(`/api/booking/complete/${bookingId}`);
            alert('Equipment marked as returned!');
            fetchActiveRentals();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to mark as returned.');
        }
    };

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this booking? The farmer will be notified.")) return;
        try {
            await axios.post(`/api/booking/owner-cancel/${bookingId}`);
            alert('Booking cancelled successfully.');
            fetchActiveRentals();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to cancel booking.');
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Active Rentals</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Monitor ongoing leases and collect completed equipment.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {loading ? (
                    <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div></div>
                ) : (
                    rentals.map(rental => (
                        <div key={rental.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-6 sm:p-8 flex flex-col md:flex-row justify-between gap-6 relative">

                            <div className="flex-1">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-5 gap-3">
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <h3 className="text-xl font-black text-gray-900">{rental.equipmentName}</h3>
                                            <span className="text-xs text-gray-400 font-bold tracking-wide">#{rental.id}</span>
                                        </div>

                                        <div className="flex items-center gap-2 mt-2">
                                            {rental.status === 'active' ? (
                                                <span className="bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest shadow-sm flex items-center gap-1.5"><PackageCheck size={12} /> Currently In Use</span>
                                            ) : (
                                                <span className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest shadow-sm flex items-center gap-1.5"><Clock size={12} /> Approved (Awaiting Payment)</span>
                                            )}
                                            <span className={`px-2 py-1 rounded-md text-[10px] uppercase font-black border ${rental.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                                                Payment: {rental.paymentStatus}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-left sm:text-right">
                                        <p className="text-[11px] font-extrabold text-gray-500 uppercase tracking-widest mb-0.5">Total Revenue</p>
                                        <p className="text-2xl font-black text-nature-700">₹{rental.totalAmount.toLocaleString()}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-gray-100">
                                    <div>
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3 text-sm">
                                                <div className="bg-gray-50 p-1.5 rounded-lg text-gray-400 border border-gray-100"><Phone size={16} /></div>
                                                <div>
                                                    <p className="font-bold text-gray-900">{rental.farmerDetails.name}</p>
                                                    <p className="text-nature-600 font-semibold">{rental.farmerDetails.phone}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 text-sm">
                                                <div className="bg-gray-50 p-1.5 rounded-lg text-gray-400 border border-gray-100"><MapPin size={16} /></div>
                                                <span className="font-medium text-gray-600">{rental.farmerDetails.location}</span>
                                            </div>
                                            {rental.includeOperator && (
                                                <div className="bg-nature-50 border border-nature-100 rounded-xl px-3.5 py-1.5 mt-2 flex flex-col max-w-[240px]">
                                                    <span className="text-xs font-bold text-nature-800">🚜 Operator Provided</span>
                                                    <span className="text-[10px] text-gray-500 font-bold mt-0.5">Includes ₹{rental.operatorCost.toLocaleString()} operator fee</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="space-y-3">
                                            <div className="flex items-start gap-3 text-sm">
                                                <div className="bg-gray-50 p-1.5 rounded-lg text-gray-400 border border-gray-100"><Calendar size={16} /></div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-xs uppercase tracking-wide mb-1">Duration</p>
                                                    <span className="font-bold text-gray-800 block mb-2">{rental.duration}</span>
                                                    <div className="bg-red-50 text-red-700 border border-red-100 px-3 py-1.5 rounded-lg inline-block mt-1">
                                                        <p className="text-[10px] font-extrabold uppercase tracking-widest leading-none mb-0.5">Return Deadline</p>
                                                        <p className="text-sm font-bold">{rental.deadline}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 justify-center min-w-[200px] border-t md:border-t-0 md:border-l border-gray-100 pt-5 md:pt-0 md:pl-6">
                                {rental.status === 'active' && (
                                    <button
                                        onClick={() => handleMarkReturned(rental.bookingId)}
                                        className="flex items-center justify-center gap-2 px-6 py-4 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all text-sm group"
                                    >
                                        <CheckCircle size={18} className="text-nature-400 group-hover:scale-110 transition-transform" /> Mark as Completed
                                    </button>
                                )}
                                <button
                                    onClick={() => handleCancelBooking(rental.bookingId)}
                                    className="flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-red-50 text-red-600 border-2 border-red-100 hover:border-red-200 rounded-xl font-bold transition-all text-sm group"
                                >
                                    <XCircle size={18} className="group-hover:scale-110 transition-transform" /> Cancel Booking
                                </button>
                            </div>
                        </div>
                    )))
                }

                {!loading && rentals.length === 0 && (
                    <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm mt-4">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                            <PackageCheck size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-extrabold text-gray-900 mb-1">No active rentals</h3>
                        <p className="text-gray-500 font-medium text-sm">Once you approve a request, it will appear here as an active rental.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActiveRentals;
