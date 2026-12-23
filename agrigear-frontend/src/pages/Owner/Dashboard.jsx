import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
    ArrowRight, CheckCircle2, ClipboardList, Clock3,
    Tractor
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { PortalDashboardHero, PortalSummaryCard } from '../../components/PortalDashboard';

const emptyStats = { equipment: 0, waiting: 0, approved: 0, active: 0, completed: 0 };

const OwnerDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(emptyStats);
    const [loading, setLoading] = useState(true);
    const isApproved = user?.verification_status === 'approved';

    useEffect(() => {
        let active = true;
        axios.get('/api/booking/owner-summary')
            .then(({ data }) => {
                if (!active) return;
                setStats({
                    equipment: data.equipment ?? 0,
                    waiting: data.waiting ?? 0,
                    approved: data.approved ?? 0,
                    active: data.active ?? 0,
                    completed: data.completed ?? 0,
                });
            })
            .catch(error => console.error('Failed to load owner dashboard', error))
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    const firstName = user?.name?.trim().split(/\s+/)[0] || 'Owner';
    const cards = [
        { label: 'Equipment listed', value: loading ? '—' : stats.equipment, note: 'Your machines', icon: Tractor, to: '/owner/equipments', tone: 'bg-[#e8f1e3] text-[#2a653b]', accent: 'bg-[#3f8050]', surface: 'bg-gradient-to-br from-[#fffdf8] via-[#fffdf8] to-[#e6f1e0]' },
        { label: 'Needs your reply', value: loading ? '—' : stats.waiting, note: 'Requests to review', icon: Clock3, to: '/owner/requests', tone: 'bg-[#fff1d2] text-[#805c18]', accent: 'bg-[#d4a52d]', surface: 'bg-gradient-to-br from-[#fffdf8] via-[#fffdf8] to-[#f8ebcf]' },
        { label: 'Rentals underway', value: loading ? '—' : stats.active, note: 'Current rentals', icon: ClipboardList, to: '/owner/active-rentals', tone: 'bg-[#eaf0f4] text-[#3c6176]', accent: 'bg-[#527c91]', surface: 'bg-gradient-to-br from-[#fffdf8] via-[#fffdf8] to-[#e6eff3]' },
        { label: 'Past rentals', value: loading ? '—' : stats.completed, note: 'Completed bookings', icon: CheckCircle2, to: '/owner/history', tone: 'bg-[#f0eaf5] text-[#705285]', accent: 'bg-[#806795]', surface: 'bg-gradient-to-br from-[#fffdf8] via-[#fffdf8] to-[#f0eaf5]' },
    ];

    return (
        <div className="mx-auto max-w-7xl space-y-5 sm:space-y-6">
            <PortalDashboardHero
                audience="Owner"
                firstName={firstName}
                description="Keep your equipment details up to date, review rental requests, and follow your current rentals here."
                image="/harvester.png"
                primaryTo={isApproved ? '/owner/add' : '/owner/profile'}
                primaryLabel={isApproved ? 'Add equipment' : 'View account status'}
                secondaryTo="/owner/requests"
                secondaryLabel="Rental requests"
            />

            <section aria-labelledby="owner-summary-title" className="rounded-[28px] border border-white/70 bg-white/55 p-4 shadow-sm backdrop-blur-sm sm:p-5">
                <div className="mb-5 flex items-end justify-between gap-3 px-1">
                    <div>
                        <h2 id="owner-summary-title" className="text-xl font-black text-[#26392b] sm:text-2xl">Your equipment and rentals</h2>
                        <p className="mt-1 text-sm text-[#687466]">A quick look at what needs attention.</p>
                    </div>
                    <Link to="/owner/equipments" className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-bold text-[#28613e] hover:bg-[#eaf1e5] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c9ddc2]">
                        View equipment <ArrowRight aria-hidden="true" size={16} />
                    </Link>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map(card => <PortalSummaryCard key={card.label} {...card} />)}
                </div>
            </section>

            {!loading && stats.equipment === 0 && (
                <section className="flex flex-col gap-4 rounded-2xl border border-[#dce5d5] bg-[#edf3e8] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div>
                        <h2 className="text-lg font-extrabold text-[#294833]">Add your first machine</h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#596d59]">Add clear photos, the machine details and your hourly or daily rate so farmers can review it.</p>
                    </div>
                    {isApproved ? (
                        <Link to="/owner/add" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#28613e] px-5 font-extrabold text-white hover:bg-[#1f4d31] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b6d1aa]">
                            Add equipment <ArrowRight aria-hidden="true" size={18} />
                        </Link>
                    ) : (
                        <Link to="/owner/profile" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#c4d4bd] bg-white px-5 font-extrabold text-[#31563a] hover:bg-[#f8fbf5] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#d6e3d0]">
                            Check account status <ArrowRight aria-hidden="true" size={18} />
                        </Link>
                    )}
                </section>
            )}
        </div>
    );
};

export default OwnerDashboard;
