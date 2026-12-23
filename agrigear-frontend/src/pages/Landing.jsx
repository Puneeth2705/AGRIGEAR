import React, { useState, useEffect, useRef } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import CountUp from 'react-countup';
import {
    Tractor, ShieldCheck, Banknote, Clock, ArrowRight,
    Leaf, Users, CheckCircle2, Lock, ChevronRight, FileCheck
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Logo from '../components/Logo';
import Footer from '../components/Footer';

const FadeInSection = ({ children, delay = 0, className = '' }) => {
    const [ref, inView] = useInView({
        triggerOnce: true,
        threshold: 0.1,
    });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.8, delay, ease: [0.34, 1.56, 0.64, 1] }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

export default function Landing() {
    const { user, loading } = useAuth();
    const [scrolled, setScrolled] = useState(false);
    const showcaseRef = useRef(null);

    const scrollShowcase = (direction) => {
        const rail = showcaseRef.current;
        const firstCard = rail?.querySelector('[data-showcase-card]');
        if (!rail || !firstCard) return;

        const gap = Number.parseFloat(window.getComputedStyle(rail).columnGap) || 0;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        rail.scrollBy({
            left: direction * (firstCard.getBoundingClientRect().width + gap),
            behavior: reducedMotion ? 'auto' : 'smooth'
        });
    };

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-nature-600"></div>
            </div>
        );
    }

    if (user) {
        if (user.role === 'farmer') return <Navigate to="/farmer" />;
        if (user.role === 'owner') return <Navigate to="/owner" />;
        if (user.role === 'admin') return <Navigate to="/admin" />;
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] font-sans selection:bg-nature-200 selection:text-nature-900 overflow-x-hidden">
            <nav className="fixed inset-x-0 top-0 z-50 px-2 pt-2 transition-all duration-500 sm:px-3 sm:pt-3">
                <div className={`max-w-7xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 rounded-2xl transition-all duration-500 ${scrolled ? 'bg-white/90 shadow-ag-md py-2 sm:py-3 backdrop-blur-md border border-white/20' : 'bg-transparent py-2 sm:py-4'}`}>
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 group cursor-pointer">
                            <Logo
                                theme={scrolled ? 'light' : 'dark'}
                                iconClassName="h-10 min-[400px]:h-12 sm:h-16 md:h-20 w-auto group-hover:scale-105 drop-shadow-md object-contain transition-all duration-500"
                                textClassName={`text-lg min-[400px]:text-xl sm:text-2xl md:text-3xl transition-colors duration-500 ${!scrolled ? 'drop-shadow-md' : ''}`}
                            />
                        </div>
                        <div className={`hidden md:flex items-center gap-8 ${scrolled ? 'text-gray-600' : 'text-white/90 drop-shadow-md'}`}>
                            <a href="#features" className={`hover:text-nature-400 font-semibold transition-colors`}>Features</a>
                            <a href="#showcase" className={`hover:text-nature-400 font-semibold transition-colors`}>Equipment</a>
                            <a href="#how-it-works" className={`hover:text-nature-400 font-semibold transition-colors`}>How it Works</a>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                            <Link
                                to="/login"
                                className={`inline-flex min-h-11 items-center justify-center whitespace-nowrap px-2 text-xs font-semibold transition-colors hover:text-nature-400 sm:min-h-0 sm:px-0 sm:text-sm ${scrolled ? 'text-gray-700' : 'text-white drop-shadow-md'}`}
                            >
                                Sign In
                            </Link>
                            <Link
                                to="/register"
                                className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full bg-nature-600 px-3 py-2.5 text-xs font-semibold text-white shadow-lg shadow-nature-600/30 transition-all hover:-translate-y-0.5 hover:bg-nature-500 hover:shadow-nature-500/40 min-[400px]:px-3.5 sm:min-h-0 sm:px-6 sm:py-2.5 sm:text-sm"
                            >
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            <section className="ag-original-hero relative flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 w-full h-full z-0 pointer-events-none bg-nature-950">
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent z-20" />
                    <img
                        className="absolute inset-0 w-full h-full z-10"
                        style={{ objectFit: "cover", objectPosition: "center", opacity: 0.85 }}
                        crossOrigin="anonymous"
                        src="https://images.pexels.com/photos/2165688/pexels-photo-2165688.jpeg?auto=compress&cs=tinysrgb&w=2560&h=1440&dpr=1"
                        srcSet="https://images.pexels.com/photos/2165688/pexels-photo-2165688.jpeg?auto=compress&cs=tinysrgb&w=640&h=360&dpr=1 640w, https://images.pexels.com/photos/2165688/pexels-photo-2165688.jpeg?auto=compress&cs=tinysrgb&w=960&h=540&dpr=1 960w, https://images.pexels.com/photos/2165688/pexels-photo-2165688.jpeg?auto=compress&cs=tinysrgb&w=1280&h=720&dpr=1 1280w, https://images.pexels.com/photos/2165688/pexels-photo-2165688.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=1 1920w, https://images.pexels.com/photos/2165688/pexels-photo-2165688.jpeg?auto=compress&cs=tinysrgb&w=2560&h=1440&dpr=1 2560w"
                        sizes="100vw"
                        fetchPriority="high"
                        decoding="async"
                        alt="Lush Green Agricultural Field"
                    />
                </div>

                <div className="absolute inset-0 z-10 pointer-events-none opacity-40 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] animate-pulse" />

                <div className="relative z-20 mx-auto mt-0 w-full max-w-7xl px-4 text-center sm:px-6 sm:mt-8 md:mt-4 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-xl text-white font-medium mb-6"
                    >
                        <span className="flex h-2 w-2 rounded-full bg-nature-400 animate-pulse"></span>
                        Trusted by 15,000+ Indian Farmers
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="text-3xl min-[380px]:text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tight mb-4 leading-[1.1] drop-shadow-2xl"
                    >
                        Powering the Future <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500">
                            of Farming
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.4 }}
                        className="mx-auto mb-6 max-w-3xl px-1 text-base font-light leading-relaxed text-gray-100 drop-shadow-md sm:mb-8 sm:px-0 sm:text-lg md:text-xl"
                    >
                        Rent Verified Farming Equipment. Secure. Reliable. Efficient. <br className="hidden md:block" />
                        Scale your yields without the heavy investment.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.6 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-5"
                    >
                        <Link to="/register" className="w-full sm:w-auto bg-nature-600 hover:bg-nature-500 text-white rounded-full px-8 py-4 text-lg shadow-[0_0_40px_-10px_rgba(22,163,74,0.6)] font-bold flex items-center justify-center gap-2 group transition-all hover:-translate-y-1 hover:shadow-[0_0_40px_-5px_rgba(22,163,74,0.8)] border border-nature-500/50 relative overflow-hidden">
                            <span className="relative z-10 flex items-center gap-2">Get Started as Farmer <ArrowRight className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" /></span>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                        </Link>
                        <Link to="/register" className="w-full sm:w-auto bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/30 rounded-full px-8 py-4 text-lg font-bold shadow-xl transition-all hover:-translate-y-1 flex justify-center group">
                            <span className="group-hover:text-yellow-400 transition-colors">List Your Equipment</span>
                        </Link>
                    </motion.div>
                </div>

            </section>

            <section id="features" className="relative z-20 -mt-8 py-20 sm:-mt-10 sm:py-24 lg:py-32">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <FadeInSection className="text-center max-w-3xl mx-auto mb-12 sm:mb-20">
                        <h2 className="text-sm font-bold tracking-widest text-nature-600 uppercase mb-3">Enterprise Grade</h2>
                        <h3 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">Everything you need to grow your farm</h3>
                        <p className="text-base sm:text-xl text-gray-600">We've built a platform that puts the needs of modern farmers first, ensuring reliability, affordability, and absolute ease of use.</p>
                    </FadeInSection>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            { icon: ShieldCheck, color: 'text-blue-500', bg: 'bg-blue-500/10', accent: 'from-blue-200', title: 'Verified Equipment Listings', desc: 'Every owner and piece of equipment is verified through strict KYC. Quality assurance protocols guaranteed.' },
                            { icon: Lock, color: 'text-emerald-500', bg: 'bg-emerald-500/10', accent: 'from-emerald-200', title: 'Secure Encrypted Documents', desc: 'Safeguard your files with advanced encryption for maximum data protection.' },
                            { icon: Tractor, color: 'text-amber-500', bg: 'bg-amber-500/10', accent: 'from-amber-200', title: 'Location-Based Search', desc: 'Find equipment precisely sorted by distance from your farm. Save absolutely on transport costs.' },
                            { icon: Banknote, color: 'text-nature-600', bg: 'bg-nature-600/10', accent: 'from-nature-200', title: 'Transparent Pricing', desc: 'No haggling, no hidden fees. See upfront pricing to plan your budget perfectly.' },
                            { icon: FileCheck, color: 'text-purple-500', bg: 'bg-purple-500/10', accent: 'from-purple-200', title: 'Admin Approval System', desc: 'Rigorous manual checking ensures that only functional, high-quality gear makes it to the platform.' },
                            { icon: Clock, color: 'text-rose-500', bg: 'bg-rose-500/10', accent: 'from-rose-200', title: 'Real-Time Availability', desc: 'Live calendars let you book equipment instantly based on the owners real-time schedule.' }
                        ].map((Feature, i) => (
                            <FadeInSection key={i} delay={i * 0.1}>
                                <motion.div
                                    whileHover={{ y: -8, scale: 1.02 }}
                                    className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-6 sm:p-10 border border-gray-100/60 shadow-ag-md hover:shadow-ag-xl transition-shadow h-full relative overflow-hidden group"
                                >
                                    <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${Feature.accent} to-transparent opacity-20 rounded-bl-full -z-10 transition-transform group-hover:scale-150`} />

                                    <div className={`h-14 w-14 sm:h-16 sm:w-16 rounded-2xl ${Feature.bg} ${Feature.color} flex items-center justify-center mb-6 sm:mb-8 shadow-inner`}>
                                        <Feature.icon className="h-7 w-7 sm:h-8 sm:w-8" />
                                    </div>
                                    <h4 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">{Feature.title}</h4>
                                    <p className="text-gray-600 leading-relaxed text-base sm:text-lg">{Feature.desc}</p>
                                </motion.div>
                            </FadeInSection>
                        ))}
                    </div>
                </div>
            </section>

            <section id="showcase" className="relative overflow-hidden bg-gray-900 py-16 sm:py-20 lg:py-24">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1592982537447-6f2ccaff9a7c?auto=format&fit=crop&q=80&w=1200')] opacity-10 bg-cover bg-center"></div>
                <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-gray-900 to-transparent"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-16 relative z-10">
                    <FadeInSection>
                        <h2 className="text-sm font-bold tracking-widest text-yellow-400 uppercase mb-3">Premium Fleet</h2>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <h3 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">Explore the Equipment</h3>
                            <div className="flex gap-2 self-start sm:self-auto">
                                <button
                                    type="button"
                                    aria-label="Show previous equipment"
                                    onClick={() => scrollShowcase(-1)}
                                    className="group inline-flex h-12 w-12 items-center justify-center rounded-full bg-gray-800 text-gray-200 transition-colors hover:bg-gray-700 active:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                >
                                    <ChevronRight className="h-6 w-6 rotate-180 transition-colors duration-150 group-hover:text-amber-300 group-active:text-amber-400 group-focus-visible:text-amber-300" />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Show next equipment"
                                    onClick={() => scrollShowcase(1)}
                                    className="group inline-flex h-12 w-12 items-center justify-center rounded-full bg-nature-600 text-white transition-colors hover:bg-nature-500 active:bg-nature-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                >
                                    <ChevronRight className="h-6 w-6 transition-colors duration-150 group-hover:text-amber-200 group-active:text-amber-300 group-focus-visible:text-amber-200" />
                                </button>
                            </div>
                        </div>
                    </FadeInSection>
                </div>

                <div ref={showcaseRef} className="flex gap-8 overflow-x-auto hide-scrollbar px-4 sm:px-6 lg:px-8 pb-16 pt-4 snap-x snap-mandatory relative z-10 w-full" style={{ scrollPaddingLeft: 'max(1rem, calc((100% - 80rem) / 2))' }}>

                    <div className="w-[max(0px,calc((100vw-80rem)/2))] shrink-0 hidden xl:block" />

                    {[
                        { title: 'Tractors', img: '/tractor.png', desc: 'Ranging from 20HP to 100+HP for all field sizes.' },
                        { title: 'Harvesters', img: '/harvester.png', desc: 'State-of-the-art combine harvesters for maximum yield.' },
                        { title: 'Seeders', img: '/seeder.png', desc: 'Precision planting equipment for perfect spacing.' },
                        { title: 'Sprayers', img: '/sprayer.png', desc: 'Boom sprayers and drone technology available.' },
                        { title: 'Rotavators', img: '/rotavator.png', desc: 'Heavy duty tillage equipment to prep your soil.' }
                    ].map((item, i) => (
                        <div key={i} data-showcase-card className="shrink-0 w-[85vw] sm:w-[400px] snap-center group perspective-1000">
                            <motion.div
                                whileHover={{ scale: 0.98, rotateY: 5 }}
                                className="relative h-[380px] overflow-hidden rounded-[2rem] shadow-2xl preserve-3d cursor-pointer sm:h-[440px] sm:rounded-[2.5rem] lg:h-[500px]"
                            >
                                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent z-10 opacity-80 group-hover:opacity-90 transition-opacity"></div>
                                <img
                                    src={item.img}
                                    alt={item.title}
                                    loading="lazy"
                                    decoding="async"
                                    className="absolute inset-0 w-full h-full object-cover scale-110 group-hover:scale-125 transition-transform duration-1000"
                                    style={{ transformOrigin: 'center center' }}
                                />
                                <div className="absolute bottom-0 inset-x-0 p-5 z-20 transition-transform duration-500 sm:p-8 sm:translate-y-4 sm:group-hover:translate-y-0">
                                    <h4 className="text-3xl font-bold text-white mb-2">{item.title}</h4>
                                    <p className="text-sm leading-relaxed text-gray-200 opacity-100 transition-opacity duration-500 delay-100 sm:text-base sm:opacity-0 sm:group-hover:opacity-100">{item.desc}</p>
                                </div>
                                <div className="absolute top-6 right-6 z-20 bg-white/20 backdrop-blur-md p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <ArrowRight className="h-6 w-6 text-white -rotate-45" />
                                </div>
                            </motion.div>
                        </div>
                    ))}
                    <div className="w-[1rem] shrink-0" />
                </div>
            </section>

            <section id="how-it-works" className="relative overflow-hidden bg-earth-50 py-20 sm:py-24 lg:py-32">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <FadeInSection className="text-center mb-12 sm:mb-20">
                        <h2 className="text-sm font-bold tracking-widest text-nature-600 uppercase mb-3">Simple Process</h2>
                        <h3 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">How AgriGear Works</h3>
                        <p className="text-base sm:text-xl text-gray-600 max-w-2xl mx-auto">Connecting farmers with equipment owners seamlessly through a unified, secure platform.</p>
                    </FadeInSection>

                    <div className="grid md:grid-cols-2 gap-16 lg:gap-24 relative">
                        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-gray-300 to-transparent -translate-x-1/2"></div>

                        <div className="space-y-8 sm:space-y-12">
                            <div className="text-center md:text-right md:pr-12">
                                <div className="inline-flex items-center justify-center p-4 bg-nature-100 rounded-full mb-6">
                                    <UserAvatar icon={<Leaf className="h-8 w-8 text-nature-600" />} />
                                </div>
                                <h4 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">For Farmers</h4>
                                <p className="text-gray-500">Rent equipment efficiently</p>
                            </div>

                            {[
                                { step: '1', title: 'Register & Verify', desc: 'Sign up securely using Aadhar for instant verification.' },
                                { step: '2', title: 'Browse Equipment', desc: 'Find machinery based on your location and crop requirements.' },
                                { step: '3', title: 'Book Securely', desc: 'Secure the dates and make a partial or full encrypted payment.' },
                                { step: '4', title: 'Use & Return', desc: 'Receive equipment, complete the job, and return it safely.' }
                            ].map((item, i) => (
                                <FadeInSection key={i} delay={i * 0.1} className="relative group">
                                    <div className="md:flex items-center justify-end gap-8 text-center md:text-right">
                                        <div className="order-2 md:order-1 flex-1 md:pr-8">
                                            <h5 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h5>
                                            <p className="text-gray-600">{item.desc}</p>
                                        </div>
                                        <div className="order-1 md:order-2 mx-auto md:mx-0 w-16 h-16 rounded-full bg-white shadow-lg border-2 border-nature-100 flex items-center justify-center text-2xl font-black text-nature-600 group-hover:bg-nature-600 group-hover:text-white transition-all duration-300 z-10 relative mb-4 md:mb-0">
                                            {item.step}
                                        </div>
                                    </div>
                                </FadeInSection>
                            ))}
                        </div>

                        <div className="space-y-8 sm:space-y-12 mt-12 sm:mt-16 md:mt-0">
                            <div className="text-center md:text-left md:pl-12">
                                <div className="inline-flex items-center justify-center p-4 bg-amber-100 rounded-full mb-6">
                                    <UserAvatar icon={<Tractor className="h-8 w-8 text-amber-600" />} />
                                </div>
                                <h4 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">For Owners</h4>
                                <p className="text-gray-500">Monetize idle machinery</p>
                            </div>

                            {[
                                { step: '1', title: 'Add Equipment', desc: 'List your machines with photos, specs, and pricing.' },
                                { step: '2', title: 'Get Admin Approval', desc: 'Our team verifies the listing to maintain quality standards.' },
                                { step: '3', title: 'Accept Requests', desc: 'Review renting requests from verified local farmers.' },
                                { step: '4', title: 'Earn Revenue', desc: 'Get paid securely upon successful handover of equipment.' }
                            ].map((item, i) => (
                                <FadeInSection key={i} delay={i * 0.1 + 0.2} className="relative group">
                                    <div className="md:flex items-center justify-start gap-8 text-center md:text-left">
                                        <div className="mx-auto md:mx-0 w-16 h-16 rounded-full bg-white shadow-lg border-2 border-amber-100 flex items-center justify-center text-2xl font-black text-amber-500 group-hover:bg-amber-500 group-hover:text-white transition-all duration-300 z-10 relative mb-4 md:mb-0">
                                            {item.step}
                                        </div>
                                        <div className="flex-1 md:pl-8">
                                            <h5 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h5>
                                            <p className="text-gray-600">{item.desc}</p>
                                        </div>
                                    </div>
                                </FadeInSection>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="relative overflow-hidden bg-nature-900 py-16 text-white sm:py-20 lg:py-24">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-nature-950/80 to-transparent"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4 lg:gap-12">
                        {[
                            { icon: Tractor, value: 5420, suffix: '+', label: 'Equipments Listed' },
                            { icon: Users, value: 15800, suffix: '+', label: 'Registered Farmers' },
                            { icon: Banknote, value: 25, suffix: 'Cr+', label: 'Value Generated (₹)' },
                            { icon: CheckCircle2, value: 42000, suffix: '+', label: 'Successful Rentals' },
                        ].map((stat, i) => {
                            const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.5 });
                            return (
                                <div key={i} ref={ref} className="flex min-w-0 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-3 text-center backdrop-blur-sm sm:rounded-3xl sm:p-6">
                                    <stat.icon className="mb-3 h-7 w-7 text-yellow-400 opacity-80 sm:mb-4 sm:h-10 sm:w-10" />
                                    <div className="mb-2 flex items-baseline text-2xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                                        {inView ? (
                                            <CountUp end={stat.value} duration={2.5} separator="," useEasing />
                                        ) : '0'}
                                        <span className="text-yellow-400">{stat.suffix}</span>
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-nature-200 sm:text-xs sm:tracking-widest">{stat.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="bg-white py-16 sm:py-20 lg:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:flex items-center gap-16">
                        <div className="lg:w-1/2 mb-12 lg:mb-0">
                            <FadeInSection>
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-700 font-bold text-sm uppercase tracking-widest mb-6">
                                    <ShieldCheck className="h-5 w-5" /> Enterprise Security
                                </div>
                                <h3 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">Your data and money, safe as a vault.</h3>
                                <p className="text-base sm:text-lg text-gray-600 mb-8 leading-relaxed">
                                    We employ bank-grade security protocols across the entire platform. Every user, listing, and transaction is monitored by our admin systems to ensure a 100% fraud-free environment.
                                </p>

                                <ul className="space-y-4">
                                    {[
                                        'Aadhar-based Document Verification',
                                        'End-to-End Encrypted Communications',
                                        'Gateway-secured Payment Processing',
                                        '24/7 Admin Monitoring System'
                                    ].map((text, i) => (
                                        <li key={i} className="flex items-center gap-3 text-gray-800 font-semibold">
                                            <div className="bg-green-100 p-1 rounded-full"><CheckCircle2 className="h-5 w-5 text-green-600" /></div>
                                            {text}
                                        </li>
                                    ))}
                                </ul>
                            </FadeInSection>
                        </div>
                        <div className="lg:w-1/2">
                            <FadeInSection delay={0.2} className="relative">
                                <div className="relative w-full max-w-md mx-auto aspect-square flex items-center justify-center">
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                        className="absolute inset-0 rounded-full border-2 border-dashed border-blue-200"
                                    />
                                    <motion.div
                                        animate={{ rotate: -360 }}
                                        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                        className="absolute inset-[15%] rounded-full border border-blue-300 opacity-50"
                                    />
                                    <div className="absolute inset-[25%] bg-blue-50 rounded-full shadow-inner flex items-center justify-center">
                                        <motion.div
                                            animate={{ scale: [1, 1.05, 1] }}
                                            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                        >
                                            <ShieldCheck className="w-32 h-32 text-blue-500 drop-shadow-xl" />
                                        </motion.div>
                                    </div>

                                    <div className="absolute top-0 right-10 bg-white p-4 rounded-2xl shadow-xl animate-ag-float">
                                        <Lock className="h-8 w-8 text-emerald-500" />
                                    </div>
                                    <div className="absolute bottom-10 left-0 bg-white p-4 rounded-2xl shadow-xl animate-ag-float" style={{ animationDelay: '1s' }}>
                                        <FileCheck className="h-8 w-8 text-purple-500" />
                                    </div>
                                </div>
                            </FadeInSection>
                        </div>
                    </div>
                </div>
            </section>

            <section className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <FadeInSection>
                        <div className="animate-gradient-wave relative overflow-hidden rounded-[2rem] border border-white/20 bg-gradient-to-br from-nature-700 via-emerald-600 to-green-800 p-6 text-center shadow-2xl shadow-nature-600/40 sm:rounded-[2.5rem] sm:p-10 md:rounded-[3rem] md:p-16 lg:p-24">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/microbial-mat.png')] opacity-10 mix-blend-overlay"></div>

                            <div className="relative z-10">
                                <h2 className="mb-5 text-3xl font-black tracking-tight text-white drop-shadow-md sm:mb-6 sm:text-4xl md:text-5xl lg:text-6xl">
                                    Start Your Smart Farming <br className="hidden md:block" /> Journey Today
                                </h2>
                                <p className="mx-auto mb-8 max-w-2xl text-base font-medium text-emerald-50 opacity-90 sm:mb-10 sm:text-lg md:text-xl">
                                    Join the billion-dollar AgriTech revolution. High yields await.
                                </p>
                                <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-6">
                                    <Link to="/register" className="rounded-full bg-white px-6 py-4 text-base font-bold text-nature-900 shadow-xl transition-transform hover:-translate-y-1 hover:bg-yellow-50 hover:shadow-2xl sm:px-10 sm:py-5 sm:text-xl">
                                        Join as Farmer
                                    </Link>
                                    <Link to="/register" className="rounded-full border border-white/30 bg-black/20 px-6 py-4 text-base font-bold text-white backdrop-blur-md transition-all hover:-translate-y-1 hover:bg-black/30 hover:shadow-xl sm:px-10 sm:py-5 sm:text-xl">
                                        Become an Owner
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </FadeInSection>
                </div>
            </section>

            <Footer />
        </div>
    );
}

const UserAvatar = ({ icon }) => (
    <div className="bg-white rounded-full p-2 shadow-sm">
        {icon}
    </div>
);
