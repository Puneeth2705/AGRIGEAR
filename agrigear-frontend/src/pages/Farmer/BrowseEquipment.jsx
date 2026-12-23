import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { MapPin, Search, SlidersHorizontal, Tractor, X } from 'lucide-react';
import EquipmentCard from '../../components/Farmer/EquipmentCard';

const BrowseEquipment = () => {
    const [equipmentList, setEquipmentList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [retryKey, setRetryKey] = useState(0);
    const [showFilters, setShowFilters] = useState(false);
    const [priceHour, setPriceHour] = useState(2000);
    const [priceDay, setPriceDay] = useState(20000);
    const [searchQuery, setSearchQuery] = useState('');
    const [locationQuery, setLocationQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');

    useEffect(() => {
        let active = true;
        setLoading(true);
        setLoadError('');
        axios.get('/api/equipment/list')
            .then(({ data }) => {
                if (!active) return;
                const formatted = (Array.isArray(data) ? data : []).map(equipment => ({
                    id: equipment.id,
                    name: equipment.model_name || 'Farm equipment',
                    category: equipment.category || 'Other equipment',
                    location: equipment.location || '',
                    pricePerHour: equipment.price_per_hour,
                    pricePerDay: equipment.price_per_day,
                    imageUrl: equipment.photos?.length
                        ? `/api/admin/equipment_files/${equipment.photos[0].replace(/\\/g, '/').split('/').pop()}`
                        : 'https://images.unsplash.com/photo-1592982537447-6f2ccaff9a7c?auto=format&fit=crop&q=80&w=800',
                    hasOperator: equipment.has_operator,
                }));
                setEquipmentList(formatted);
            })
            .catch(error => {
                if (!active) return;
                console.error('Failed to load equipment', error);
                setLoadError('We could not load equipment just now. Check your connection and try again.');
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [retryKey]);

    const categories = useMemo(() => [...new Set(equipmentList.map(item => item.category).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [equipmentList]);
    const filteredEquipment = equipmentList.filter(equipment => {
        const query = searchQuery.trim().toLowerCase();
        const location = locationQuery.trim().toLowerCase();
        const searchableText = `${equipment.name} ${equipment.category} ${equipment.location}`.toLowerCase();
        const matchesSearch = !query || searchableText.includes(query);
        const matchesLocation = !location || equipment.location.toLowerCase().includes(location);
        const matchesCategory = !categoryFilter || equipment.category.toLowerCase() === categoryFilter.toLowerCase();
        const hourlyRate = Number(equipment.pricePerHour);
        const dailyRate = Number(equipment.pricePerDay);
        const matchesHourLimit = !Number.isFinite(hourlyRate) || hourlyRate <= Number(priceHour);
        const matchesDayLimit = !Number.isFinite(dailyRate) || dailyRate <= Number(priceDay);
        return matchesSearch && matchesLocation && matchesCategory && matchesHourLimit && matchesDayLimit;
    });

    const activeFilterCount = [categoryFilter, locationQuery, Number(priceHour) < 2000, Number(priceDay) < 20000].filter(Boolean).length;
    const clearFilters = () => {
        setSearchQuery('');
        setLocationQuery('');
        setCategoryFilter('');
        setPriceHour(2000);
        setPriceDay(20000);
    };

    return (
        <div className="mx-auto max-w-7xl space-y-5 sm:space-y-6">
            <section className="rounded-[26px] border border-[#e2e5da] bg-[#fffdf8] p-5 shadow-sm sm:p-7">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#53764e]">Equipment marketplace</p>
                        <h1 className="mt-1.5 text-3xl font-black tracking-tight text-[#21352a] sm:text-4xl">Find equipment</h1>
                        <p className="mt-2 text-base text-[#647064]">Search by machine, type or location. Compare rates before you send a request.</p>
                    </div>
                    <button
                        type="button"
                        aria-expanded={showFilters}
                        aria-controls="equipment-filters"
                        onClick={() => setShowFilters(open => !open)}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#cbd8c5] bg-[#f2f6ee] px-4 font-extrabold text-[#2c5b39] transition hover:bg-[#e8f0e2] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c9ddc2] sm:w-auto"
                    >
                        <SlidersHorizontal aria-hidden="true" size={19} />
                        {showFilters ? 'Hide filters' : 'Filters'}
                        {activeFilterCount > 0 && <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#28613e] px-1.5 text-xs text-white">{activeFilterCount}</span>}
                    </button>
                </div>

                <label htmlFor="equipment-search" className="sr-only">Search equipment, type or location</label>
                <div className="relative mt-5">
                    <Search aria-hidden="true" size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#70806d]" />
                    <input
                        id="equipment-search"
                        type="search"
                        value={searchQuery}
                        onChange={event => setSearchQuery(event.target.value)}
                        placeholder="Try tractor, harvester or your village"
                        className="min-h-14 w-full rounded-2xl border border-[#dce2d7] bg-[#f8f8f3] py-3 pl-12 pr-4 text-base text-[#26392b] placeholder:text-[#858f80] focus:border-[#568357] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#dcead6]"
                    />
                </div>

                {showFilters && (
                    <div id="equipment-filters" className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-[#e3e7de] bg-[#f5f6f0] p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
                        <div>
                            <label htmlFor="equipment-location" className="mb-2 block text-sm font-extrabold text-[#394a3a]">Village or town</label>
                            <div className="relative">
                                <MapPin aria-hidden="true" size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#748272]" />
                                <input
                                    id="equipment-location"
                                    type="search"
                                    value={locationQuery}
                                    onChange={event => setLocationQuery(event.target.value)}
                                    placeholder="Enter a location"
                                    className="min-h-12 w-full rounded-xl border border-[#dce2d7] bg-white py-2.5 pl-10 pr-3 text-base focus:border-[#568357] focus:outline-none focus:ring-4 focus:ring-[#dcead6]"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="equipment-category" className="mb-2 block text-sm font-extrabold text-[#394a3a]">Machine type</label>
                            <select
                                id="equipment-category"
                                value={categoryFilter}
                                onChange={event => setCategoryFilter(event.target.value)}
                                className="min-h-12 w-full rounded-xl border border-[#dce2d7] bg-white px-3 text-base text-[#26392b] focus:border-[#568357] focus:outline-none focus:ring-4 focus:ring-[#dcead6]"
                            >
                                <option value="">All machine types</option>
                                {categories.map(category => <option key={category} value={category}>{category}</option>)}
                            </select>
                        </div>

                        <label className="block rounded-xl border border-[#e2e5da] bg-white p-3">
                            <span className="mb-2 flex items-center justify-between gap-2 text-sm font-extrabold text-[#394a3a]">
                                <span>Maximum rate per hour</span><span className="whitespace-nowrap text-[#28613e]">₹{Number(priceHour).toLocaleString('en-IN')}</span>
                            </span>
                            <input aria-label="Maximum rate per hour" type="range" min="100" max="2000" step="50" value={priceHour} onChange={event => setPriceHour(event.target.value)} className="h-7 w-full cursor-pointer accent-[#28613e]" />
                            <span className="flex justify-between text-xs font-medium text-[#788173]"><span>₹100</span><span>₹2,000</span></span>
                        </label>

                        <label className="block rounded-xl border border-[#e2e5da] bg-white p-3">
                            <span className="mb-2 flex items-center justify-between gap-2 text-sm font-extrabold text-[#394a3a]">
                                <span>Maximum rate per day</span><span className="whitespace-nowrap text-[#28613e]">₹{Number(priceDay).toLocaleString('en-IN')}</span>
                            </span>
                            <input aria-label="Maximum rate per day" type="range" min="1000" max="20000" step="500" value={priceDay} onChange={event => setPriceDay(event.target.value)} className="h-7 w-full cursor-pointer accent-[#28613e]" />
                            <span className="flex justify-between text-xs font-medium text-[#788173]"><span>₹1,000</span><span>₹20,000</span></span>
                        </label>

                        <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between lg:col-span-4">
                            <p className="text-sm font-medium text-[#667264]">Rates are set by equipment owners.</p>
                            <button type="button" onClick={clearFilters} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-extrabold text-[#426144] hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c9ddc2]">
                                <X aria-hidden="true" size={16} /> Clear filters
                            </button>
                        </div>
                    </div>
                )}
            </section>

            <section aria-live="polite" aria-busy={loading}>
                <div className="mb-3 flex items-center justify-between gap-3 px-1">
                    <p className="text-sm font-semibold text-[#647064]">
                        {loading ? 'Looking for equipment…' : `${filteredEquipment.length} ${filteredEquipment.length === 1 ? 'machine' : 'machines'} found`}
                    </p>
                    {activeFilterCount > 0 && <button type="button" onClick={clearFilters} className="min-h-10 rounded-lg px-2 text-sm font-bold text-[#28613e] hover:bg-[#eaf1e5]">Clear all</button>}
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {[0, 1, 2].map(item => <div key={item} className="h-[390px] animate-pulse rounded-2xl border border-[#e2e5da] bg-[#fffdf8]" />)}
                    </div>
                ) : loadError ? (
                    <div className="rounded-2xl border border-[#ead9ab] bg-[#fff8e5] p-6 text-center">
                        <h2 className="text-lg font-extrabold text-[#533f1d]">Equipment did not load</h2>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#765f35]">{loadError}</p>
                        <button type="button" onClick={() => setRetryKey(key => key + 1)} className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#28613e] px-5 font-bold text-white hover:bg-[#1f4d31]">Try again</button>
                    </div>
                ) : filteredEquipment.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {filteredEquipment.map(equipment => <EquipmentCard key={equipment.id} equipment={equipment} />)}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-[#e2e5da] bg-[#fffdf8] px-5 py-12 text-center shadow-sm sm:py-16">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf3e8] text-[#28613e]"><Tractor aria-hidden="true" size={29} /></span>
                        <h2 className="mt-4 text-xl font-black text-[#273a2c]">No machines match those details</h2>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#687466]">Try a different machine name, village or price range. You can also clear the filters to see all listings.</p>
                        <button type="button" onClick={clearFilters} className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-[#28613e] px-5 font-extrabold text-white hover:bg-[#1f4d31] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b6d1aa]">Show all equipment</button>
                    </div>
                )}
            </section>
        </div>
    );
};

export default BrowseEquipment;
