import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, History } from 'lucide-react';

const OwnerRentalHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/booking/owner-bookings');
            const data = res.data
                .filter(b => ['completed', 'cancelled_by_owner', 'cancelled_by_farmer', 'rejected'].includes(b.status))
                .map(b => ({
                    id: `RNT-${b.booking_id}`,
                    bookingId: b.booking_id,
                    equipmentName: b.equipment_name,
                    farmerName: b.farmer_name,
                    dates: `${new Date(b.start_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} - ${new Date(b.end_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
                    amount: b.total_price,
                    status: b.status === 'completed' ? 'Completed' :
                        b.status === 'rejected' ? 'Rejected' :
                            b.status === 'cancelled_by_owner' ? 'Cancelled by You' :
                                b.status === 'cancelled_by_farmer' ? 'Cancelled by Farmer' : 'Cancelled',
                }));
            setHistory(data);
        } catch (err) {
            console.error("Failed to fetch history", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Rental History</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">View past bookings, completed leases, and cancellations.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search history..."
                            className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-white border-2 border-gray-100 rounded-xl text-sm font-medium text-gray-900 placeholder-gray-400 focus:outline-none focus:border-nature-500 focus:ring-4 focus:ring-nature-50 transition-all shadow-sm"
                        />
                        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                    {loading ? (
                        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div></div>
                    ) : history.length === 0 ? (
                        <div className="p-16 text-center">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                                <History size={32} className="text-gray-300" />
                            </div>
                            <h3 className="text-lg font-extrabold text-gray-900 mb-1">No rental history yet</h3>
                            <p className="text-gray-500 font-medium text-sm">Completed or cancelled bookings will appear here.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse min-w-[800px]">
                            <thead>
                                <tr className="bg-gray-50/80 border-b border-gray-100">
                                    <th className="py-4 px-6 text-[11px] font-extrabold text-gray-500 uppercase tracking-widest whitespace-nowrap">Equipment Details</th>
                                    <th className="py-4 px-6 text-[11px] font-extrabold text-gray-500 uppercase tracking-widest whitespace-nowrap">Rental Dates</th>
                                    <th className="py-4 px-6 text-[11px] font-extrabold text-gray-500 uppercase tracking-widest whitespace-nowrap">Total Amount</th>
                                    <th className="py-4 px-6 text-[11px] font-extrabold text-gray-500 uppercase tracking-widest whitespace-nowrap">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {history.map(item => (
                                    <tr key={item.id} className="hover:bg-nature-50/30 transition-colors group">
                                        <td className="py-5 px-6">
                                            <div className="font-extrabold text-gray-900 text-[15px]">{item.equipmentName}</div>
                                            <div className="text-gray-500 text-[12px] font-semibold mt-0.5">Farmer: {item.farmerName || 'N/A'}</div>
                                            <div className="text-gray-400 text-[10px] mt-1 font-bold uppercase tracking-wider">{item.id}</div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-2 bg-gray-50 inline-flex px-3 py-1.5 rounded-lg border border-gray-100/60">
                                                <span className="font-bold text-gray-700 text-xs whitespace-nowrap">{item.dates}</span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="font-black text-nature-700 text-[15px]">₹{item.amount?.toLocaleString()}</div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex flex-col items-start gap-1">
                                                <span className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider inline-block shadow-sm ${item.status === 'Completed' ? 'bg-green-50 text-green-700 border border-green-200' :
                                                        (item.status.includes('Cancelled') || item.status === 'Rejected') ? 'bg-red-50 text-red-700 border border-red-200' :
                                                            'bg-gray-100 text-gray-700 bg-opacity-70 border border-gray-200'
                                                    }`}>
                                                    {item.status}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
            {!loading && history.length > 0 && (
                <div className="flex justify-between items-center px-4">
                    <span className="text-sm font-bold text-gray-500">Showing {history.length} results</span>
                    <div className="flex gap-2">
                        <button className="h-9 w-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-400 font-bold text-sm cursor-not-allowed">1</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OwnerRentalHistory;
