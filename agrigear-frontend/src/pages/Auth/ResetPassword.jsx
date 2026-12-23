import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import Logo from '../../components/Logo';
import Footer from '../../components/Footer';

const ResetPassword = () => {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const { resetPassword } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (!location.state || !location.state.email || !location.state.phone) {
            navigate('/forgot-password');
        }
    }, [location, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword !== confirmPassword) {
            return setError('Passwords do not match.');
        }

        if (newPassword.length < 6) {
            return setError('Password must be at least 6 characters long.');
        }

        setLoading(true);

        try {
            const { email, phone } = location.state;
            await resetPassword(email, phone, newPassword);
            setSuccess(true);
            setTimeout(() => {
                navigate('/login');
            }, 3000); 
        } catch (err) {
            setError(err.error || 'Failed to reset password. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex flex-col selection:bg-nature-200 selection:text-nature-900 bg-[#F0F2F5]">
                <div className="flex-grow flex items-center justify-center p-4">
                    <div className="bg-white p-8 md:p-12 rounded-2xl shadow-ag-md max-w-md w-full text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-nature-500"></div>
                        <div className="mx-auto w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle2 className="h-10 w-10 text-nature-600" />
                        </div>
                        <h2 className="text-2xl font-extrabold text-gray-900 mb-4">Password Reset Successful</h2>
                        <p className="text-gray-600 mb-8 leading-relaxed">
                            Your password has been successfully updated. Please login again with your new credentials.
                        </p>
                        <Link to="/login" className="inline-flex items-center justify-center w-full bg-gray-900 hover:bg-nature-700 text-white rounded-xl px-8 py-4 text-lg font-bold transition-all shadow-lg hover:shadow-xl">
                            Return to Login
                        </Link>
                    </div>
                </div>
                <Footer />
            </div>
        )
    }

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
                                Secure your account.
                            </h1>
                            <p className="text-xl text-nature-200/80 mb-12 max-w-md leading-relaxed">
                                Choose a strong new password to protect your agricultural business data.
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
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">Set New Password</h2>
                            <p className="text-gray-500 text-lg">
                                Create a strong password for your account.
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
                                <label className="block text-sm font-bold text-gray-700 ml-1">New Password</label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        required
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="appearance-none block w-full px-5 py-4 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white tracking-widest"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                    >
                                        {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                    </button>
                                </div>
                                <p className="text-xs text-gray-400 mt-2 ml-1">Must be at least 6 characters long.</p>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-sm font-bold text-gray-700 ml-1">Confirm New Password</label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        required
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="appearance-none block w-full px-5 py-4 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white tracking-widest"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                    </button>
                                </div>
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
                                            Save Password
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

export default ResetPassword;
