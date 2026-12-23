import React, { useState, useEffect } from 'react';
import { Star, Calendar } from 'lucide-react';
import axios from 'axios';

const RentalHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [ratingMode, setRatingMode] = useState(null);
    const [hoverRating, setHoverRating] = useState(0);

    useEffect(() => {
        fetchHistory();
    }, []);

    const submitRating = async (bookingId, ratingValue) => {
        try {
            await axios.post(`/api/booking/rate/${bookingId}`, { rating: ratingValue });
            setHistory(history.map(b => b.bookingId === bookingId ? { ...b, rated: true, rating: ratingValue } : b));
            setRatingMode(null);
        } catch (err) {
            console.error("Failed to submit rating", err);
            alert("Failed to submit rating");
        }
    };

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/booking/farmer-bookings');
            const data = res.data
                .filter(b => ['completed', 'cancelled_by_owner', 'cancelled_by_farmer', 'rejected', 'pending'].includes(b.status))
                .map(b => ({
                    id: `RNT-${b.booking_id}`,
                    bookingId: b.booking_id,
                    equipmentName: b.equipment_name,
                    ownerName: b.owner_name,
                    dates: `${new Date(b.start_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} - ${new Date(b.end_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
                    amount: b.total_price,
                    pricePerHour: b.price_per_hour,
                    pricePerDay: b.price_per_day,
                    durationDays: b.duration_days,
                    durationHours: b.duration_hours,
                    rentalType: b.rental_type || 'day',
                    status: b.status === 'completed' ? 'Completed' :
                        b.status === 'pending' ? 'Pending' :
                            b.status === 'rejected' ? 'Rejected' :
                                b.status === 'cancelled_by_owner' ? 'Cancelled by Owner' :
                                    b.status === 'cancelled_by_farmer' ? 'Cancelled by You' : 'Cancelled',
                    rawStatus: b.status,
                    rated: b.rated || false,
                    rating: b.rating || 0,
                }));
            setHistory(data);
        } catch (err) {
            console.error("Failed to fetch rental history", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6 lg:px-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Rental History</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">View your past equipment rentals and rate it.</p>
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden text-sm relative">
                {loading ? (
                    <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div></div>
                ) : history.length > 0 ? (
                    <div className="overflow-x-auto w-full">
                        <table className="w-full text-left border-collapse min-w-[800px]">
                            <thead>
                                <tr className="bg-gray-50/80 border-b border-gray-200/80 text-gray-500 font-extrabold uppercase tracking-wide text-[11px]">
                                    <th className="py-5 px-6 whitespace-nowrap w-1/3">ID / Equipment</th>
                                    <th className="py-5 px-6 whitespace-nowrap">Rental Dates</th>
                                    <th className="py-5 px-6 whitespace-nowrap">Paid Amount</th>
                                    <th className="py-5 px-6 whitespace-nowrap">Status</th>
                                    <th className="py-5 px-6 text-right whitespace-nowrap">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 font-medium text-gray-600">
                                {history.map((item) => (
                                    <tr key={item.id} className="hover:bg-nature-50/30 transition-colors group">
                                        <td className="py-5 px-6">
                                            <div className="font-extrabold text-gray-900 text-[15px]">{item.equipmentName}</div>
                                            <div className="text-gray-500 text-[12px] font-semibold mt-0.5">Owner: {item.ownerName || 'N/A'}</div>
                                            <div className="text-gray-400 text-[10px] mt-1 font-bold uppercase tracking-wider">{item.id}</div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-2 bg-gray-50 inline-flex px-3 py-1.5 rounded-lg border border-gray-100/60">
                                                <Calendar size={14} className="text-gray-400" />
                                                <span>{item.dates}</span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="font-extrabold text-nature-700 text-[15px]">
                                                ₹{item.amount.toLocaleString()}
                                            </div>
                                            <div className="mt-1">
                                                {item.rentalType === 'day' ? (
                                                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">
                                                        {item.durationDays} day{item.durationDays !== 1 ? 's' : ''} × ₹{item.pricePerDay?.toLocaleString()}/day
                                                    </div>
                                                ) : (
                                                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">
                                                        {item.durationHours} hr{item.durationHours !== 1 ? 's' : ''} × ₹{item.pricePerHour?.toLocaleString()}/hr
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex flex-col items-start gap-1">
                                                <span className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider inline-block shadow-sm ${item.status === 'Completed' ? 'bg-green-50 text-green-700 border border-green-200' :
                                                    item.status === 'Pending' ? 'bg-yellow-50 text-yellow-700 border border-yellow-200' :
                                                        (item.status.includes('Cancelled') || item.status === 'Rejected') ? 'bg-red-50 text-red-700 border border-red-200' :
                                                            'bg-gray-100 text-gray-700 bg-opacity-70 border border-gray-200'
                                                    }`}>
                                                    {item.status}
                                                </span>
                                                {item.status === 'Cancelled by Owner' && (
                                                    <span className="text-[10px] text-gray-500 font-bold ml-1">Reason: Owner unavailable</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-right space-x-3 whitespace-nowrap">
                                            {item.status === 'Completed' && (
                                                <>
                                                    {!item.rated ? (
                                                        ratingMode === item.bookingId ? (
                                                            <div className="inline-flex items-center gap-1 bg-nature-50 px-2 py-1.5 rounded-xl border-2 border-nature-100">
                                                                {[1, 2, 3, 4, 5].map(star => (
                                                                    <button
                                                                        key={star}
                                                                        onMouseEnter={() => setHoverRating(star)}
                                                                        onMouseLeave={() => setHoverRating(0)}
                                                                        onClick={() => submitRating(item.bookingId, star)}
                                                                        className="p-1 hover:scale-110 transition-transform focus:outline-none"
                                                                    >
                                                                        <Star size={16} className={`${(hoverRating || item.rating) >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                                                                    </button>
                                                                ))}
                                                                <button onClick={() => setRatingMode(null)} className="ml-2 text-[10px] text-gray-500 hover:text-gray-700 font-extrabold uppercase px-1">Cancel</button>
                                                            </div>
                                                        ) : (
                                                            <button onClick={() => setRatingMode(item.bookingId)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-nature-50 border-2 border-nature-100 text-nature-700 rounded-xl hover:bg-nature-100 transition-all font-bold shadow-sm text-xs">
                                                                <Star size={14} /> <span className="hidden sm:inline">Rate Experience</span>
                                                            </button>
                                                        )
                                                    ) : (
                                                        <div className="inline-flex items-center gap-1.5 px-4 py-2 text-yellow-600 bg-yellow-50 rounded-xl border-2 border-yellow-100 font-extrabold text-xs shadow-sm">
                                                            <Star size={14} className="fill-current" /> {item.rating}.0
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                            {item.status === 'Pending' && (
                                                <button
                                                    onClick={async () => {
                                                        if (window.confirm("Cancel this pending request?")) {
                                                            try {
                                                                await axios.post(`/api/booking/cancel/${item.bookingId}`);
                                                                fetchHistory();
                                                            } catch (err) { alert("Failed to cancel"); }
                                                        }
                                                    }}
                                                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border-2 border-gray-100 text-gray-700 rounded-xl hover:border-gray-200 hover:bg-gray-50 hover:text-gray-900 transition-all font-bold shadow-sm text-xs"
                                                >
                                                    Cancel Request
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-16 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Calendar size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-extrabold text-gray-900 mb-1">No past rentals found</h3>
                        <p className="text-gray-500 font-medium text-sm">Your rental history will appear here once you complete a booking.</p>
                    </div>
                )}
            </div>

            {!loading && history.length > 0 && (
                <div className="flex flex-col sm:flex-row justify-between items-center text-sm text-gray-600 font-bold px-4 gap-4 mt-8">
                    <span>Showing 1 to {history.length} of {history.length} entries</span>
                    <div className="flex gap-2">
                        <button className="px-4 py-2 rounded-xl border-2 border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed font-bold">Previous</button>
                        <button className="px-4 py-2 rounded-xl border-2 border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed font-bold">Next</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RentalHistory;
