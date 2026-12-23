import React, { useState, useEffect } from 'react';
import { Search, Calendar, User, IndianRupee, FileSpreadsheet, ShieldAlert, CheckCircle, RefreshCw, XCircle } from 'lucide-react';
import axios from 'axios';

const RentalMonitoring = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/admin/bookings/all');
            setBookings(res.data);
        } catch (err) {
            console.error("Failed to fetch bookings", err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: { label: 'Pending Approval', style: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
            active: { label: 'Active', style: 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse' },
            completed: { label: 'Completed', style: 'bg-green-50 text-green-700 border-green-200' },
            cancelled: { label: 'Cancelled', style: 'bg-red-50 text-red-700 border-red-200' }
        };
        const badge = badges[status] || { label: status, style: 'bg-gray-50 text-gray-700 border-gray-200' };
        return (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-widest border ${badge.style}`}>
                {badge.label}
            </span>
        );
    };

    const filteredBookings = bookings.filter(b => {
        const matchesSearch = 
            b.equipment_model.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.farmer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.owner_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.id.toString().includes(searchTerm);
        
        const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
        
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">Rental Monitoring</h1>
                <p className="text-sm text-gray-500 mt-1 font-medium">Track all transactions, bookings, and active equipment rentals across the marketplace.</p>
            </div>

            <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6 md:flex-row">
                <div className="relative w-full md:max-w-md">
                    <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by equipment, farmer, owner, or Booking ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-nature-500 outline-none transition-all"
                    />
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                    {['all', 'pending', 'active', 'completed', 'cancelled'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`min-h-10 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all border ${
                                statusFilter === status
                                    ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                                    : 'bg-gray-50 hover:bg-gray-100 text-gray-600 border-gray-200'
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                    <button
                        onClick={fetchBookings}
                        className="p-2 bg-white border border-gray-200 text-gray-600 hover:text-gray-900 rounded-xl hover:bg-gray-50 transition-colors shadow-sm ml-auto"
                        title="Refresh list"
                    >
                        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div>
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="p-16 text-center">
                        <ShieldAlert size={48} className="text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-black text-gray-900">No matching rentals found</h3>
                        <p className="text-gray-500 mt-2 font-medium">Try broadening your search terms or filters.</p>
                    </div>
                ) : (
                    <>
                    <div className="grid gap-3 p-3 sm:hidden">
                        {filteredBookings.map((b) => (
                            <article key={b.id} className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-black text-gray-400">BOOKING #{b.id}</span>
                                    {getStatusBadge(b.status)}
                                </div>
                                <h2 className="mt-3 font-extrabold text-gray-900">{b.equipment_model}</h2>
                                <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-gray-400">{b.category}</p>

                                <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-gray-200 pt-3 text-sm">
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Farmer</p>
                                        <p className="mt-0.5 truncate font-semibold text-gray-700">{b.farmer_name}</p>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Owner</p>
                                        <p className="mt-0.5 truncate font-semibold text-gray-700">{b.owner_name}</p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Rental dates</p>
                                        <p className="mt-0.5 break-words font-semibold text-gray-700">
                                            {new Date(b.start_time).toLocaleDateString()} – {new Date(b.end_time).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="col-span-2 flex items-center justify-between border-t border-gray-200 pt-3">
                                        <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Total</span>
                                        <span className="font-black text-gray-900">₹{b.total_price.toLocaleString()}</span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="hidden overflow-x-auto sm:block">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Booking ID</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Equipment</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Farmer (Renter)</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Owner (Lender)</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Duration</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Total Price</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {filteredBookings.map((b) => (
                                    <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 font-black text-gray-400">
                                            #{b.id}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900">{b.equipment_model}</div>
                                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">{b.category}</div>
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-gray-700">
                                            {b.farmer_name}
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-gray-700">
                                            {b.owner_name}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1.5 text-gray-600 font-semibold">
                                                <Calendar size={14} className="text-gray-400" />
                                                <span>
                                                    {new Date(b.start_time).toLocaleDateString()} - {new Date(b.end_time).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-black text-gray-900">
                                            ₹{b.total_price.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {getStatusBadge(b.status)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default RentalMonitoring;
