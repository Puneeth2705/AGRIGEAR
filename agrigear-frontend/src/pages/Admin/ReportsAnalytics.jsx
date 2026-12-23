import React, { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { TrendingUp, Users, Tractor, DollarSign, RefreshCw, Layers } from 'lucide-react';
import axios from 'axios';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const axisConfig = { stroke: '#9ca3af', fontSize: 10, tickLine: false, axisLine: false };
const tooltipConfig = {
    contentStyle: { background: '#1f2937', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px', fontWeight: 'bold' }
};

const ReportsAnalytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/admin/reports/analytics');
            setAnalytics(res.data);
        } catch (err) {
            console.error("Failed to fetch analytics", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAnalytics(); }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20 min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div>
            </div>
        );
    }

    const categoryData = analytics?.category_distribution?.length ? analytics.category_distribution : [
        { category: 'Tractors', count: 4 }, { category: 'Harvesters', count: 2 },
        { category: 'Ploughs', count: 3 }, { category: 'Seeding', count: 1 }
    ];

    const statusData = analytics?.status_distribution?.length
        ? analytics.status_distribution.map(item => ({ name: item.status.toUpperCase(), value: item.count }))
        : [
            { name: 'COMPLETED', value: 5 }, { name: 'ACTIVE', value: 3 },
            { name: 'PENDING', value: 2 }, { name: 'CANCELLED', value: 1 }
        ];

    const trendData = analytics?.booking_trends?.length
        ? analytics.booking_trends.map(t => ({ name: t.date, Amount: t.amount }))
        : [
            { name: 'Mon', Amount: 1200 }, { name: 'Tue', Amount: 2100 }, { name: 'Wed', Amount: 1800 },
            { name: 'Thu', Amount: 3400 }, { name: 'Fri', Amount: 2900 }, { name: 'Sat', Amount: 4200 }, { name: 'Sun', Amount: 3800 }
        ];

    const userStats = analytics?.user_stats || { farmers: 12, owners: 8, admins: 1 };
    const totalUsers = userStats.farmers + userStats.owners;
    const totalRev = analytics?.total_revenue || 19400;

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Reports & Analytics</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Analyze platform performance, revenue distribution, and user demographic trends.</p>
                </div>
                <button onClick={fetchAnalytics} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 hover:text-gray-900 rounded-xl hover:bg-gray-50 transition-colors shadow-sm self-start sm:self-center">
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-nature-700 to-nature-900 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[140px]">
                    <div className="absolute right-0 bottom-0 p-6 opacity-10"><DollarSign size={96} /></div>
                    <div>
                        <p className="text-xs font-black uppercase tracking-widest text-nature-200">Total Revenue Generated</p>
                        <h3 className="text-3xl font-black mt-2">₹{totalRev.toLocaleString()}</h3>
                    </div>
                    <div className="text-xs font-semibold text-nature-300 mt-4 flex items-center gap-1">
                        <TrendingUp size={14} /> Completed rental value
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between min-h-[140px]">
                    <div>
                        <p className="text-xs font-black uppercase tracking-widest text-gray-400">Platform Users</p>
                        <h3 className="text-3xl font-black text-gray-900 mt-2">{totalUsers}</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-gray-50 text-xs font-bold text-gray-500">
                        <div>Farmers: <span className="text-gray-900">{userStats.farmers}</span></div>
                        <div>Owners: <span className="text-gray-900">{userStats.owners}</span></div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between min-h-[140px]">
                    <div>
                        <p className="text-xs font-black uppercase tracking-widest text-gray-400">Unique Categories</p>
                        <h3 className="text-3xl font-black text-gray-900 mt-2">{categoryData.length}</h3>
                    </div>
                    <div className="text-xs font-semibold text-gray-500 mt-4 flex items-center gap-1">
                        <Layers size={14} className="text-nature-600" /> Equipment niches represented
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 lg:p-8 rounded-3xl border border-gray-100 shadow-sm lg:col-span-2">
                    <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
                        <TrendingUp size={20} className="text-nature-600" /> Revenue & Booking Volume
                    </h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" {...axisConfig} />
                                <YAxis {...axisConfig} />
                                <Tooltip {...tooltipConfig} />
                                <Area type="monotone" dataKey="Amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 lg:p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
                        <Layers size={20} className="text-nature-600" /> Booking Statuses
                    </h3>
                    <div className="h-[250px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip {...tooltipConfig} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center text-xs font-bold text-gray-500 mt-4">
                        {statusData.map((entry, index) => (
                            <div key={entry.name} className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                                <span>{entry.name} ({entry.value})</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 lg:p-8 rounded-3xl border border-gray-100 shadow-sm lg:col-span-3">
                    <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
                        <Tractor size={20} className="text-nature-600" /> Listings by Category
                    </h3>
                    <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <XAxis dataKey="category" {...axisConfig} />
                                <YAxis {...axisConfig} />
                                <Tooltip {...tooltipConfig} />
                                <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]}>
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsAnalytics;

