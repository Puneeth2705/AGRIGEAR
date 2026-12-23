import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import axios from 'axios';
import {
    MapPin, IndianRupee, Star, ShieldCheck, ChevronLeft, ChevronRight,
    Calendar, Clock, Phone, Navigation, Info, AlertTriangle
} from 'lucide-react';

const EquipmentDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [eq, setEq] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [startTime, setStartTime] = useState('08:00');
    const [rentalHours, setRentalHours] = useState(1);
    const [rentalType, setRentalType] = useState('day');
    const [bookingLoading, setBookingLoading] = useState(false);
    const [includeOperator, setIncludeOperator] = useState(false);

    useEffect(() => {
        const fetchEquipment = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/equipment/${id}`);
                const data = res.data;
                const formatted = {
                    ...data,
                    pricePerHour: data.price_per_hour,
                    pricePerDay: data.price_per_day,
                    images: data.photos && data.photos.length > 0 ? data.photos.map(p => `/api/admin/equipment_files/${p.replace(/\\/g, '/').split('/').pop()}`) : ['https://images.unsplash.com/photo-1592982537447-6f2ccaff9a7c?auto=format&fit=crop&q=80&w=1200']
                };
                setEq(formatted);
            } catch (err) {
                setError(err.response?.data?.error || 'Failed to load equipment details');
            } finally {
                setLoading(false);
            }
        };
        fetchEquipment();
    }, [id]);

    const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % eq.images.length);
    const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + eq.images.length) % eq.images.length);

    const getDurationInfo = () => {
        const hasOperatorOption = eq?.has_operator;
        const operatorRate = hasOperatorOption ? (rentalType === 'hour' ? (eq.operator_price_per_hour || 0) : (eq.operator_price_per_day || 0)) : 0;

        if (rentalType === 'hour') {
            const baseTotal = rentalHours * eq.pricePerHour;
            const operatorTotal = includeOperator ? (rentalHours * operatorRate) : 0;
            return { hours: rentalHours, days: 0, base: baseTotal, operator: operatorTotal, total: baseTotal + operatorTotal };
        } else {
            if (!startDate || !endDate) return { hours: 0, days: 0, base: 0, operator: 0, total: 0 };
            const start = new Date(startDate);
            const end = new Date(endDate);
            const diffTime = end - start;
            if (diffTime < 0) return { hours: 0, days: 0, base: 0, operator: 0, total: 0 };
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            const baseTotal = diffDays * eq.pricePerDay;
            const operatorTotal = includeOperator ? (diffDays * operatorRate) : 0;
            return { hours: 0, days: diffDays, base: baseTotal, operator: operatorTotal, total: baseTotal + operatorTotal };
        }
    };

    const handleBooking = async () => {
        if (rentalType === 'hour') {
            if (!startDate) return alert('Please select a date');
            if (!startTime) return alert('Please select a start time');
            if (rentalHours < 1) return alert('Minimum 1 hour rental');
        } else {
            if (!startDate || !endDate) return alert('Please select start and end dates');
            if (new Date(endDate) < new Date(startDate)) return alert('End date must be after start date');
        }

        setBookingLoading(true);
        try {
            let startObj, endObj;
            if (rentalType === 'hour') {
                startObj = new Date(`${startDate}T${startTime}:00`);
                endObj = new Date(startObj.getTime() + rentalHours * 60 * 60 * 1000);
            } else {
                startObj = new Date(`${startDate}T08:00:00`);
                const endDateObj = new Date(endDate);
                endDateObj.setHours(17, 0, 0); 
                endObj = endDateObj;
            }

            const info = getDurationInfo();

            await axios.post('/api/booking/create', {
                equipment_id: eq.id,
                start_time: startObj.toISOString(),
                end_time: endObj.toISOString(),
                rental_type: rentalType,
                rental_days: info.days,
                rental_hours: rentalType === 'hour' ? rentalHours : 0,
                include_operator: includeOperator
            });

            alert('Booking requested successfully! Waiting for owner approval.');
            navigate('/farmer/active-rentals');
        } catch (err) {
            alert(err.response?.data?.error || 'Booking failed');
        } finally {
            setBookingLoading(false);
        }
    };

    const isVerified = user?.verification_status === 'approved';

    if (loading) {
        return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-nature-600"></div></div>;
    }

    if (error || !eq) {
        return <div className="text-center py-20 text-red-500 font-bold">{error || "Equipment not found"}</div>;
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6">

            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-500 hover:text-gray-900 font-bold transition-colors mb-2"
            >
                <ChevronLeft size={20} /> Back to Browse
            </button>

            <div className="flex flex-col lg:flex-row gap-8">

                <div className="flex-1 space-y-8">

                    <div className="bg-white p-2 sm:p-3 rounded-3xl shadow-sm border border-gray-100">
                        <div className="relative h-64 sm:h-96 w-full rounded-2xl overflow-hidden bg-gray-100 group">
                            <img
                                src={eq.images[currentImageIndex]}
                                alt={`${eq.name} view ${currentImageIndex + 1}`}
                                className="w-full h-full object-cover transition-transform duration-500"
                            />

                            <div className="absolute top-4 left-4">
                                <span className="bg-white/95 backdrop-blur-sm text-nature-800 px-4 py-1.5 rounded-full text-xs font-bold shadow-sm uppercase tracking-wider">
                                    {eq.category}
                                </span>
                            </div>

                            <button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 hover:bg-white rounded-full flex items-center justify-center text-gray-800 shadow-md opacity-0 group-hover:opacity-100 transition-all focus:outline-none">
                                <ChevronLeft size={24} />
                            </button>
                            <button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 hover:bg-white rounded-full flex items-center justify-center text-gray-800 shadow-md opacity-0 group-hover:opacity-100 transition-all focus:outline-none">
                                <ChevronRight size={24} />
                            </button>

                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                                {eq.images.map((_, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setCurrentImageIndex(idx)}
                                        className={`w-2.5 h-2.5 rounded-full transition-all shadow-sm ${currentImageIndex === idx ? 'bg-white w-6' : 'bg-white/60 hover:bg-white/80'}`}
                                        aria-label={`Go to slide ${idx + 1}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                        <h1 className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">{eq.name || eq.model_name}</h1>
                        <div className="flex items-center text-gray-500 text-sm mb-6 pb-6 border-b border-gray-100">
                            <MapPin size={18} className="mr-1.5 text-gray-400" />
                            <span className="font-medium">{eq.location}</span>
                        </div>

                        <div className="space-y-8">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                                    <Info size={20} className="text-nature-600" /> Description
                                </h3>
                                <p className="text-gray-600 leading-relaxed font-medium">{eq.description}</p>
                            </div>

                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Key Features</h3>
                                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {eq.features.map((feature, idx) => (
                                        <li key={idx} className="flex items-center gap-3 text-gray-700 bg-gray-50 px-4 py-3 rounded-xl text-sm font-semibold border border-gray-100">
                                            <ShieldCheck size={18} className="text-nature-600 flex-shrink-0" /> {feature}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-8">

                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-5">Owner Profile</h3>
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-gradient-to-br from-nature-100 to-nature-200 rounded-full flex items-center justify-center text-nature-700 font-bold text-2xl border-4 border-white shadow-sm ring-1 ring-gray-100">
                                    {eq.owner.name.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="font-extrabold text-gray-900 text-lg">{eq.owner.name}</h4>
                                    <div className="flex items-center gap-1.5 text-sm font-bold mt-1">
                                        <div className="flex text-yellow-500 items-center">
                                            <Star size={16} className="fill-current mr-1" />
                                            <span>{eq.owner.rating}</span>
                                        </div>
                                        <span className="text-gray-300">|</span>
                                        <span className="text-gray-500">{eq.owner.rentalsCompleted} rentals</span>
                                    </div>
                                    <p className="text-xs text-nature-600 font-bold mt-1.5 bg-nature-50 inline-block px-2 py-0.5 rounded-md">Verified since {eq.owner.memberSince}</p>
                                </div>
                            </div>

                            <div className="mt-6 bg-nature-50 border border-nature-100 p-4 rounded-2xl flex items-center justify-between shadow-sm">
                                <div className="flex items-center gap-3 text-nature-800">
                                    <div className="bg-white p-2 rounded-lg shadow-sm">
                                        <Phone size={20} className="text-nature-600" />
                                    </div>
                                    <span className="font-extrabold tracking-wide">{eq.owner.phone}</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-5">Pickup Location</h3>
                            <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 h-full flex flex-col justify-between">
                                <div className="flex gap-3 mb-4">
                                    <MapPin size={24} className="text-nature-600 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm text-gray-700 font-bold leading-relaxed">{eq.location}</p>
                                </div>
                                <a
                                    href={`https://maps.google.com/?q=${encodeURIComponent(eq.location)}`}
                                    target="_blank" rel="noreferrer"
                                    className="w-full py-3 bg-white border border-gray-200 text-gray-800 text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 shadow-sm mt-auto"
                                >
                                    <Navigation size={18} className="text-blue-500" /> Open in Google Maps
                                </a>
                            </div>
                        </div>

                    </div>
                </div>

                <div className="lg:w-[420px] flex-shrink-0">
                    <div className="bg-white rounded-3xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100 p-6 sm:p-8 sticky top-24">

                        <div className="pb-6 border-b border-gray-100 mb-6">
                            <h2 className="text-2xl font-extrabold text-gray-900 mb-5 text-center">Book Equipment</h2>

                            <div className="flex gap-2 p-1.5 bg-gray-100 rounded-xl mb-6">
                                <button
                                    onClick={() => setRentalType('hour')}
                                    className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${rentalType === 'hour' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Hourly (₹{eq.pricePerHour}/hr)
                                </button>
                                <button
                                    onClick={() => setRentalType('day')}
                                    className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${rentalType === 'day' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Daily (₹{eq.pricePerDay}/day)
                                </button>
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">{rentalType === 'day' ? 'Start Date' : 'Rental Date'}</label>
                                    <div className="relative">
                                        <Calendar size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="date"
                                            value={startDate} onChange={e => setStartDate(e.target.value)}
                                            min={new Date().toISOString().split('T')[0]}
                                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>

                                {rentalType === 'hour' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Start Time</label>
                                            <div className="relative">
                                                <Clock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                                <input
                                                    type="time"
                                                    value={startTime} onChange={e => setStartTime(e.target.value)}
                                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Number of Hours</label>
                                            <div className="flex items-center gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => setRentalHours(h => Math.max(1, h - 1))}
                                                    className="w-11 h-11 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xl flex items-center justify-center transition-colors border border-gray-200"
                                                >−</button>
                                                <div className="flex-1 text-center">
                                                    <span className="text-3xl font-black text-gray-900">{rentalHours}</span>
                                                    <span className="text-sm font-bold text-gray-500 ml-1.5">hr{rentalHours > 1 ? 's' : ''}</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setRentalHours(h => Math.min(12, h + 1))}
                                                    className="w-11 h-11 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xl flex items-center justify-center transition-colors border border-gray-200"
                                                >+</button>
                                            </div>
                                            <p className="text-[11px] text-gray-400 font-medium mt-2 text-center">Max 12 hours per booking</p>
                                        </div>
                                    </>
                                )}

                                {rentalType === 'day' && (
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">End Date</label>
                                        <div className="relative">
                                            <Calendar size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="date"
                                                value={endDate} onChange={e => setEndDate(e.target.value)}
                                                min={startDate || new Date().toISOString().split('T')[0]}
                                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                )}

                                {eq.has_operator && (
                                    <div className="bg-nature-50/60 border border-nature-100 rounded-xl p-3.5 mt-3 select-none transition-all active:scale-98">
                                        <label className="flex items-start gap-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={includeOperator}
                                                onChange={(e) => setIncludeOperator(e.target.checked)}
                                                className="w-5 h-5 mt-0.5 rounded text-nature-600 focus:ring-nature-500/20 border-gray-300 cursor-pointer"
                                            />
                                            <div>
                                                <span className="text-sm font-extrabold text-gray-800">Book with Operator</span>
                                                <p className="text-xs text-gray-500 font-bold mt-1">
                                                    Add skilled operator for an extra <span className="text-nature-700">₹{rentalType === 'day' ? eq.operator_price_per_day : eq.operator_price_per_hour}/{rentalType === 'day' ? 'day' : 'hour'}</span>
                                                </p>
                                            </div>
                                        </label>
                                    </div>
                                )}
                            </div>
                        </div>

                        {(() => {
                            const info = getDurationInfo(); return (
                                <div className="bg-[#F8FAFC] rounded-2xl p-5 mb-6 border border-gray-100">
                                    <h3 className="text-sm font-extrabold text-gray-900 mb-3 border-b border-gray-200 pb-3">Booking Summary</h3>
                                    <div className="space-y-3 mb-4 mt-4">
                                        <div className="flex justify-between text-sm text-gray-600 font-medium">
                                            <span>Equipment Rate</span>
                                            <span className="font-bold text-gray-900">₹{rentalType === 'day' ? eq.pricePerDay?.toLocaleString() : eq.pricePerHour?.toLocaleString()} / {rentalType === 'day' ? 'day (8hrs)' : 'hour'}</span>
                                        </div>
                                        <div className="flex justify-between text-sm text-gray-600 font-medium">
                                            <span>Duration</span>
                                            <span className="font-bold text-gray-900">
                                                {rentalType === 'hour'
                                                    ? `${rentalHours} hour${rentalHours > 1 ? 's' : ''}`
                                                    : info.days > 0 ? `${info.days} day${info.days > 1 ? 's' : ''}` : 'Select dates'
                                                }
                                            </span>
                                        </div>
                                        {info.total > 0 && (
                                            <div className="flex justify-between text-sm text-gray-600 font-medium">
                                                <span>Calculation</span>
                                                <span className="font-bold text-gray-900">
                                                    {rentalType === 'hour'
                                                        ? `${rentalHours} × ₹${eq.pricePerHour?.toLocaleString()}`
                                                        : `${info.days} × ₹${eq.pricePerDay?.toLocaleString()}`
                                                    }
                                                </span>
                                            </div>
                                        )}
                                        {includeOperator && info.operator > 0 && (
                                            <div className="flex justify-between text-sm text-nature-700 font-bold">
                                                <span>Operator Cost</span>
                                                <span>+ ₹{info.operator.toLocaleString()}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-sm text-gray-600 font-medium">
                                            <span>Platform Fee</span>
                                            <span className="font-bold text-gray-900 text-green-600">Free</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center pt-4 border-t border-gray-200 border-dashed">
                                        <span className="font-extrabold text-gray-900">Total Price</span>
                                        <span className="text-2xl font-black text-nature-700 flex items-center">
                                            <IndianRupee size={22} className="mr-0.5" />
                                            {info.total > 0 ? info.total.toLocaleString() : '0'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })()}

                        {!isVerified && (
                            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-5 flex items-start gap-3 shadow-sm">
                                <AlertTriangle size={20} className="text-orange-500 flex-shrink-0 mt-0.5" />
                                <p className="text-sm font-bold text-orange-800 leading-snug">
                                    You must be verified before booking equipment. {user?.verification_status === 'rejected' ? 'Your verification was rejected. Please re-upload your documents.' : 'Your account verification is pending admin approval.'}
                                </p>
                            </div>
                        )}

                        <button
                            disabled={!isVerified || bookingLoading}
                            onClick={handleBooking}
                            className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 ${isVerified && !bookingLoading
                                ? 'bg-nature-600 hover:bg-nature-700 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                }`}
                        >
                            {!isVerified ? 'Verification Pending' : bookingLoading ? 'Processing...' : 'Secure Booking'}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default EquipmentDetails;
