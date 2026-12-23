import React, { useState, useEffect } from 'react';
import { Users, Activity, Tractor, FileCheck2, UserCheck, AlertTriangle } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [dashboardStats, setDashboardStats] = useState({ totalFarmers: 0, totalOwners: 0, totalEquipment: 0, activeRentals: 0 });
    const [loading, setLoading] = useState(true);
    const [recentVerifications, setRecentVerifications] = useState([]);

    useEffect(() => {
        const loadDashboard = async () => {
            setLoading(true);
            try {
                const [statsRes, usersRes, eqRes] = await Promise.all([
                    axios.get('/api/admin/dashboard/stats'),
                    axios.get('/api/admin/users/all?status=pending'),
                    axios.get('/api/admin/equipments/all?status=pending')
                ]);

                setDashboardStats({
                    totalFarmers: statsRes.data.total_farmers,
                    totalOwners: statsRes.data.total_owners,
                    totalEquipment: statsRes.data.total_equipments,
                    activeRentals: statsRes.data.total_bookings
                });

                const combined = [
                    ...usersRes.data.map(user => ({
                        id: `user-${user.id}`,
                        type: user.role === 'farmer' ? 'Farmer' : 'Owner',
                        name: user.name,
                        time: 'Recently',
                        path: user.role === 'farmer' ? '/admin/farmers' : '/admin/owners',
                        date: user.created_at ? new Date(user.created_at) : new Date(0)
                    })),
                    ...eqRes.data.map(eq => ({
                        id: `eq-${eq.id}`,
                        type: 'Equipment',
                        name: eq.model_name,
                        time: 'Recently',
                        path: '/admin/equipment',
                        date: new Date()
                    }))
                ].sort((a, b) => b.date - a.date);

                setRecentVerifications(combined.slice(0, 3));
            } catch (err) {
                console.error("Failed to load dashboard data", err);
            } finally {
                setLoading(false);
            }
        };
        loadDashboard();
    }, []);

    const stats = [
        { label: 'Total Farmers', value: dashboardStats.totalFarmers.toString(), trend: 'Users', icon: Users, color: 'text-[#2a653b]', bg: 'bg-[#e8f1e3]', border: 'border-[#c9ddc2]', accent: 'bg-[#3f8050]', surface: 'to-[#e6f1e0]', path: '/admin/farmers' },
        { label: 'Total Owners', value: dashboardStats.totalOwners.toString(), trend: 'Users', icon: UserCheck, color: 'text-[#805c18]', bg: 'bg-[#fff1d2]', border: 'border-[#f1ddaa]', accent: 'bg-[#d4a52d]', surface: 'to-[#f8ebcf]', path: '/admin/owners' },
        { label: 'Total Equipment', value: dashboardStats.totalEquipment.toString(), trend: 'Listings', icon: Tractor, color: 'text-[#3c6176]', bg: 'bg-[#eaf0f4]', border: 'border-[#d0dfe6]', accent: 'bg-[#527c91]', surface: 'to-[#e6eff3]', path: '/admin/equipment' },
        { label: 'Active Rentals', value: dashboardStats.activeRentals.toString(), trend: 'Ongoing', icon: Activity, color: 'text-[#705285]', bg: 'bg-[#f0eaf5]', border: 'border-[#ded1ea]', accent: 'bg-[#806795]', surface: 'to-[#f0eaf5]', path: '/admin/rentals' }
    ];

    return (
        <div className="space-y-6 sm:space-y-8">
            <div className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-3xl border border-[#dce5d5] bg-gradient-to-br from-[#fffdf8] via-[#fffdf8] to-[#edf3e8] p-5 shadow-sm sm:gap-6 sm:p-8 md:flex-row md:items-end">
                <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                    <FileCheck2 size={120} />
                </div>
                <div className="relative z-10">
                    <h1 className="mb-2 text-2xl font-black tracking-tight text-[#26392b] sm:text-3xl">Welcome, System Admin</h1>
                    <p className="max-w-xl text-sm font-medium leading-relaxed text-[#596d59] sm:text-base">
                        Monitor platform activity, verify new user accounts, and ensure safety across the AgriGear marketplace.
                    </p>
                </div>
                <div className="relative z-10 flex w-full sm:w-auto">
                    <button onClick={() => navigate('/admin/farmers')} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#28613e] px-4 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-[#1f4d31] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b6d1aa] sm:w-auto sm:px-6">
                        <FileCheck2 size={18} /> View Pending Verifications
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div></div>
            ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                    {stats.map((stat, index) => (
                        <NavLink to={stat.path} key={index} className={`group relative isolate flex min-h-[136px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/80 bg-gradient-to-br from-[#fffdf8] via-[#fffdf8] ${stat.surface} p-3 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md sm:min-h-[160px] sm:rounded-3xl sm:p-6`}>
                            <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${stat.accent}`} />
                            <div className="flex min-w-0 items-start justify-between gap-1.5">
                                <div className={`rounded-xl border p-2.5 sm:rounded-2xl sm:p-3 ${stat.bg} ${stat.border}`}>
                                    <stat.icon size={21} className={stat.color} />
                                </div>
                                <span className="rounded-lg border border-white/80 bg-white/70 px-1.5 py-1 text-[9px] font-black uppercase tracking-wide text-[#687466] sm:px-2.5 sm:text-[11px] sm:tracking-widest">{stat.trend}</span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-black tracking-tight text-[#26392b] sm:text-3xl">{stat.value}</h3>
                                <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[#687466] sm:text-xs sm:tracking-widest">{stat.label}</p>
                            </div>
                        </NavLink>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="flex flex-col rounded-[28px] border border-white/70 bg-white/55 p-5 shadow-sm backdrop-blur-sm sm:p-6 lg:p-8">
                    <h2 className="mb-6 flex items-center gap-2 text-lg font-black text-[#26392b]">
                        <AlertTriangle size={20} className="text-[#d4a52d]" /> Action Required
                    </h2>
                    <div className="flex-1 space-y-4">
                        {loading ? (
                            <div className="flex justify-center py-6"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-nature-600"></div></div>
                        ) : recentVerifications.length === 0 ? (
                            <div className="text-center py-6 text-gray-500 text-sm font-medium">
                                No pending verifications.
                            </div>
                        ) : (
                            recentVerifications.map(item => (
                            <NavLink to={item.path} key={item.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#e2e9dd] bg-[#f3f5ed] p-4 transition-colors hover:bg-[#eaf1e5]">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-[#26392b]">{item.name}</p>
                                        <p className="truncate text-xs font-medium text-[#687466]">{item.type} Verification • {item.time}</p>
                                    </div>
                                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#d4a52d]"></span>
                                </NavLink>
                            ))
                        )}
                    </div>

                    <button onClick={() => navigate('/admin/farmers')} className="mt-6 min-h-11 w-full rounded-xl border border-[#dce5d5] py-3 text-sm font-bold text-[#48604a] shadow-sm transition-colors hover:bg-[#f8fbf5]">
                        View All Tasks
                    </button>
                </div>

                <div className="group relative flex flex-col items-center justify-center overflow-hidden rounded-[28px] bg-[#173a29] p-6 text-center shadow-xl lg:col-span-2 lg:p-8">
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#315b3d]/70 via-transparent to-[#0e2b1e]" />
                    <div className="relative z-10">
                        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md transition-transform group-hover:scale-110">
                            <Activity size={32} className="text-[#e6c05d]" />
                        </div>
                        <h2 className="mb-2 text-2xl font-black tracking-tight text-white">Systems Healthy</h2>
                        <p className="mx-auto max-w-md font-medium text-[#d0dacd]">
                            All services are running normally. No downtime detected in the last 30 days. Explore detailed analytics in the Reports section.
                        </p>
                        <NavLink to="/admin/reports" className="mt-8 inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30">
                            View Detailed Analytics
                        </NavLink>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

