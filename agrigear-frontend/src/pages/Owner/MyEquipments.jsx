import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import axios from 'axios';
import { Tractor, Edit, Trash2, ShieldCheck, AlertCircle, IndianRupee, MapPin, PlusSquare, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyEquipments = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [equipments, setEquipments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingEquipment, setEditingEquipment] = useState(null);

    useEffect(() => {
        fetchMyEquipments();
    }, []);

    const fetchMyEquipments = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/equipment/my-equipments');
            const data = res.data.map(eq => ({
                id: eq.id,
                name: eq.model_name,
                category: eq.category,
                pricePerHour: eq.price_per_hour,
                pricePerDay: eq.price_per_day,
                location: eq.location,
                image: eq.photos && eq.photos.length > 0 ? `/api/admin/equipment_files/${eq.photos[0].replace(/\\/g, '/').split('/').pop()}` : 'https://images.unsplash.com/photo-1592982537447-6f2ccaff9a7c?auto=format&fit=crop&q=80&w=400',
                status: eq.is_approved ? 'approved' : 'pending',
                isAvailable: eq.is_available !== undefined ? eq.is_available : true,
                rentalsCount: 0, 
                hasOperator: eq.has_operator,
                operatorPricePerHour: eq.operator_price_per_hour,
                operatorPricePerDay: eq.operator_price_per_day
            }));
            setEquipments(data);
        } catch (err) {
            console.error("Failed to fetch my equipments", err);
        } finally {
            setLoading(false);
        }
    };

    const toggleAvailability = async (id, currentStatus) => {
        try {
            await axios.put(`/api/equipment/${id}`, {
                is_available: !currentStatus
            });
            setEquipments(prev => prev.map(eq => eq.id === id ? { ...eq, isAvailable: !currentStatus } : eq));
        } catch (err) {
            alert(err.response?.data?.error || "Failed to update availability status");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this equipment? This action cannot be undone.")) {
            try {
                await axios.delete(`/api/equipment/${id}`);
                setEquipments(prev => prev.filter(eq => eq.id !== id));
                alert("Equipment deleted successfully.");
            } catch (err) {
                alert(err.response?.data?.error || "Failed to delete equipment. Please check if there are active bookings.");
            }
        }
    };

    const handleStartEdit = (eq) => {
        setEditingEquipment({
            id: eq.id,
            model_name: eq.name,
            category: eq.category,
            price_per_hour: eq.pricePerHour,
            price_per_day: eq.pricePerDay,
            location: eq.location,
            has_operator: eq.hasOperator,
            operator_price_per_hour: eq.operatorPricePerHour || 0,
            operator_price_per_day: eq.operatorPricePerDay || 0
        });
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditingEquipment(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`/api/equipment/${editingEquipment.id}`, {
                model_name: editingEquipment.model_name,
                category: editingEquipment.category,
                price_per_hour: parseFloat(editingEquipment.price_per_hour),
                price_per_day: parseFloat(editingEquipment.price_per_day),
                location: editingEquipment.location,
                has_operator: editingEquipment.has_operator,
                operator_price_per_hour: parseFloat(editingEquipment.operator_price_per_hour || 0),
                operator_price_per_day: parseFloat(editingEquipment.operator_price_per_day || 0)
            });
            alert("Equipment updated successfully!");
            setEditingEquipment(null);
            fetchMyEquipments();
        } catch (err) {
            alert(err.response?.data?.error || "Failed to save changes");
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Fleet Management</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Manage your listed equipment, track approval statuses, and update pricing.</p>
                </div>
                <button
                    onClick={() => navigate('/owner/add')}
                    className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white rounded-xl font-bold shadow-sm hover:bg-gray-800 transition-colors"
                >
                    <Tractor size={18} className="text-nature-400" /> Add New Machine
                </button>
            </div>

            {user?.verification_status !== 'approved' && (
                <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 mb-8 flex items-start gap-4">
                    <div className="bg-white text-orange-500 p-2.5 rounded-xl shadow-sm mt-0.5">
                        <AlertCircle size={20} />
                    </div>
                    <div>
                        <h3 className="text-sm font-extrabold text-orange-900">Global Visibility Restricted</h3>
                        <p className="text-sm font-medium text-orange-800 mt-1 leading-relaxed max-w-4xl">
                            Your account is currently under admin review. Even if your equipment is marked as "Approved" below, <strong>none of your listings will be visible to Farmers</strong> until your core identity documents are verified.
                        </p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {loading ? (
                    <div className="md:col-span-2 xl:col-span-3 flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div></div>
                ) : (
                    equipments.map(equipment => (
                        <div key={equipment.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-shadow relative">

                            <div className="h-56 relative bg-gray-100 overflow-hidden">
                                <img src={equipment.image} alt={equipment.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />

                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none"></div>

                                <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-2">
                                    {equipment.status === 'approved' && <span className="bg-green-50/95 backdrop-blur-sm text-green-700 border border-green-200 px-3 py-1.5 rounded-lg text-xs font-extrabold shadow-sm flex items-center gap-1.5"><ShieldCheck size={14} className="text-green-500" /> Approved</span>}
                                    {equipment.status === 'pending' && <span className="bg-orange-50/95 backdrop-blur-sm text-orange-700 border border-orange-200 px-3 py-1.5 rounded-lg text-xs font-extrabold shadow-sm flex items-center gap-1.5"><AlertCircle size={14} className="text-orange-500" /> Review Pending</span>}
                                    {equipment.status === 'rejected' && <span className="bg-red-50/95 backdrop-blur-sm text-red-700 border border-red-200 px-3 py-1.5 rounded-lg text-xs font-extrabold shadow-sm flex items-center gap-1.5"><AlertCircle size={14} className="text-red-500" /> Rejected</span>}
                                </div>

                                <div className="absolute top-4 left-4 z-10 bg-gray-900/90 backdrop-blur-sm text-white px-3 py-1 rounded-lg text-xs font-extrabold uppercase tracking-wide border border-gray-700">
                                    {equipment.category}
                                </div>

                                <div className="absolute bottom-4 left-4 z-10 text-white text-xs font-bold flex items-center gap-1.5">
                                    <Tractor size={14} className="text-nature-400" /> {equipment.rentalsCount} Past Rentals
                                </div>
                            </div>

                            <div className="p-6 flex-1 flex flex-col justify-between bg-white">
                                <div>
                                    <h3 className="text-xl font-extrabold text-gray-900 mb-1 leading-tight truncate">{equipment.name}</h3>
                                    <p className="text-xs text-gray-500 font-bold tracking-wide uppercase mb-4">ID: {equipment.id}</p>

                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500 font-semibold flex items-center gap-2"><IndianRupee size={16} className="text-nature-600" /> Hourly Rate</span>
                                            <span className="font-extrabold text-gray-900">₹{equipment.pricePerHour}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500 font-semibold flex items-center gap-2"><IndianRupee size={16} className="text-nature-600" /> Daily Rate</span>
                                            <span className="font-extrabold text-nature-700 bg-nature-50 px-2 py-0.5 rounded-md">₹{equipment.pricePerDay} <span className="text-[10px] text-nature-600 font-bold">/ 8hrs</span></span>
                                        </div>
                                        {equipment.hasOperator && (
                                            <div className="flex items-center justify-between text-[11px] text-nature-800 bg-nature-50/50 p-2.5 rounded-xl border border-nature-100 font-bold">
                                                <span>🚜 Operator Provided</span>
                                                <span className="font-extrabold">₹{equipment.operatorPricePerHour}/hr | ₹{equipment.operatorPricePerDay}/day</span>
                                            </div>
                                        )}
                                        <div className="flex items-start gap-2 text-sm pt-2 border-t border-gray-50">
                                            <MapPin size={16} className="text-gray-400 flex-shrink-0 mt-0.5" />
                                            <span className="text-gray-600 font-medium truncate">{equipment.location}</span>
                                        </div>

                                        <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-50">
                                            <span className="text-gray-500 font-semibold">Availability Status</span>
                                            <button
                                                onClick={() => toggleAvailability(equipment.id, equipment.isAvailable)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm border ${
                                                    equipment.isAvailable
                                                        ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                                }`}
                                            >
                                                <span className={`w-2 h-2 rounded-full ${equipment.isAvailable ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></span>
                                                {equipment.isAvailable ? 'Available' : 'Unavailable'}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 pt-5 border-t border-gray-100 flex items-center gap-3">
                                    <button
                                        onClick={() => handleStartEdit(equipment)}
                                        className="flex-1 flex justify-center items-center gap-2 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-xl border border-gray-200 transition-colors text-sm"
                                    >
                                        <Edit size={16} /> Edit Details
                                    </button>
                                    <button
                                        onClick={() => handleDelete(equipment.id)}
                                        className="p-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors border border-red-100"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                                {equipment.status === 'rejected' && (
                                    <p className="mt-4 text-xs font-bold text-red-600 text-center bg-red-50 p-2 rounded-lg border border-red-100">
                                        Rejected: Documents unclear. Please upload HD photos of the RC book.
                                    </p>
                                )}
                            </div>
                        </div>
                    )))}
            </div>

            {editingEquipment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50">
                            <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                                <Edit size={20} className="text-nature-600" /> Edit Machine Details
                            </h2>
                            <button
                                onClick={() => setEditingEquipment(null)}
                                className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-400 hover:text-gray-700 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveEdit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                            <div>
                                <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-1.5">Model Name *</label>
                                <input
                                    type="text"
                                    name="model_name"
                                    value={editingEquipment.model_name}
                                    onChange={handleEditChange}
                                    required
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-1.5">Category *</label>
                                    <select
                                        name="category"
                                        value={editingEquipment.category}
                                        onChange={handleEditChange}
                                        required
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all cursor-pointer"
                                    >
                                        <option value="Tractor">Tractor</option>
                                        <option value="Harvester">Harvester</option>
                                        <option value="Cultivator">Cultivator</option>
                                        <option value="Transport">Transport</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-1.5">Location *</label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={editingEquipment.location}
                                        onChange={handleEditChange}
                                        required
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-1.5">Price Per Hour (₹) *</label>
                                    <input
                                        type="number"
                                        name="price_per_hour"
                                        value={editingEquipment.price_per_hour}
                                        onChange={handleEditChange}
                                        required
                                        min="1"
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold uppercase tracking-wide text-gray-700 mb-1.5">Price Per Day (₹) *</label>
                                    <input
                                        type="number"
                                        name="price_per_day"
                                        value={editingEquipment.price_per_day}
                                        onChange={handleEditChange}
                                        required
                                        min="1"
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="bg-nature-50/50 p-4 rounded-2xl border border-nature-100 space-y-3">
                                <label className="flex items-center gap-3 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        name="has_operator"
                                        checked={editingEquipment.has_operator}
                                        onChange={(e) => setEditingEquipment({ ...editingEquipment, has_operator: e.target.checked })}
                                        className="w-4 h-4 rounded text-nature-600 focus:ring-nature-500/20 border-gray-300 cursor-pointer"
                                    />
                                    <div>
                                        <span className="text-sm font-extrabold text-gray-800">Provide Operator</span>
                                    </div>
                                </label>

                                {editingEquipment.has_operator && (
                                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-nature-100">
                                        <div>
                                            <label className="block text-[10px] font-extrabold uppercase tracking-wide text-gray-700 mb-1">Operator Cost/Hour (₹)</label>
                                            <input
                                                type="number"
                                                name="operator_price_per_hour"
                                                value={editingEquipment.operator_price_per_hour}
                                                onChange={handleEditChange}
                                                min="0"
                                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-extrabold uppercase tracking-wide text-gray-700 mb-1">Operator Cost/Day (₹)</label>
                                            <input
                                                type="number"
                                                name="operator_price_per_day"
                                                value={editingEquipment.operator_price_per_day}
                                                onChange={handleEditChange}
                                                min="0"
                                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-nature-500 focus:border-nature-500 outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setEditingEquipment(null)}
                                    className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold rounded-xl text-sm transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-sm transition-colors"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {!loading && equipments.length === 0 && (
                <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm mt-6 max-w-2xl mx-auto">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-5">
                        <Tractor size={40} className="text-gray-400" />
                    </div>
                    <h3 className="text-xl font-extrabold text-gray-900 mb-2">No equipment listed yet</h3>
                    <p className="text-gray-500 font-medium max-w-sm mx-auto">Start building your fleet by listing your first tractor, harvester, or transport vehicle.</p>
                    <button onClick={() => navigate('/owner/add')} className="mt-8 px-8 py-3.5 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 mx-auto">
                        <PlusSquare size={18} className="text-nature-400" /> List Equipment Now
                    </button>
                </div>
            )}
        </div>
    );
};

export default MyEquipments;
