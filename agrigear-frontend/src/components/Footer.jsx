import React from 'react';
import { Heart, Mail } from 'lucide-react';
import Logo from './Logo';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-nature-950 text-nature-100 pt-12 pb-8 sm:pt-16 sm:pb-10 lg:pt-20 mt-auto relative overflow-hidden ag-footer border-t border-nature-900/50">
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-96 h-96 bg-amber-600 rounded-full blur-[120px] opacity-10 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-nature-500 rounded-full blur-[100px] opacity-10 pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12 lg:gap-8 mb-10 sm:mb-16">

                    <div className="col-span-1 md:col-span-12 lg:col-span-4">
                        <Link to="/" className="flex items-center gap-2 group w-fit mb-6">
                            <Logo iconClassName="h-12 sm:h-14 md:h-16 w-auto group-hover:scale-105 transition-transform" textClassName="text-2xl sm:text-3xl" theme="dark" />
                        </Link>
                        <p className="text-nature-300/80 mb-8 leading-relaxed text-sm lg:text-base max-w-sm">
                            Find, list and manage agricultural equipment rentals with AgriGear.
                        </p>
                    </div>

                    <div className="col-span-1 md:col-span-4 lg:col-span-2 lg:col-start-6">
                        <h3 className="text-sm font-bold text-amber-500 tracking-widest uppercase mb-6 w-fit">Platform</h3>
                        <ul className="space-y-3 sm:space-y-4">
                            <li><Link to="/#showcase" className="text-nature-300/90 hover:text-amber-400 inline-block transition-colors text-sm font-medium">Browse equipment</Link></li>
                            <li><Link to="/#how-it-works" className="text-nature-300/90 hover:text-amber-400 inline-block transition-colors text-sm font-medium">How it works</Link></li>
                            <li><Link to="/register" className="text-nature-300/90 hover:text-amber-400 inline-block transition-colors text-sm font-medium">Create an account</Link></li>
                        </ul>
                    </div>

                    <div className="col-span-1 md:col-span-4 lg:col-span-2">
                        <h3 className="text-sm font-bold text-amber-500 tracking-widest uppercase mb-6 w-fit">Support</h3>
                        <ul className="space-y-3 sm:space-y-4">
                            <li><Link to="/login" className="text-nature-300/90 hover:text-amber-400 inline-block transition-colors text-sm font-medium">Sign in</Link></li>
                            <li><a href="mailto:support@agrigear.in" className="text-nature-300/90 hover:text-amber-400 inline-block transition-colors text-sm font-medium">Contact support</a></li>
                        </ul>
                    </div>

                    <div className="col-span-1 md:col-span-4 lg:col-span-3">
                        <h3 className="text-sm font-bold text-amber-500 tracking-widest uppercase mb-6 w-fit">Contact</h3>
                        <ul className="space-y-3 sm:space-y-4">
                            <li className="flex items-center gap-3 text-sm text-nature-300/90 hover:text-white transition-colors">
                                <Mail className="w-5 h-5 text-amber-500 shrink-0" />
                                <a href="mailto:support@agrigear.in">support@agrigear.in</a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 border-t border-nature-800/60 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-nature-500/80 font-medium text-center md:text-left">
                        &copy; {new Date().getFullYear()} AgriGear Platform. All rights reserved.
                    </p>
                    <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-nature-900/50 border border-nature-800 text-sm text-nature-300 font-medium">
                        Crafted with <Heart size={14} className="text-red-500 animate-pulse fill-red-500" /> for Indian Farmers
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
