import React from 'react';
import { ArrowRight, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

export const PortalDashboardHero = ({
    audience,
    firstName,
    description,
    image,
    primaryTo,
    primaryLabel,
    secondaryTo,
    secondaryLabel,
}) => (
    <section className="relative isolate overflow-hidden rounded-[30px] bg-[#173a29] shadow-lg shadow-[#183a2b]/15">
        <img src={image} alt="" aria-hidden="true" fetchPriority="high" decoding="async" className="absolute inset-0 z-0 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#102c1d]/95 via-[#153b27]/85 to-[#153b27]/55" />
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/20 via-transparent to-white/5" />

        <div className="relative z-20 flex min-h-[300px] items-center px-5 py-7 sm:min-h-[325px] sm:px-8 sm:py-9 lg:px-10">
            <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#e4f1dc] shadow-sm backdrop-blur-sm sm:text-sm">
                    <Sprout aria-hidden="true" size={16} className="text-[#f2c66d]" />
                    {audience} workspace
                </div>
                <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                    Good to see you, {firstName}.
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{description}</p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Link to={primaryTo} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[#f2c66d] px-5 font-extrabold text-[#253523] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#ffda87] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 sm:px-6">
                        {primaryLabel} <ArrowRight aria-hidden="true" size={19} />
                    </Link>
                    <Link to={secondaryTo} className="inline-flex min-h-14 items-center justify-center rounded-2xl border border-white/45 bg-white/10 px-5 font-bold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 sm:px-6">
                        {secondaryLabel}
                    </Link>
                </div>
            </div>
        </div>
    </section>
);

export const PortalSummaryCard = ({ label, value, note, icon: Icon, to, tone, accent, surface }) => (
    <Link to={to} className={`group relative flex min-h-[170px] flex-col justify-between overflow-hidden rounded-2xl border border-white/80 ${surface} p-4 shadow-md shadow-[#41553a]/[0.06] transition duration-200 hover:-translate-y-1 hover:border-[#cad8c3] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b6d1aa] sm:p-5`}>
        <span className={`absolute inset-x-0 top-0 h-1.5 ${accent}`} />
        <Icon aria-hidden="true" size={104} strokeWidth={1.3} className="pointer-events-none absolute -bottom-7 -right-5 rotate-[-12deg] text-[#315d3a]/[0.08]" />
        <div className="relative flex items-start justify-between gap-3">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm ${tone}`}><Icon aria-hidden="true" size={23} /></span>
            <span className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-full bg-[#f1f4ed] text-[#667964] transition group-hover:bg-[#e4eddd] group-hover:text-[#28613e]">
                <ArrowRight aria-hidden="true" size={18} className="transition group-hover:translate-x-0.5" />
            </span>
        </div>
        <div className="relative mt-5">
            <span className="block text-sm font-extrabold text-[#586558]">{label}</span>
            <span className="mt-1 block text-3xl font-black leading-none tracking-tight text-[#21352a]">{value}</span>
            <span className="mt-2 block text-xs font-medium text-[#788173]">{note}</span>
        </div>
    </Link>
);
