import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Upload, X, ShieldCheck, AlertCircle, IndianRupee, MapPin, CheckCircle, FileText, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AddEquipment = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const isApproved = user?.verification_status === 'approved';

    const [images, setImages] = useState([]); 
    const [document, setDocument] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        pricePerHour: '',
        pricePerDay: '',
        location: '',
        address: '',
        description: '',
        hasOperator: false,
        operatorPricePerHour: '',
        operatorPricePerDay: ''
    });

    const categories = ['Tractor', 'Harvester', 'Cultivator', 'Transport'];

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            const newImages = files.map(file => ({
                file: file,
                preview: URL.createObjectURL(file)
            }));
            setImages(prev => [...prev, ...newImages].slice(0, 5)); 
        }
    };

    const handleDocumentUpload = (e) => {
        const file = e.target.files[0];
        if (file) setDocument(file);
    };

    const removeImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const isValid =
        formData.name.trim() !== '' &&
        formData.category !== '' &&
        formData.pricePerHour !== '' &&
        formData.pricePerDay !== '' &&
        formData.location.trim() !== '' &&
        formData.address.trim() !== '' &&
        formData.description.trim() !== '' &&
        images.length >= 3 &&
        document !== null &&
        (!formData.hasOperator || (formData.operatorPricePerHour !== '' && formData.operatorPricePerDay !== ''));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isValid && !isSubmitting) {
            setIsSubmitting(true);
            try {
                const data = new FormData();
                data.append('model_name', formData.name);
                data.append('category', formData.category);
                data.append('price_per_hour', formData.pricePerHour);
                data.append('price_per_day', formData.pricePerDay);
                data.append('location', formData.location);
                data.append('address', formData.address);
                data.append('description', formData.description);
                data.append('has_operator', formData.hasOperator ? 'true' : 'false');
                data.append('operator_price_per_hour', formData.operatorPricePerHour || '0');
                data.append('operator_price_per_day', formData.operatorPricePerDay || '0');

                images.forEach((img) => {
                    data.append('photos', img.file);
                });
                data.append('document', document);

                await axios.post('/api/equipment/add', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });

                alert('Equipment listed successfully! Pending admin approval.');
                navigate('/owner/equipments');
            } catch (err) {
                alert(err.response?.data?.error || 'Failed to submit equipment listing');
            } finally {
                setIsSubmitting(false);
            }
        }
    };

    if (!isApproved) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-10 sm:p-14 text-center">
                    <div className="mx-auto w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-8">
                        <Lock size={36} className="text-gray-400" />
                    </div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight mb-3">Add Equipment Restricted</h1>
                    <p className="text-gray-500 font-medium text-lg max-w-md mx-auto mb-6 leading-relaxed">
                        Your account must be verified by an admin before you can add equipment to the platform.
                    </p>

                    <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm shadow-sm border mb-8 ${user?.verification_status === 'pending'
                            ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}>
                        {user?.verification_status === 'pending' ? (
                            <><AlertCircle size={18} /> Verification Pending</>
                        ) : (
                            <><AlertCircle size={18} /> Verification Rejected</>
                        )}
                    </div>

                    {user?.verification_status === 'rejected' && user?.rejection_reason && (
                        <p className="text-sm text-red-600 font-medium mb-6">
                            Reason: <strong>{user.rejection_reason}</strong>
                        </p>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                            onClick={() => navigate('/owner')}
                            className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors shadow-md"
                        >
                            Back to Dashboard
                        </button>
                        <button
                            onClick={() => navigate('/owner/profile')}
                            className="px-8 py-3 bg-white text-gray-700 border border-gray-200 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                        >
                            View Profile
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">List New Equipment</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Add details, pricing, and required documents to list a new machine.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 lg:space-y-8">

                <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-700 text-sm">1</span>
                        General Details
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-2">Model Name <span className="text-red-500">*</span></label>
                            <input
                                type="text" name="name" value={formData.name} onChange={handleChange} required
                                placeholder="e.g. John Deere 5050 D"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-2">Category <span className="text-red-500">*</span></label>
                            <select
                                name="category" value={formData.category} onChange={handleChange} required
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all appearance-none cursor-pointer"
                            >
                                <option value="" disabled>Select a category</option>
                                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-2">Description <span className="text-red-500">*</span></label>
                            <textarea
                                name="description" value={formData.description} onChange={handleChange} required rows={4}
                                placeholder="Detail the condition, features, and capabilities..."
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all resize-none"
                            ></textarea>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-700 text-sm">2</span>
                        Pricing & Logistics
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-2">Price per Hour <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <IndianRupee size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="number" name="pricePerHour" value={formData.pricePerHour} onChange={handleChange} required min="1"
                                    placeholder="0"
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium font-mono focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-2">Price per Day (8 hrs) <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <IndianRupee size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="number" name="pricePerDay" value={formData.pricePerDay} onChange={handleChange} required min="1"
                                    placeholder="0"
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium font-mono focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-2">Service Radius / Location <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text" name="location" value={formData.location} onChange={handleChange} required
                                    placeholder="e.g. Pune City and 50km radius"
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-2">Garaging Address (Exact) <span className="text-red-500">*</span></label>
                            <textarea
                                name="address" value={formData.address} onChange={handleChange} required rows={2}
                                placeholder="Complete pickup location address for verification..."
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all resize-none"
                            ></textarea>
                            <p className="text-xs text-gray-400 mt-2 font-semibold"><ShieldCheck size={12} className="inline mr-1 text-green-500" />This address is securely stored and only shared with approved bookings.</p>
                        </div>

                        <div className="sm:col-span-2 bg-nature-50/50 p-5 rounded-2xl border border-nature-100 mt-4">
                            <label className="flex items-center gap-3 cursor-pointer select-none mb-4">
                                <input
                                    type="checkbox"
                                    name="hasOperator"
                                    checked={formData.hasOperator}
                                    onChange={(e) => setFormData({ ...formData, hasOperator: e.target.checked })}
                                    className="w-5 h-5 rounded text-nature-600 focus:ring-nature-500/20 border-gray-300 cursor-pointer"
                                />
                                <div>
                                    <span className="text-sm font-extrabold text-gray-800">Available with Operator</span>
                                    <p className="text-xs text-gray-500 font-medium mt-0.5">Check this if you can provide a skilled operator for this machine</p>
                                </div>
                            </label>

                            {formData.hasOperator && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-nature-100">
                                    <div>
                                        <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-2">Operator Price per Hour</label>
                                        <div className="relative">
                                            <IndianRupee size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="number"
                                                name="operatorPricePerHour"
                                                value={formData.operatorPricePerHour}
                                                onChange={handleChange}
                                                min="0"
                                                placeholder="0"
                                                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium font-mono focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-2">Operator Price per Day</label>
                                        <div className="relative">
                                            <IndianRupee size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="number"
                                                name="operatorPricePerDay"
                                                value={formData.operatorPricePerDay}
                                                onChange={handleChange}
                                                min="0"
                                                placeholder="0"
                                                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium font-mono focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-700 text-sm">3</span>
                        Media & Verification
                    </h2>

                    <div className="space-y-8">
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700">Equipment Images <span className="text-red-500">*</span></label>
                                <span className={`text-[11px] font-bold px-2 py-1 rounded-md ${images.length >= 3 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                                    {images.length}/3 Min Required
                                </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {images.map((img, idx) => (
                                    <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-gray-200 shadow-sm group">
                                        <img src={img.preview} alt="Preview" className="w-full h-full object-cover" />
                                        <button
                                            type="button" onClick={() => removeImage(idx)}
                                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}

                                {images.length < 5 && (
                                    <label className="aspect-square rounded-2xl border-2 border-dashed border-gray-300 hover:border-nature-500 hover:bg-nature-50 transition-colors flex flex-col items-center justify-center cursor-pointer overflow-hidden group">
                                        <Upload size={24} className="text-gray-400 group-hover:text-nature-500 mb-2 transition-colors" />
                                        <span className="text-[11px] font-extrabold text-gray-500 group-hover:text-nature-600">Upload Image</span>
                                        <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                                    </label>
                                )}
                            </div>
                        </div>

                        <div className="border-t border-gray-100 pt-8">
                            <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-3">Ownership Document / RC Book / Bill <span className="text-red-500">*</span></label>

                            {!document ? (
                                <label className="w-full rounded-2xl border-2 border-dashed border-gray-300 hover:border-nature-500 hover:bg-nature-50 transition-colors flex flex-col items-center justify-center py-10 px-4 cursor-pointer group">
                                    <ShieldCheck size={32} className="text-gray-300 group-hover:text-nature-400 mb-3 transition-colors" />
                                    <p className="font-extrabold text-sm text-gray-700 mb-1">Drag & Drop or Click to Upload</p>
                                    <p className="text-xs font-medium text-gray-500">PDF, JPG, or PNG (Max 5MB)</p>
                                    <input type="file" accept=".pdf,image/*" onChange={handleDocumentUpload} className="hidden" />
                                </label>
                            ) : (
                                <div className="border border-green-200 bg-green-50 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-white p-2 rounded-xl text-green-600 shadow-sm border border-green-100">
                                            <FileText size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-extrabold text-gray-900">{document.name}</p>
                                            <p className="text-xs font-bold text-green-600 flex items-center gap-1 mt-0.5"><CheckCircle size={12} /> Ready for verification</p>
                                        </div>
                                    </div>
                                    <button type="button" onClick={() => setDocument(null)} className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition-colors">
                                        <X size={18} />
                                    </button>
                                </div>
                            )}
                            <p className="text-xs text-gray-400 mt-3 font-semibold text-center italic">This document is never shown publicly. It's strictly for platform verification.</p>
                        </div>
                    </div>
                </div>

                <div className="sticky bottom-4 z-10">
                    <div className="bg-gray-900 p-4 rounded-3xl shadow-xl border border-gray-800 flex items-center justify-between gap-4">
                        <div className="hidden sm:block pl-2">
                            <p className="text-sm font-medium text-gray-400"><ShieldCheck size={16} className="inline mr-1 text-nature-500" />Secure SSL Connection</p>
                        </div>
                        <button
                            type="submit"
                            disabled={!isValid}
                            className={`px-8 py-3.5 rounded-xl font-bold text-sm transition-all shadow-lg ${isValid
                                ? 'bg-nature-600 hover:bg-nature-500 text-white shadow-nature-900/50 hover:-translate-y-0.5 cursor-pointer'
                                : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
                                }`}
                        >
                            {isValid ? 'Submit Equipment for Review' : 'Complete Required Fields'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AddEquipment;
