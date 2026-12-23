import React, { useState, useEffect } from 'react';
import { Outlet, Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
    LayoutDashboard, PlusSquare, List as ListIcon, ClipboardList, Wallet,
    User, Bell, LogOut, Menu, X, ChevronDown, AlertTriangle, XCircle, ArrowRight,
    HelpCircle, Archive
} from 'lucide-react';
import Logo from '../../components/Logo';

const OwnerLayout = () => {
    const { user, token, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const isPending = user?.verification_status === 'pending';
    const isRejected = user?.verification_status === 'rejected';

    const navItems = [
        { name: 'Dashboard', path: '/owner', icon: LayoutDashboard, exact: true },
        { name: 'Add equipment', path: '/owner/add', icon: PlusSquare },
        { name: 'My equipment', path: '/owner/equipments', icon: ListIcon },
        { name: 'Requests', path: '/owner/requests', icon: ClipboardList },
        { name: 'My rentals', path: '/owner/active-rentals', icon: ClipboardList },
        { name: 'Past rentals', path: '/owner/history', icon: Archive },
        { name: 'Earnings', path: '/owner/earnings', icon: Wallet },
        { name: 'Profile', path: '/owner/profile', icon: User },
        { name: 'Help & support', path: '/owner/support', icon: HelpCircle },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    useEffect(() => {
        if (token) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 60000);
            return () => clearInterval(interval);
        }
    }, [token]);

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/api/support/notifications', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setNotifications(data);
                setUnreadCount(data.filter(n => !n.is_read).length);
            }
        } catch (error) {
            console.error("Failed to fetch notifications", error);
        }
    };

    const markAsRead = async (notif) => {
        try {
            await fetch(`/api/support/notifications/${notif.id}/read`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchNotifications();

            const msg = notif.message.toLowerCase();
            if (notif.ticket_id) {
                navigate('/owner/support');
            } else if (msg.includes('equipment')) {
                navigate('/owner/equipments');
            } else if (msg.includes('booking') || msg.includes('request') || msg.includes('rental')) {
                navigate('/owner/requests');
            } else {
                navigate('/owner');
            }

            setNotificationsOpen(false);
        } catch (error) {
            console.error("Failed to mark read", error);
        }
    };

    return (
        <div className="ag-field-workspace--owner min-h-screen flex font-sans selection:bg-nature-200 selection:text-nature-900">

            <div
                className={`fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${sidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
                onClick={() => setSidebarOpen(false)}
            />

            <aside id="owner-navigation" aria-hidden={!sidebarOpen} inert={!sidebarOpen} className={`ag-mobile-sidebar fixed inset-y-0 left-0 z-50 m-4 flex flex-col rounded-2xl bg-[#173a29] shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${sidebarOpen ? 'translate-x-0 opacity-100' : '-translate-x-[120%] opacity-0'}`}>
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-6">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-white shadow-inner border border-white/10 bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${user?.profile_photo_url || ''})` }}>
                            {!user?.profile_photo_url && user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-[#b7c5b2] font-bold tracking-widest uppercase mb-0.5">Owner account</p>
                            <h2 className="text-sm font-bold text-gray-100 truncate">{user?.name || 'Equipment Owner'}</h2>
                        </div>
                    </div>
                    <button aria-label="Close navigation" className="ml-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl p-2 text-[#c8d3c3] transition-colors hover:bg-white/10 hover:text-white" onClick={() => setSidebarOpen(false)}>
                        <X size={18} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar-dark py-5 px-3 space-y-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.exact}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `flex min-h-12 items-center gap-3.5 rounded-xl px-3 font-semibold transition-all duration-200 active:scale-95 ${isActive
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

                <header className="ag-app-header h-16 sm:h-20 ag-navbar mx-3 mt-3 flex flex-shrink-0 items-center justify-between rounded-2xl border-[#e2e5da] bg-[#fffdf8] px-4 shadow-sm z-30 sm:mx-4 sm:mt-4 sm:px-6">
                    <div className="flex items-center gap-6">
                        <button
                            aria-label="Open menu"
                            aria-controls="owner-navigation"
                            aria-expanded={sidebarOpen}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-[#f0f3eb] p-2.5 text-[#48604a] transition-colors hover:bg-[#e6eee0] hover:text-[#21352a]"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu size={24} />
                        </button>

                        <div className="flex items-center pt-1">
                            <Logo theme="light" iconClassName="h-10 w-auto" textClassName="text-lg sm:text-xl md:text-2xl" />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 md:gap-6">

                        <div className="relative">
                            <button
                                aria-label="Notifications"
                                aria-expanded={notificationsOpen}
                                onClick={() => setNotificationsOpen(!notificationsOpen)}
                                className="p-2.5 text-gray-500 hover:text-nature-600 hover:bg-nature-50 rounded-full transition-colors bg-gray-50 flex-shrink-0"
                            >
                                <Bell size={22} />
                                {unreadCount > 0 && (
                                    <span className="absolute top-2 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                                )}
                            </button>

                            {notificationsOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)}></div>
                                    <div className="ag-notification-menu absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-dropdown-open origin-top-right">
                                        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                                            <h3 className="font-bold text-gray-900">Notifications</h3>
                                            {unreadCount > 0 && (
                                                <span className="text-xs font-bold text-nature-700 bg-nature-100 px-2 py-0.5 rounded-full">{unreadCount} New</span>
                                            )}
                                        </div>
                                        <div className="max-h-80 overflow-y-auto custom-scrollbar">
                                            {notifications.length === 0 ? (
                                                <div className="p-6 text-center text-gray-500 font-medium text-sm">No notifications yet.</div>
                                            ) : (
                                                notifications.map(notif => (
                                                    <button
                                                        type="button"
                                                        key={notif.id}
                                                        onClick={() => markAsRead(notif)}
                                                        className={`w-full text-left p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${!notif.is_read ? 'bg-blue-50/30' : ''}`}
                                                    >
                                                        <div className="flex gap-3">
                                                            <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${!notif.is_read ? 'bg-blue-500' : 'bg-transparent'}`}></div>
                                                            <div>
                                                                <p className={`text-sm ${!notif.is_read ? 'font-bold text-gray-900' : 'font-medium text-gray-600'}`}>
                                                                    {notif.message}
                                                                </p>
                                                                <p className="text-xs text-gray-400 mt-1">{new Date(notif.created_at).toLocaleString()}</p>
                                                            </div>
                                                        </div>
                                                    </button>
                                                ))
                                            )}
                                        </div>
                                        <div className="p-3 bg-gray-50/50 border-t border-gray-100 text-center">
                                            <button onClick={() => { setNotificationsOpen(false); navigate('/owner/support'); }} className="text-sm font-bold text-nature-600 hover:text-nature-700">View All Tickets</button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="relative">
                            <button
                                aria-label="Open account menu"
                                aria-expanded={profileDropdownOpen}
                                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                className="flex items-center gap-3 bg-white hover:bg-gray-50 border border-gray-200 pl-3 pr-4 py-2 rounded-full transition-all shadow-sm"
                            >
                                <div className="w-8 h-8 rounded-full bg-nature-100 flex items-center justify-center text-nature-700 font-bold border border-nature-200 bg-cover bg-center" style={{ backgroundImage: `url(${user?.profile_photo_url || ''})` }}>
                                    {!user?.profile_photo_url && (user?.name?.charAt(0).toUpperCase() || <User size={16} />)}
                                </div>
                                <span className="text-sm font-bold text-gray-700 hidden sm:block">{user?.name?.split(' ')[0]}</span>
                                <ChevronDown size={16} className="text-gray-400 hidden sm:block" />
                            </button>

                            {profileDropdownOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setProfileDropdownOpen(false)}></div>
                                    <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-dropdown-open origin-top-right">
                                        <div className="px-5 py-3 border-b border-gray-100/60 mb-1">
                                            <p className="text-[15px] font-bold text-gray-900 truncate">{user?.name}</p>
                                            <p className="text-[13px] font-medium text-gray-500 truncate mt-0.5">{user?.email}</p>
                                        </div>
                                        <button onClick={() => { setProfileDropdownOpen(false); navigate('/owner/profile'); }} className="w-full text-left px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-nature-50 hover:text-nature-700 flex items-center gap-3 transition-colors">
                                            <User size={18} className="text-gray-400" /> Account Settings
                                        </button>
                                        <button onClick={handleLogout} className="w-full text-left px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors">
                                            <LogOut size={18} className="text-red-400" /> Secure Log Out
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main className="ag-app-main flex-1 min-h-0 overflow-y-auto px-4 lg:px-6 pt-6 pb-20 z-10 w-full" id="owner-main-content">

                    {isPending && (
                        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#ead9ab] bg-[#fff8e5] p-4 text-[#76561d] shadow-sm sm:flex-row sm:items-center sm:p-5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/80"><AlertTriangle aria-hidden="true" size={23} /></div>
                            <div className="flex-1">
                                <h3 className="font-extrabold">We are reviewing your account</h3>
                                <p className="mt-1 text-sm leading-relaxed">You can manage your profile while we review your documents. Adding equipment opens after approval.</p>
                            </div>
                            <Link to="/owner/profile" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-white px-4 text-sm font-extrabold shadow-sm hover:bg-white/80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70">
                                View status <ArrowRight aria-hidden="true" size={16} className="ml-2" />
                            </Link>
                        </div>
                    )}

                    {isRejected && (
                        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#efcbc1] bg-[#fff2ed] p-4 text-[#8b3e2c] shadow-sm sm:flex-row sm:items-center sm:p-5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/80"><XCircle aria-hidden="true" size={23} /></div>
                            <div className="flex-1">
                                <h3 className="font-extrabold">Your documents need another review</h3>
                                <p className="mt-1 text-sm leading-relaxed">{user?.rejection_reason ? `Review note: ${user.rejection_reason}` : 'Open your profile to see the review note and next steps.'}</p>
                            </div>
                            <Link to="/owner/profile" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-white px-4 text-sm font-extrabold shadow-sm hover:bg-white/80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70">
                                Open profile <ArrowRight aria-hidden="true" size={16} className="ml-2" />
                            </Link>
                        </div>
                    )}

                    <div key={location.pathname} className="animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default OwnerLayout;
