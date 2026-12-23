import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Logo from '../../components/Logo';
import Footer from '../../components/Footer';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, logout } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await login(email, password);
            const roleHome = {
                farmer: '/farmer',
                owner: '/owner',
                admin: '/admin',
            }[data.user?.role];

            if (!roleHome) {
                logout();
                setError('This account has an unsupported role. Please contact support.');
                return;
            }

            navigate(roleHome);
        } catch (err) {
            setError(err.error || 'Failed to login. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col selection:bg-nature-200 selection:text-nature-900 bg-[#F0F2F5]">
            <div className="flex-grow flex p-3">
                <div className="hidden lg:flex lg:w-1/2 relative bg-nature-900 overflow-hidden rounded-l-2xl shadow-ag-md">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-40 mix-blend-overlay"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-nature-900 via-nature-900/60 to-transparent"></div>

                    <div className="relative z-10 flex flex-col justify-between p-12 h-full text-white">
                        <Link to="/" className="flex items-center gap-2 group w-fit -ml-4 lg:-ml-6">
                            <Logo iconClassName="h-24 md:h-32 w-auto group-hover:scale-105 transition-transform drop-shadow-lg scale-110" textClassName="text-4xl" theme="dark" />
                        </Link>

                        <div>
                            <h1 className="text-4xl lg:text-5xl font-extrabold mb-6 leading-tight">
                                Welcome back to the future of farming.
                            </h1>
                            <p className="text-xl text-nature-200/80 mb-12 max-w-md leading-relaxed">
                                Sign in to access your dashboard, manage your equipment, and connect with the agricultural community.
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
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">Sign in to your account</h2>
                            <p className="text-gray-500 text-lg">
                                Don't have an account?{' '}
                                <Link to="/register" className="inline-flex min-h-[44px] items-center align-middle font-bold text-nature-600 hover:text-nature-500 transition-colors">
                                    Create one now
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
                                <label className="block text-sm font-bold text-gray-700 ml-1">Email address</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="appearance-none block w-full px-5 py-4 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white"
                                />
                            </div>

                            <div className="space-y-1">
                                <div className="flex items-center justify-between ml-1">
                                    <label className="block text-sm font-bold text-gray-700">Password</label>
                                    <Link to="/forgot-password" className="text-sm font-bold text-nature-600 hover:text-nature-500 transition-colors">
                                        Forgot password?
                                    </Link>
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="appearance-none block w-full px-5 py-4 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white tracking-widest"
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
                                            Sign in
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

export default Login;
