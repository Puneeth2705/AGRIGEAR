import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Phone, IndianRupee, Clock } from 'lucide-react';

const ActiveRentals = () => {
    const [rentals, setRentals] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchRentals();
    }, []);

    const fetchRentals = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/booking/farmer-bookings');
            const data = res.data
                .filter(b => b.status === 'approved' || b.status === 'active')
                .map(b => ({
                    id: b.booking_id,
                    equipmentName: b.equipment_name,
                    category: b.equipment_category || 'Equipment',
                    image: b.photos && b.photos.length > 0 ? `/api/admin/equipment_files/${b.photos[0].replace(/\\/g, '/').split('/').pop()}` : 'https://images.unsplash.com/photo-1592982537447-6f2ccaff9a7c?auto=format&fit=crop&q=80&w=400',
                    duration: `${new Date(b.start_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} - ${new Date(b.end_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
                    deadline: new Date(b.end_time).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                    ownerContact: { name: b.owner_name, phone: b.owner_phone },
                    paymentStatus: b.status === 'active' || b.status === 'completed' ? 'Paid' : 'Pending',
                    totalAmount: b.total_price,
                    pricePerHour: b.price_per_hour,
                    pricePerDay: b.price_per_day,
                    durationDays: b.duration_days,
                    durationHours: b.duration_hours,
                    rentalType: b.rental_type || 'day',
                    status: b.status,
                    includeOperator: b.include_operator,
                    operatorCost: b.operator_cost,
                }));
            setRentals(data);
        } catch (err) {
            console.error("Failed to fetch rentals", err);
        } finally {
            setLoading(false);
        }
    };

    const handlePayment = async (bookingId) => {
        try {
            await axios.post(`/api/booking/pay/${bookingId}`);
            alert("Payment successful! Rental is now active.");
            fetchRentals();
        } catch (err) {
            alert(err.response?.data?.error || 'Payment failed');
        }
    };

    const handleCancel = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this booking request?")) return;
        try {
            await axios.post(`/api/booking/cancel/${bookingId}`);
            alert("Booking request cancelled successfully.");
            fetchRentals();
        } catch (err) {
            alert(err.response?.data?.error || 'Cancellation failed');
        }
    };
    return (
        <div className="max-w-5xl mx-auto space-y-6 lg:px-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Active Rentals</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Manage your current and upcoming equipment bookings.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {loading ? (
                    <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div></div>
                ) : (
                    rentals.map(rental => (
                        <div key={rental.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col sm:flex-row hover:shadow-md transition-shadow">
                            <div className="sm:w-72 h-48 sm:h-auto bg-gray-100 relative flex-shrink-0">
                                <img src={rental.image} alt={rental.equipmentName} className="w-full h-full object-cover" />
                                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs font-extrabold text-gray-800 shadow-sm tracking-wide">
                                    {rental.id}
                                </div>
                            </div>

                            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                                <div>
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-3">
                                        <h3 className="text-xl font-extrabold text-gray-900 leading-tight">{rental.equipmentName}</h3>

                                        <div className="flex-shrink-0">
                                            {rental.status === 'approved' && <span className="bg-blue-50 text-blue-700 border border-blue-200 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shadow-sm inline-block">Approved (Needs Payment)</span>}
                                            {rental.status === 'active' && <span className="bg-green-50 text-green-700 border border-green-200 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shadow-sm inline-block">Active</span>}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                                        <div className="space-y-4">
                                            <div className="flex items-start gap-3 text-sm text-gray-600">
                                                <div className="bg-gray-50 p-2 rounded-lg">
                                                    <Calendar size={18} className="text-gray-500" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-[13px] uppercase tracking-wide">Duration</p>
                                                    <p className="text-gray-600 font-medium mt-1">{rental.duration}</p>
                                                    <div className="mt-2 bg-red-50 text-red-700 border border-red-100 px-3 py-1.5 rounded-lg inline-block">
                                                        <p className="text-[11px] font-extrabold uppercase tracking-widest leading-none mb-0.5">Return Deadline</p>
                                                        <p className="text-sm font-bold">{rental.deadline}</p>
                                                    </div>
                                                    {rental.status === 'active' && (
                                                        <p className="text-[10px] text-red-600 font-bold mt-1.5 flex items-center gap-1">
                                                            <Clock size={10} className="flex-shrink-0" /> Late returns are subject to penalties.
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 text-sm text-gray-600">
                                                <div className="p-2 rounded-lg bg-gray-50">
                                                    <IndianRupee size={18} className="text-gray-500" />
                                                </div>
                                                <div>
                                                    <>
                                                        <p className="font-bold text-gray-900 text-[13px] uppercase tracking-wide">Pricing Breakdown</p>
                                                        <div className="mt-1.5 space-y-1">
                                                            {rental.rentalType === 'day' ? (
                                                                <p className="text-xs text-gray-600 font-medium">
                                                                    {rental.durationDays} day{rental.durationDays !== 1 ? 's' : ''} × ₹{rental.pricePerDay?.toLocaleString()}/day = <span className="font-bold text-gray-800">₹{(rental.durationDays * rental.pricePerDay).toLocaleString()}</span>
                                                                </p>
                                                            ) : (
                                                                <p className="text-xs text-gray-600 font-medium">
                                                                    {rental.durationHours} hr{rental.durationHours !== 1 ? 's' : ''} × ₹{rental.pricePerHour?.toLocaleString()}/hr = <span className="font-bold text-gray-800">₹{(rental.durationHours * rental.pricePerHour).toLocaleString()}</span>
                                                                </p>
                                                            )}
                                                            {rental.includeOperator && (
                                                                <p className="text-xs text-nature-700 font-bold">
                                                                    Operator fee included = <span className="font-extrabold text-nature-800">₹{rental.operatorCost?.toLocaleString()}</span>
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-100">
                                                            <span className="font-extrabold text-nature-700 text-lg leading-none">₹{rental.totalAmount?.toLocaleString()}</span>
                                                            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded shadow-sm ${rental.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-600'}`}>
                                                                {rental.paymentStatus}
                                                            </span>
                                                        </div>
                                                    </>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4 md:border-l md:border-gray-100 md:pl-5">
                                            <div className="flex items-start gap-3 text-sm text-gray-600">
                                                <div className="bg-gray-50 p-2 rounded-lg">
                                                    <Phone size={18} className="text-gray-500" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-[13px] uppercase tracking-wide">Owner Contact</p>
                                                    <p className="text-gray-800 font-bold mt-1">{rental.ownerContact.name}</p>
                                                    <p className="font-semibold text-nature-600">{rental.ownerContact.phone}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 pt-5 border-t border-gray-100 flex flex-wrap gap-3">
                                    {rental.status === 'approved' && (
                                        <button
                                            onClick={() => handlePayment(rental.id)}
                                            className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white font-bold rounded-xl shadow-md hover:bg-gray-800 hover:-translate-y-0.5 transition-all"
                                        >
                                            <IndianRupee size={18} /> Proceed to Pay
                                        </button>
                                    )}
                                    
                                    {rental.status === 'approved' && (
                                        <button
                                            onClick={() => handleCancel(rental.id)}
                                            className="px-5 py-3 bg-white text-gray-600 font-bold border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-colors ml-auto sm:ml-0 focus:ring-4 focus:ring-gray-100"
                                        >
                                            Cancel Request
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )))}

                {!loading && rentals.length === 0 && (
                    <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm mt-6">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-5">
                            <Clock size={40} className="text-gray-400" />
                        </div>
                        <h3 className="text-xl font-extrabold text-gray-900 mb-2">No active rentals</h3>
                        <p className="text-gray-500 font-medium max-w-sm mx-auto">You don't have any upcoming or ongoing equipment rentals right now.</p>
                        <button onClick={() => navigate('/farmer/browse')} className="mt-8 px-8 py-3.5 bg-nature-600 text-white rounded-xl font-bold hover:bg-nature-700 transition-all shadow-md hover:shadow-lg">
                            Explore Equipment
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActiveRentals;
