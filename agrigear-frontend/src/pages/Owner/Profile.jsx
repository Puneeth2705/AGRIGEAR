import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import axios from 'axios';
import { User, Mail, Phone, MapPin, Shield, Key, FileText, AlertTriangle, CheckCircle, Clock, Camera, Loader2 } from 'lucide-react';

const Profile = () => {
    const { user, updateProfile, changePassword } = useAuth();

    const handleViewDocument = async (docUrl, docName) => {
        if (!docUrl) {
            alert(`No ${docName} document uploaded`);
            return;
        }
        try {
            const response = await axios.get(docUrl, { responseType: 'blob' });
            const contentType = response.headers['content-type'] || 'application/pdf';
            const blob = new Blob([response.data], { type: contentType });
            const blobUrl = URL.createObjectURL(blob);
            window.open(blobUrl, '_blank');
        } catch (error) {
            console.error("Failed to load document", error);
            alert("Could not load the requested document. Please check permissions or try again.");
        }
    };

    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [profilePhotoUrl, setProfilePhotoUrl] = useState(user?.profile_photo_url || null);
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setEmail(user.email || '');
            setProfilePhotoUrl(user.profile_photo_url || null);
        }
    }, [user]);

    useEffect(() => {
        return () => {
            if (selectedPhoto) URL.revokeObjectURL(selectedPhoto.preview);
        };
    }, [selectedPhoto]);

    const userDetails = {
        phone: user?.phone || '+91 9876543210',
        address: user?.address || '123 Business Park, Pune District, Maharashtra 411001',
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setProfileMessage({ type: 'error', text: 'Image size should be less than 5MB' });
                return;
            }
            setSelectedPhoto({
                file: file,
                preview: URL.createObjectURL(file)
            });
            setProfileMessage({ type: '', text: '' });
        }
    };

    const handleSaveProfile = async () => {
        setProfileMessage({ type: '', text: '' });
        setIsSavingProfile(true);

        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        if (selectedPhoto?.file) {
            formData.append('profile_photo', selectedPhoto.file);
        }

        try {
            await updateProfile(formData);
            setProfileMessage({ type: 'success', text: 'Profile updated successfully!' });
            setSelectedPhoto(null);
            setTimeout(() => setProfileMessage({ type: '', text: '' }), 5000);
        } catch (error) {
            setProfileMessage({ type: 'error', text: error.error || 'Failed to update profile.' });
        } finally {
            setIsSavingProfile(false);
        }
    };

    const handleUpdatePassword = async () => {
        setPasswordMessage({ type: '', text: '' });

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordMessage({ type: 'error', text: 'All password fields are required.' });
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordMessage({ type: 'error', text: 'New passwords do not match.' });
            return;
        }
        if (newPassword.length < 6) {
            setPasswordMessage({ type: 'error', text: 'Password must be at least 6 characters.' });
            return;
        }

        setIsUpdatingPassword(true);
        try {
            await changePassword(currentPassword, newPassword, confirmPassword);
            setPasswordMessage({ type: 'success', text: 'Password updated successfully.' });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setTimeout(() => setPasswordMessage({ type: '', text: '' }), 5000);
        } catch (error) {
            setPasswordMessage({ type: 'error', text: error.error || 'Failed to update password.' });
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 lg:px-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Business Profile</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Manage your personal information, security settings, and verification status.</p>
                </div>

                <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-gray-200 shadow-sm text-sm font-bold text-gray-600">
                    <Clock size={16} className="text-nature-600" /> Session expires in 29:59
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 sm:p-8 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2.5">
                                <span className="bg-gray-100 text-gray-700 p-1.5 rounded-lg"><User size={20} /></span> Personal Information
                            </h2>
                            {user?.verification_status === 'approved' ? (
                                <span className="bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                                    <CheckCircle size={14} /> Verified Owner
                                </span>
                            ) : (
                                <span className="bg-orange-50 text-orange-700 border border-orange-200 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                                    <AlertTriangle size={14} /> Verification Pending
                                </span>
                            )}
                        </div>

                        <div className="p-6 sm:p-8 space-y-6">
                            <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
                                <div className="relative group">
                                    <div className="w-24 h-24 rounded-full bg-gray-100 border-4 border-white shadow-md overflow-hidden flex items-center justify-center bg-cover bg-center" style={{ backgroundImage: `url(${selectedPhoto?.preview || profilePhotoUrl || ''})` }}>
                                        {!selectedPhoto && !profilePhotoUrl && <User size={40} className="text-gray-300" />}
                                    </div>
                                    <label title="Change Profile Photo" className="absolute bottom-0 right-0 bg-gray-900 hover:bg-gray-800 text-white p-2 rounded-full cursor-pointer shadow-lg transition-transform transform hover:scale-105">
                                        <Camera size={14} />
                                        <input type="file" accept="image/png, image/jpeg, image/jpg" className="hidden" onChange={handlePhotoChange} />
                                    </label>
                                </div>
                                <div className="text-center sm:text-left">
                                    <h3 className="text-sm font-bold text-gray-900">Profile Photo</h3>
                                    <p className="text-xs font-medium text-gray-500 mt-1">JPG or PNG. Max size of 5MB.</p>
                                    {selectedPhoto && <span className="inline-block mt-2 text-[10px] font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded-md border border-gray-200">New photo selected</span>}
                                </div>
                            </div>

                            {profileMessage.text && (
                                <div className={`p-4 rounded-xl text-sm font-medium ${profileMessage.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}>
                                    {profileMessage.text}
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">Full Name</label>
                                    <div className="relative">
                                        <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="text"
                                            value={name} onChange={e => setName(e.target.value)}
                                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-nature-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">Email Address</label>
                                    <div className="relative">
                                        <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="email"
                                            value={email} onChange={e => setEmail(e.target.value)}
                                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-nature-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 pt-2">
                                <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">Registered Phone <span className="text-gray-400 font-normal ml-1 normal-case tracking-normal">(Read-only)</span></label>
                                    <div className="flex items-center gap-3 bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-500 cursor-not-allowed">
                                        <Phone size={18} className="text-gray-400" />
                                        <span className="font-bold text-gray-600">{userDetails.phone}</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">Permanent Address <span className="text-gray-400 font-normal ml-1 normal-case tracking-normal">(Read-only)</span></label>
                                    <div className="flex items-start gap-3 bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-500 cursor-not-allowed h-full">
                                        <MapPin size={18} className="text-gray-400 flex-shrink-0 mt-0.5" />
                                        <span className="font-semibold text-gray-600 leading-relaxed">{userDetails.address}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-gray-100 mt-2 flex justify-end">
                                <button
                                    onClick={handleSaveProfile}
                                    disabled={isSavingProfile}
                                    className="px-6 py-3 bg-gray-900 text-white rounded-xl font-bold text-sm tracking-wide hover:bg-gray-800 transition-all shadow-md focus:ring-4 focus:ring-gray-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {isSavingProfile ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : 'Save Changes'}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 sm:p-8 border-b border-gray-100">
                            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2.5">
                                <span className="bg-blue-50 text-blue-600 p-1.5 rounded-lg"><FileText size={20} /></span>
                                Identity Verification
                            </h2>
                        </div>
                        <div className="p-6 sm:p-8">
                            {user?.verification_status !== 'approved' && (
                                <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5 mb-6 flex items-start gap-3 shadow-sm">
                                    <AlertTriangle size={20} className="text-orange-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h3 className="text-sm font-extrabold text-orange-900 mb-1">Documents Under Review</h3>
                                        <p className="text-sm font-medium text-orange-800 leading-relaxed">
                                            Your Aadhaar and PAN documents are currently being checked by the AgriGear Admin Team. Your fleet will remain hidden until this is finalized.
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="border border-gray-200 rounded-2xl p-5 flex items-center justify-between bg-white shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-gray-50 rounded-xl border border-gray-100 text-blue-600 flex items-center justify-center shadow-sm">
                                            <Shield size={24} />
                                        </div>
                                        <div>
                                            <p className="font-extrabold text-gray-900">Aadhaar Card</p>
                                            <p className={`text-[10px] font-black uppercase tracking-widest mt-1 flex items-center gap-1.5 ${user?.verification_status === 'approved' ? 'text-green-600' : 'text-orange-600'}`}>
                                                {user?.verification_status === 'approved' ? <><CheckCircle size={12} /> Verified</> : <><Clock size={12} /> Pending</>}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleViewDocument(user?.aadhar_url, 'Aadhaar Card')}
                                        className="text-gray-700 font-bold text-sm bg-gray-50 border border-gray-200 hover:bg-gray-100 px-4 py-2 rounded-xl transition-colors"
                                    >
                                        View
                                    </button>
                                </div>

                                <div className="border border-gray-200 rounded-2xl p-5 flex items-center justify-between bg-white shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-gray-50 rounded-xl border border-gray-100 text-blue-600 flex items-center justify-center shadow-sm">
                                            <Shield size={24} />
                                        </div>
                                        <div>
                                            <p className="font-extrabold text-gray-900">Driving License</p>
                                            <p className={`text-[10px] font-black uppercase tracking-widest mt-1 flex items-center gap-1.5 ${user?.verification_status === 'approved' ? 'text-green-600' : 'text-orange-600'}`}>
                                                {user?.verification_status === 'approved' ? <><CheckCircle size={12} /> Verified</> : <><Clock size={12} /> Pending</>}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleViewDocument(user?.dl_url, 'Driving License')}
                                        className="text-gray-700 font-bold text-sm bg-gray-50 border border-gray-200 hover:bg-gray-100 px-4 py-2 rounded-xl transition-colors"
                                    >
                                        View
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <div className="md:col-span-1 space-y-6">
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2.5">
                                <span className="bg-gray-100 text-gray-800 p-1.5 rounded-lg"><Key size={20} /></span> Security
                            </h2>
                        </div>
                        <div className="p-6 space-y-5">
                            {passwordMessage.text && (
                                <div className={`p-3 rounded-xl text-xs font-bold ${passwordMessage.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}>
                                    {passwordMessage.text}
                                </div>
                            )}

                            <div>
                                <label className="block text-[11px] font-extrabold text-gray-500 mb-1.5 uppercase tracking-wider">Current Password</label>
                                <input
                                    type="password"
                                    value={currentPassword} onChange={e => setCurrentPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-nature-500 outline-none transition-all font-medium mb-4"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-extrabold text-gray-500 mb-1.5 uppercase tracking-wider">New Password</label>
                                <input
                                    type="password"
                                    value={newPassword} onChange={e => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-nature-500 outline-none transition-all font-medium mb-4"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-extrabold text-gray-500 mb-1.5 uppercase tracking-wider">Confirm Password</label>
                                <input
                                    type="password"
                                    value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-nature-500 outline-none transition-all font-medium"
                                />
                            </div>

                            <button
                                onClick={handleUpdatePassword}
                                disabled={isUpdatingPassword}
                                className="w-full mt-4 py-3 bg-nature-600 hover:bg-nature-500 text-white rounded-xl font-bold transition-all shadow-md focus:ring-4 focus:ring-nature-200 text-sm tracking-wide disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isUpdatingPassword ? <><Loader2 size={16} className="animate-spin" /> Updating...</> : 'Update Password'}
                            </button>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl shadow-xl border border-gray-700 p-8 text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 -trannature-y-12 translate-x-12 opacity-5 pointer-events-none">
                            <Shield size={200} />
                        </div>
                        <div className="relative z-10">
                            <div className="w-14 h-14 bg-gray-800 rounded-2xl shadow-inner flex items-center justify-center mx-auto mb-4 border border-gray-700">
                                <Shield className="w-7 h-7 text-nature-400" />
                            </div>
                            <h3 className="font-extrabold text-white mb-2 text-lg tracking-tight">Enterprise Security</h3>
                            <p className="text-sm font-medium text-gray-400 leading-relaxed mb-6">
                                Your business data, fleet locations, and financial documents are encrypted using bank-level 256-bit security.
                            </p>
                            <div className="flex justify-center items-center gap-2 border-t border-gray-700 pt-5">
                                <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest bg-gray-800/80 px-3 py-1.5 flex items-center gap-1.5 rounded-lg border border-gray-700"><Shield size={12} className="text-nature-400" /> 256-bit SSL</span>
                                <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest bg-gray-800/80 px-3 py-1.5 flex items-center gap-1.5 rounded-lg border border-gray-700"><CheckCircle size={12} className="text-blue-400" /> PCI DSS</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Profile;
