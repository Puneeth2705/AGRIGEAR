import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
    LayoutDashboard, Users, Tractor, Settings, LogOut,
    Menu, X, ChevronDown, ShieldCheck, CheckCircle, BarChart3, HelpCircle
} from 'lucide-react';
import Logo from '../../components/Logo';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    const navItems = [
        { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, exact: true },
        { name: 'Farmers Approval', path: '/admin/farmers', icon: Users },
        { name: 'Owners Overview', path: '/admin/owners', icon: CheckCircle },
        { name: 'Equipment Approvals', path: '/admin/equipment', icon: Tractor },
        { name: 'Support Management', path: '/admin/support', icon: HelpCircle },
        { name: 'Rental Monitoring', path: '/admin/rentals', icon: Settings },
        { name: 'Reports & Analytics', path: '/admin/reports', icon: BarChart3 },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="ag-field-workspace--admin min-h-screen flex font-sans selection:bg-nature-200 selection:text-nature-900">

            <div
                className={`fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${sidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
                onClick={() => setSidebarOpen(false)}
            />

            <aside id="admin-navigation" aria-hidden={!sidebarOpen} inert={!sidebarOpen} className={`ag-mobile-sidebar fixed inset-y-0 left-0 z-50 m-4 flex flex-col rounded-2xl bg-[#173a29] shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${sidebarOpen ? 'translate-x-0 opacity-100' : '-translate-x-[120%] opacity-0'}`}>
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-6">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/10 font-bold text-white shadow-inner">
                            <ShieldCheck size={20} className="text-[#d4a52d]" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-[#b7c5b2]">Admin Portal</p>
                            <h2 className="text-sm font-bold text-gray-100 truncate">{user?.name || 'System Admin'}</h2>
                        </div>
                    </div>
                    <button aria-label="Close navigation" className="ml-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl p-2 text-gray-400 transition-colors hover:bg-gray-800/80 hover:text-white" onClick={() => setSidebarOpen(false)}>
                        <X size={18} />
                    </button>
                </div>

                <div className="flex-1 space-y-1 overflow-y-auto px-3 py-5 custom-scrollbar-dark">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.exact}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `flex min-h-12 items-center gap-3.5 rounded-xl px-3 font-medium transition-all duration-200 active:scale-95 ${isActive
                                    ? 'bg-nature-600 text-white shadow-md shadow-nature-900/20'
                                    : 'text-[#d0dacd] hover:bg-white/10 hover:text-white'
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <item.icon size={20} className={isActive ? 'text-white' : 'text-[#b7c5b2]'} />
                                    <span className="text-sm tracking-wide">{item.name}</span>
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>

                <div className="border-t border-white/10 p-4">
                    <button onClick={handleLogout} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/10 py-2.5 text-sm font-semibold text-white/80 transition-colors hover:bg-white/15 hover:text-white">
                        <LogOut size={18} /> Log Out
                    </button>
                </div>
            </aside>

            <div className="ag-app-shell flex-1 flex flex-col min-w-0 overflow-hidden relative">

                <header className="ag-app-header h-16 sm:h-20 ag-navbar mx-3 mt-3 flex flex-shrink-0 items-center justify-between rounded-2xl border border-[#dce5d5] bg-[#fffdf8] px-3 shadow-sm z-30 sm:mx-4 sm:mt-4 sm:px-6">
                    <div className="flex items-center gap-3 sm:gap-6">
                        <button
                            aria-label="Open navigation"
                            aria-controls="admin-navigation"
                            aria-expanded={sidebarOpen}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-[#edf3e8] p-2.5 text-[#48604a] transition-colors hover:bg-[#e6eee0] hover:text-[#21352a]"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu size={24} />
                        </button>

                        <div className="flex items-center pt-1">
                            <Logo theme="light" iconClassName="h-10 w-auto" textClassName="text-2xl hidden md:block" />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 md:gap-6">
                        <div className="hidden md:flex items-center gap-2 rounded-xl border border-[#244b36] bg-[#173a29] px-4 py-2 shadow-sm cursor-default">
                            <ShieldCheck size={16} className="text-[#d4a52d]" />
                            <span className="text-[11px] font-black text-white uppercase tracking-widest">System Admin</span>
                        </div>

                        <div className="relative">
                            <button
                                aria-label="Open account menu"
                                aria-expanded={profileDropdownOpen}
                                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#dce5d5] bg-white py-1.5 pl-2 pr-2.5 shadow-sm transition-all hover:bg-[#f8fbf5] sm:gap-3 sm:py-2 sm:pl-3 sm:pr-4"
                            >
                                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#c9ddc2] bg-[#e8f1e3] font-bold text-[#2a653b]">
                                    {user?.name?.charAt(0).toUpperCase() || <ShieldCheck size={16} />}
                                </div>
                                <span className="text-sm font-bold text-gray-700 hidden sm:block">{user?.name?.split(' ')[0]}</span>
                                <ChevronDown size={16} className="text-gray-400 hidden sm:block" />
                            </button>

                            {profileDropdownOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setProfileDropdownOpen(false)}></div>
                                    <div className="absolute right-0 mt-3 w-56 rounded-2xl border border-[#e5eadf] bg-[#fffdf8] py-2 shadow-xl z-50 animate-dropdown-open origin-top-right">
                                        <div className="mb-1 border-b border-[#e5eadf] px-5 py-3">
                                            <p className="truncate text-[15px] font-bold text-[#26392b]">{user?.name}</p>
                                            <p className="mt-0.5 truncate text-[13px] font-medium text-[#687466]">{user?.email}</p>
                                        </div>
                                        <button onClick={handleLogout} className="w-full text-left px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors">
                                            <LogOut size={18} className="text-red-400" /> Secure Log Out
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main className="ag-app-main relative z-10 min-h-0 w-full flex-1 overflow-y-auto px-3 pb-16 pt-4 sm:px-4 sm:pb-20 sm:pt-6 lg:px-6" id="admin-main-content">
                    <div className="relative z-10 animate-fade-in" key={location.pathname}>
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
