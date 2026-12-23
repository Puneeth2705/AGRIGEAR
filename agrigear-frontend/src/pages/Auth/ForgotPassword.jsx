import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Logo from '../../components/Logo';
import Footer from '../../components/Footer';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { verifyResetUser } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await verifyResetUser(email, phone);
            navigate('/reset-password', { state: { email, phone } });
        } catch (err) {
            setError(err.error || 'Email and Mobile number do not match our records.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col selection:bg-nature-200 selection:text-nature-900 bg-[#F0F2F5]">
            <div className="flex-grow flex p-3">
                <div className="hidden lg:flex lg:w-1/2 relative bg-nature-900 overflow-hidden rounded-l-2xl shadow-ag-md">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1592982537447-6f2f6bf0c8e5?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-40 mix-blend-overlay"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-nature-900 via-nature-900/60 to-transparent"></div>

                    <div className="relative z-10 flex flex-col justify-between p-12 h-full text-white">
                        <Link to="/" className="flex items-center gap-2 group w-fit -ml-4 lg:-ml-6">
                            <Logo iconClassName="h-24 md:h-32 w-auto group-hover:scale-105 transition-transform drop-shadow-lg scale-110" textClassName="text-4xl" theme="dark" />
                        </Link>

                        <div>
                            <h1 className="text-4xl lg:text-5xl font-extrabold mb-6 leading-tight">
                                Regain access to your farm.
                            </h1>
                            <p className="text-xl text-nature-200/80 mb-12 max-w-md leading-relaxed">
                                Enter your registered details to securely reset your password and get back to managing your equipment.
                            </p>
                        </div>

                        <div className="flex items-center justify-between text-sm text-nature-300/60 font-medium">
                            <span>&copy; {new Date().getFullYear()} AgriGear.</span>
                        </div>
                    </div>
                </div>

                <div className="w-full lg:w-1/2 flex items-center justify-center p-5 sm:p-10 xl:p-24 relative bg-white lg:rounded-r-2xl shadow-ag-md z-10 overflow-hidden">
                    <div className="w-full max-w-md">
                        <div className="lg:hidden mb-6 sm:mb-10 flex justify-center">
                            <Link to="/">
                                <Logo iconClassName="h-16 sm:h-20 w-auto" textClassName="text-2xl sm:text-3xl" theme="light" />
                            </Link>
                        </div>

                        <div className="mb-8 sm:mb-12">
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">Forgot Password?</h2>
                            <p className="text-gray-500 text-lg">
                                Remembered it?{' '}
                                <Link to="/login" className="font-bold text-nature-600 hover:text-nature-500 transition-colors">
                                    Sign in instead
                                </Link>
                            </p>
                        </div>

                        {error && (
                            <div className="mb-8 bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm font-medium flex items-center gap-3 animate-slide-up">
                                <div className="h-2 w-2 bg-red-500 rounded-full animate-pulse"></div>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-1">
                                <label className="block text-sm font-bold text-gray-700 ml-1">Registered Email</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="appearance-none block w-full px-5 py-4 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white"
                                    placeholder="Enter your email"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-sm font-bold text-gray-700 ml-1">Registered Mobile Number</label>
                                <input
                                    type="text"
                                    required
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="appearance-none block w-full px-5 py-4 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white"
                                    placeholder="Enter your mobile number"
                                />
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gray-900 hover:bg-nature-700 text-white rounded-xl px-8 py-4 text-lg font-bold shadow-lg shadow-gray-900/20 hover:shadow-nature-600/30 transition-all disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:bg-gray-900 flex items-center justify-center gap-2 group"
                                >
                                    {loading ? (
                                        <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    ) : (
                                        <>
                                            Verify
                                            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="absolute bottom-0 right-0 translate-y-1/2 translate-x-1/2 w-96 h-96 bg-nature-200/40 rounded-full blur-[100px] pointer-events-none"></div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default ForgotPassword;
