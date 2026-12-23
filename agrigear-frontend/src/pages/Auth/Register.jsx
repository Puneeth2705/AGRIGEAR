import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import TermsModal from '../../components/TermsModal';
import { Leaf, Tractor, ArrowRight, UploadCloud, CheckCircle2, ShieldCheck } from 'lucide-react';
import Logo from '../../components/Logo';
import Footer from '../../components/Footer';

const Register = () => {
    const [searchParams] = useSearchParams();
    const [formData, setFormData] = useState(() => ({
        name: '', email: '', phone: '', address: '', password: '', role: searchParams.get('role') === 'owner' ? 'owner' : 'farmer'
    }));
    const [aadhar, setAadhar] = useState(null);
    const [dl, setDl] = useState(null);
    const [showTerms, setShowTerms] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const { register, login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!agreed) {
            setError('You must agree to the Terms and Conditions.');
            return;
        }
        if (!aadhar || !dl) {
            setError('Both Aadhar and DL documents are mandatory.');
            return;
        }

        setError('');
        setLoading(true);

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        data.append('aadhar', aadhar);
        data.append('dl', dl);

        try {
            await register(data);
            if (formData.role === 'farmer') {
                try {
                    await login(formData.email, formData.password);
                    navigate('/farmer');
                    return;
                } catch (loginErr) {
                    setSuccess(true);
                    setTimeout(() => navigate('/login'), 4000);
                }
            } else {
                setSuccess(true);
                setTimeout(() => navigate('/login'), 4000);
            }
        } catch (err) {
            setError(err.error || 'Registration failed. Please check your inputs.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
                <div className="bg-white p-12 rounded-[2rem] shadow-2xl shadow-nature-500/10 text-center animate-fade-in max-w-md mx-4 border border-gray-100">
                    <div className="mx-auto w-24 h-24 bg-green-50 text-nature-500 rounded-full flex items-center justify-center mb-8 relative">
                        <div className="absolute inset-0 bg-nature-400 rounded-full animate-ping opacity-20"></div>
                        <CheckCircle2 className="h-12 w-12" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-900 mb-4 tracking-tight">Registration Complete!</h2>
                    <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                        Your account has been successfully created. Please wait for an admin to verify your submitted documents.
                    </p>
                    <div className="inline-flex items-center gap-3 px-6 py-3 bg-nature-50 text-nature-700 rounded-full font-semibold text-sm">
                        <div className="h-2 w-2 bg-nature-500 rounded-full animate-pulse"></div>
                        Redirecting to login...
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex flex-col selection:bg-nature-200 selection:text-nature-900 bg-[#F0F2F5]">
            <div className="flex-grow flex p-2 sm:p-3">
                <div className="w-full xl:w-7/12 flex items-center justify-center p-3 sm:p-8 lg:p-16 relative z-10">
                    <div className="w-full max-w-2xl bg-white p-5 sm:p-8 lg:p-12 rounded-2xl sm:rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100 animate-slide-up">
                        <Link to="/" aria-label="AgriGear home" className="inline-flex mb-5 xl:hidden">
                            <Logo iconClassName="h-12 sm:h-16 w-auto" textClassName="text-xl sm:text-2xl" theme="light" />
                        </Link>
                        <div>
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
                                Join AgriGear Today
                            </h2>
                            <p className="text-gray-500 text-lg">
                                Already have an account?{' '}
                        <Link to="/login" className="inline-flex min-h-[44px] items-center align-middle font-semibold text-nature-600 hover:text-nature-500 transition-colors">
                                    Log in instead
                                </Link>
                            </p>
                        </div>

                        {error && (
                            <div className="mt-8 mb-4 bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm font-medium flex items-center gap-3 animate-shake">
                                <div className="h-2 w-2 bg-red-500 rounded-full animate-pulse"></div>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
                            <div className="bg-gray-50/50 p-2 rounded-2xl flex gap-2 border border-gray-100">
                                <button
                                    type="button"
                                    aria-pressed={formData.role === 'farmer'}
                                    onClick={() => setFormData({ ...formData, role: 'farmer' })}
                                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all ${formData.role === 'farmer'
                                        ? 'bg-white text-nature-700 shadow-md border-gray-200'
                                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                                        }`}
                                >
                                    <Leaf className="w-5 h-5" />
                                    Farmer
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={formData.role === 'owner'}
                                    onClick={() => setFormData({ ...formData, role: 'owner' })}
                                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all ${formData.role === 'owner'
                                        ? 'bg-white text-nature-700 shadow-md border-gray-200'
                                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                                        }`}
                                >
                                    <Tractor className="w-5 h-5" />
                                    Equipment Owner
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="block text-sm font-bold text-gray-700 ml-1">Full Name</label>
                                    <input
                                        type="text" required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="appearance-none block w-full px-5 py-3.5 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-sm font-bold text-gray-700 ml-1">Phone Number</label>
                                    <input
                                        type="tel" required
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="appearance-none block w-full px-5 py-3.5 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="block text-sm font-bold text-gray-700 ml-1">Email Address</label>
                                    <input
                                        type="email" required
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="appearance-none block w-full px-5 py-3.5 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-sm font-bold text-gray-700 ml-1">Password</label>
                                    <input
                                        type="password" required
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="appearance-none block w-full px-5 py-3.5 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-sm font-bold text-gray-700 ml-1">Complete Address</label>
                                <textarea
                                    required rows="2"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="appearance-none block w-full px-5 py-3.5 border border-gray-200 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 bg-gray-50/50 focus:bg-white resize-none"
                                />
                            </div>

                            <div className="border border-dashed border-gray-300 rounded-[2rem] p-6 bg-gray-50/50">
                                <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <ShieldCheck className="w-5 h-5 text-nature-600" />
                                    KYC Documents Required
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="relative group">
                                        <input
                                            type="file" accept="image/*,.pdf" required
                                            onChange={(e) => setAadhar(e.target.files[0])}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        <div className={`p-4 border-2 rounded-xl text-center transition-all ${aadhar ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-gray-200 text-gray-500 group-hover:border-nature-300'}`}>
                                            <UploadCloud className={`w-6 h-6 mx-auto mb-2 ${aadhar ? 'text-green-500' : 'text-gray-400'}`} />
                                            <span className="text-sm font-semibold block">{aadhar ? 'Aadhar Selected' : 'Upload Aadhar Card'}</span>
                                            {aadhar && <span className="text-xs font-medium text-green-600 mt-1 block truncate px-2">{aadhar.name}</span>}
                                        </div>
                                    </div>
                                    <div className="relative group">
                                        <input
                                            type="file" accept="image/*,.pdf" required
                                            onChange={(e) => setDl(e.target.files[0])}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        <div className={`p-4 border-2 rounded-xl text-center transition-all ${dl ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-gray-200 text-gray-500 group-hover:border-nature-300'}`}>
                                            <UploadCloud className={`w-6 h-6 mx-auto mb-2 ${dl ? 'text-green-500' : 'text-gray-400'}`} />
                                            <span className="text-sm font-semibold block">{dl ? 'DL Selected' : 'Upload Driving License'}</span>
                                            {dl && <span className="text-xs font-medium text-green-600 mt-1 block truncate px-2">{dl.name}</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 px-1">
                                <input
                                    type="checkbox" required id="terms"
                                    className="mt-1 h-5 w-5 rounded-md border-gray-300 text-nature-600 focus:ring-nature-600"
                                    checked={agreed} onChange={() => setAgreed(!agreed)}
                                />
                                <label htmlFor="terms" className="text-sm text-gray-600 leading-relaxed font-medium">
                                    I agree to the{' '}
                                    <button type="button" onClick={() => setShowTerms(true)} className="text-nature-600 hover:text-nature-500 font-bold underline decoration-2 underline-offset-2">
                                        Terms & Conditions
                                    </button>
                                    {' '}and acknowledge that this platform facilitates direct connection but does not act as a guarantor for equipment condition.
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gray-900 hover:bg-nature-700 text-white rounded-xl px-8 py-4 text-lg font-bold shadow-xl shadow-gray-900/20 hover:shadow-nature-600/30 transition-all flex items-center justify-center gap-2 group mt-8"
                            >
                                {loading ? (
                                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        Create Account
                                        <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="hidden xl:flex xl:w-5/12 relative bg-nature-900 overflow-hidden rounded-r-2xl shadow-ag-md">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-40 mix-blend-overlay"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-nature-900 via-nature-900/80 to-nature-800/40"></div>

                    <div className="relative z-10 flex flex-col justify-between p-12 h-full text-white w-full">
                        <Link to="/" className="flex items-center gap-2 group w-fit -ml-4 lg:-ml-6">
                            <Logo iconClassName="h-24 md:h-32 w-auto group-hover:scale-105 transition-transform drop-shadow-lg scale-110" textClassName="text-4xl" theme="dark" />
                        </Link>

                        <div>
                            <h3 className="text-4xl lg:text-5xl font-extrabold mb-8 leading-tight text-white drop-shadow-md">
                                The smartest way to rent and manage farm equipment.
                            </h3>
                            <ul className="space-y-6 text-xl text-nature-200/90 font-medium drop-shadow leading-relaxed">
                                <li className="flex items-center gap-4">
                                    <div className="p-1.5 rounded-full bg-nature-500/20"><CheckCircle2 className="w-6 h-6 text-nature-400" /></div>
                                    Strict KYC verified user base
                                </li>
                                <li className="flex items-center gap-4">
                                    <div className="p-1.5 rounded-full bg-nature-500/20"><CheckCircle2 className="w-6 h-6 text-nature-400" /></div>
                                    Secure equipment listings & bookings
                                </li>
                                <li className="flex items-center gap-4">
                                    <div className="p-1.5 rounded-full bg-nature-500/20"><CheckCircle2 className="w-6 h-6 text-nature-400" /></div>
                                    Transparent pricing & reviews
                                </li>
                            </ul>
                        </div>

                        <div className="flex items-center justify-between text-sm text-nature-300/60 font-medium mt-12">
                            <span>&copy; {new Date().getFullYear()} AgriGear.</span>
                        </div>
                    </div>
                </div>
            </div>

            <TermsModal isOpen={showTerms} onClose={() => setShowTerms(false)} role={formData.role} />
            <Footer />
        </div>
    );
};

export default Register;
