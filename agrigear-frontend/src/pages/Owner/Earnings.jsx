import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Wallet, TrendingUp, Download, IndianRupee, Tractor, ShieldCheck, History } from 'lucide-react';

const Earnings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEarningsData();
    }, []);

    const fetchEarningsData = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/booking/owner-bookings');
            setBookings(res.data || []);
        } catch (err) {
            console.error("Failed to fetch owner bookings for earnings", err);
        } finally {
            setLoading(false);
        }
    };

    const now = new Date();
    const currentMonthNum = now.getMonth();
    const currentYearNum = now.getFullYear();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthName = monthNames[currentMonthNum];

    const lifetimeRevenue = useMemo(() => {
        return bookings
            .filter(b => ['active', 'completed'].includes(b.status))
            .reduce((sum, b) => sum + (b.total_price || 0), 0);
    }, [bookings]);

    const currentMonthEarnings = useMemo(() => {
        return bookings
            .filter(b => {
                if (!['active', 'completed'].includes(b.status)) return false;
                const date = new Date(b.start_time);
                return date.getMonth() === currentMonthNum && date.getFullYear() === currentYearNum;
            })
            .reduce((sum, b) => sum + (b.total_price || 0), 0);
    }, [bookings, currentMonthNum, currentYearNum]);

    const prevMonthEarnings = useMemo(() => {
        const prevMonthNum = currentMonthNum === 0 ? 11 : currentMonthNum - 1;
        const prevMonthYear = currentMonthNum === 0 ? currentYearNum - 1 : currentYearNum;
        return bookings
            .filter(b => {
                if (!['active', 'completed'].includes(b.status)) return false;
                const date = new Date(b.start_time);
                return date.getMonth() === prevMonthNum && date.getFullYear() === prevMonthYear;
            })
            .reduce((sum, b) => sum + (b.total_price || 0), 0);
    }, [bookings, currentMonthNum, currentYearNum]);

    const monthDiff = currentMonthEarnings - prevMonthEarnings;

    const activeLeases = useMemo(() => {
        return bookings.filter(b => b.status === 'active').length;
    }, [bookings]);

    const activeLeasesDailyRevenue = useMemo(() => {
        return bookings
            .filter(b => b.status === 'active')
            .reduce((sum, b) => {
                const rate = b.price_per_day > 0 ? b.price_per_day : ((b.price_per_hour || 0) * 8);
                return sum + rate;
            }, 0);
    }, [bookings]);

    const chartData = useMemo(() => {
        return monthNames.map((name, index) => {
            const monthlySum = bookings
                .filter(b => {
                    if (!['active', 'completed'].includes(b.status)) return false;
                    const date = new Date(b.start_time);
                    return date.getMonth() === index && date.getFullYear() === currentYearNum;
                })
                .reduce((sum, b) => sum + (b.total_price || 0), 0);
            return { name, earnings: monthlySum };
        });
    }, [bookings, currentYearNum]);

    const topPerformers = useMemo(() => {
        const perfMap = {};
        bookings
            .filter(b => ['active', 'completed'].includes(b.status))
            .forEach(b => {
                const name = b.equipment_name;
                if (!perfMap[name]) {
                    perfMap[name] = { name, count: 0, revenue: 0 };
                }
                perfMap[name].count += 1;
                perfMap[name].revenue += b.total_price || 0;
            });
        return Object.values(perfMap)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);
    }, [bookings]);

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Financial Overview</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Track your revenue, analyze trends, and download tax reports.</p>
                </div>
                <button
                    onClick={() => {
                        const headers = ["Booking ID", "Equipment", "Farmer", "Amount (INR)", "Status", "Start Time"];
                        const rows = bookings.map(b => [
                            b.booking_id,
                            b.equipment_name,
                            b.farmer_name,
                            b.total_price,
                            b.status,
                            b.start_time
                        ]);
                        const csvContent = "data:text/csv;charset=utf-8,"
                            + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
                        const encodedUri = encodeURI(csvContent);
                        const link = document.createElement("a");
                        link.setAttribute("href", encodedUri);
                        link.setAttribute("download", `agrigear_financial_report_${currentYearNum}.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold shadow-sm hover:bg-gray-50 transition-colors"
                >
                    <Download size={18} /> Export CSV
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div></div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gray-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
                            <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-1/4 -translate-y-1/4">
                                <Wallet size={150} />
                            </div>
                            <div className="relative z-10">
                                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Total Lifetime Revenue</p>
                                <h2 className="text-4xl font-black tracking-tight mb-4">₹ {lifetimeRevenue.toLocaleString('en-IN')}</h2>
                            </div>
                            <div className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 text-green-400 rounded-lg text-[10px] font-black uppercase tracking-widest border border-gray-700 w-fit">
                                <TrendingUp size={14} /> Real-Time Up to Date
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col justify-between group hover:-translate-y-1 transition-transform">
                            <div>
                                <div className="w-12 h-12 bg-nature-50 border border-nature-100 text-nature-600 rounded-xl flex items-center justify-center mb-4">
                                    <IndianRupee size={24} />
                                </div>
                                <p className="text-[11px] font-extrabold text-gray-500 uppercase tracking-widest mb-1">Current Month ({currentMonthName})</p>
                                <h2 className="text-3xl font-black text-gray-900 tracking-tight">₹ {currentMonthEarnings.toLocaleString('en-IN')}</h2>
                            </div>
                            <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold mt-4 w-fit ${
                                monthDiff >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                            }`}>
                                {monthDiff >= 0 ? `+₹${monthDiff.toLocaleString('en-IN')} vs last month` : `-₹${Math.abs(monthDiff).toLocaleString('en-IN')} vs last month`}
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col justify-between group hover:-translate-y-1 transition-transform">
                            <div>
                                <div className="w-12 h-12 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                                    <Tractor size={24} />
                                </div>
                                <p className="text-[11px] font-extrabold text-gray-500 uppercase tracking-widest mb-1">Active Leases</p>
                                <h2 className="text-3xl font-black text-gray-900 tracking-tight">{activeLeases}</h2>
                            </div>
                            <p className="text-[11px] font-medium text-gray-500 mt-4 leading-relaxed">
                                Generating ₹{activeLeasesDailyRevenue.toLocaleString('en-IN')}/day currently.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-lg font-black text-gray-900 tracking-tight font-sans">Earnings Over Time</h3>
                                <div className="text-sm font-bold text-gray-500 bg-gray-50 px-4 py-2 border border-gray-200 rounded-xl">
                                    {currentYearNum}
                                </div>
                            </div>
                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280', fontWeight: 600 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280', fontWeight: 600 }} tickFormatter={(value) => `₹${value}`} />
                                        <Tooltip
                                            cursor={{ fill: '#F3F4F6' }}
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                                            formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                                        />
                                        <Bar dataKey="earnings" fill="#15803d" radius={[6, 6, 0, 0]} maxBarSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm flex flex-col">
                            <h3 className="text-lg font-black text-gray-900 tracking-tight mb-6">Top Performing Equipment</h3>

                            {topPerformers.length === 0 ? (
                                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-400">
                                    <History size={32} className="mb-2 opacity-50" />
                                    <p className="text-xs font-bold">No booking earnings data yet</p>
                                </div>
                            ) : (
                                <div className="flex-1 space-y-6">
                                    {topPerformers.map((performer, idx) => (
                                        <div key={idx} className="flex items-center justify-between">
                                            <div>
                                                <p className="font-bold text-gray-900">{performer.name}</p>
                                                <p className="text-xs text-gray-500 font-medium">{performer.count} {performer.count === 1 ? 'Rental' : 'Rentals'}</p>
                                            </div>
                                            <span className="font-black text-nature-700">₹{performer.revenue.toLocaleString('en-IN')}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="mt-8 pt-6 border-t border-gray-100">
                                <div className="bg-nature-50 border border-nature-100 p-4 rounded-2xl flex items-start gap-3">
                                    <ShieldCheck size={20} className="text-nature-600 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-bold text-nature-900">Automated Payouts Active</p>
                                        <p className="text-[11px] text-nature-700 mt-1 leading-relaxed font-medium">Your bank acc ending in ****4012 receives payouts every Friday securely.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Earnings;
