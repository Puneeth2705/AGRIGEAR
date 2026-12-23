import React, { useState, useEffect } from 'react';
import { Search, CheckCircle, XCircle, FileText, Tractor, User, IndianRupee, Eye, ShieldCheck, X } from 'lucide-react';
import axios from 'axios';
import useSecureFile from '../../hooks/useSecureFile';

const EquipmentApprovals = () => {
    const [equipments, setEquipments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('pending');
    const [previewDoc, setPreviewDoc] = useState(null);
    const previewPath = previewDoc?.filename
        ? `/api/admin/equipment_files/${encodeURIComponent(previewDoc.filename)}`
        : null;
    const { url: previewUrl, loading: previewLoading, error: previewError } = useSecureFile(previewPath);

    useEffect(() => {
        fetchEquipments();
    }, [filterStatus]);

    const fetchEquipments = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`/api/admin/equipments/all?status=${filterStatus}`);
            const mappedData = res.data.map(eq => {
                let photoUrls = [];
                if (eq.photos && eq.photos.length > 0) {
                    photoUrls = eq.photos.map(p => {
                        const filename = p.replace(/\\/g, '/').split('/').pop();
                        return `/api/admin/equipment_files/${filename}`;
                    });
                } else {
                    photoUrls = ['https://images.unsplash.com/photo-1592982537447-6f2ccaff9a7c?auto=format&fit=crop&q=80&w=400'];
                }

                return {
                    id: eq.id.toString(),
                    model: eq.model_name,
                    category: eq.category,
                    owner: eq.owner_name,
                    pricePerHour: eq.price_per_hour,
                    status: eq.is_approved ? 'approved' : 'pending',
                    dateSubmitted: 'Recently',
                    images: photoUrls,
                    billDoc: eq.documents ? eq.documents.replace(/\\/g, '/').split('/').pop() : null
                };
            });
            setEquipments(mappedData);
        } catch (err) {
            console.error("Failed to fetch equipments", err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await axios.post(`/api/admin/equipments/approve/${id}`);
            alert('Equipment approved successfully!');
            fetchEquipments();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to approve');
        }
    };

    const handleReject = async (id) => {
        try {
            await axios.post(`/api/admin/equipments/reject/${id}`);
            alert('Equipment rejected.');
            fetchEquipments();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to reject');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Equipment Approvals</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Verify ownership documents and approve listings before they go live.</p>
                </div>
            </div>

            <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:p-6">
                <div className="relative w-full sm:max-w-md">
                    <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by equipment model, ID or owner..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-nature-500 outline-none transition-all"
                    />
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
                    <button onClick={() => setFilterStatus('all')} className={`min-h-10 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${filterStatus === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>All</button>
                    <button onClick={() => setFilterStatus('pending')} className={`min-h-10 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${filterStatus === 'pending' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Pending</button>
                    <button onClick={() => setFilterStatus('approved')} className={`min-h-10 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${filterStatus === 'approved' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Approved</button>
                    <button onClick={() => setFilterStatus('rejected')} className={`min-h-10 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${filterStatus === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Rejected</button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {loading ? (
                    <div className="xl:col-span-2 flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600"></div></div>
                ) : (
                    equipments.filter(e => e.model.toLowerCase().includes(searchTerm.toLowerCase())).map(item => (
                        <div key={item.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 flex flex-col sm:flex-row overflow-hidden group">

                            <div className="w-full sm:w-64 h-56 sm:h-auto bg-gray-100 relative shrink-0">
                                <img src={item.images[0]} alt={item.model} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                <div className="absolute top-4 left-4 z-10 bg-gray-900/90 text-white px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border border-gray-700">
                                    {item.category}
                                </div>
                                <div className="absolute bottom-4 left-4 text-white text-xs font-bold flex items-center gap-1">
                                    <FileText size={14} className="text-gray-300" /> {item.images.length} Photos
                                </div>
                            </div>

                            <div className="p-6 flex-1 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="text-lg font-black text-gray-900 leading-tight">{item.model}</h3>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.id}</p>
                                        </div>
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm border ${item.status === 'approved' ? 'bg-green-50 text-green-700 border-green-200' :
                                            item.status === 'pending' ? 'bg-orange-50 text-orange-700 border-orange-200 animate-pulse' :
                                                'bg-red-50 text-red-700 border-red-200'
                                            }`}>
                                            {item.status}
                                        </span>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-y-3 text-sm">
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <User size={16} className="text-gray-400" />
                                            <span className="font-semibold truncate" title={item.owner}>{item.owner}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <IndianRupee size={16} className="text-nature-600" />
                                            <span className="font-black text-gray-900">₹{item.pricePerHour}<span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">/hr</span></span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-600 col-span-2 mt-2 pt-3 border-t border-gray-100">
                                            {item.billDoc ? (
                                                <button onClick={() => setPreviewDoc({ type: 'RC Book / Bill', filename: item.billDoc, model: item.model })} className="flex flex-1 items-center justify-center gap-2 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl font-bold transition-colors border border-blue-200 text-xs shadow-sm">
                                                    <Eye size={16} /> View RC / Bill Document
                                                </button>
                                            ) : (
                                                <span className="text-xs text-gray-400 font-semibold mx-auto">No RC Book / Bill Uploaded</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 flex items-center gap-3">
                                    <button onClick={() => handleApprove(item.id)} disabled={item.status === 'approved'} className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 ${item.status === 'approved' ? 'bg-gray-50 text-gray-400 cursor-not-allowed border border-gray-200' : 'bg-green-600 hover:bg-green-500 text-white'}`}>
                                        <CheckCircle size={18} /> Approve
                                    </button>
                                    <button onClick={() => handleReject(item.id)} disabled={item.status === 'rejected'} className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all border flex items-center justify-center gap-2 ${item.status === 'rejected' ? 'bg-gray-50 text-gray-400 cursor-not-allowed border-gray-200' : 'bg-white hover:bg-red-50 text-red-600 border-red-200 hover:border-red-300'}`}>
                                        <XCircle size={18} /> Reject
                                    </button>
                                </div>
                            </div>
                        </div>
                    )))}
            </div>

            {!loading && equipments.length === 0 && (
                <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm mt-4">
                    <Tractor size={48} className="text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-black text-gray-900">No {filterStatus !== 'all' ? filterStatus : ''} equipment found</h3>
                    <p className="text-gray-500 mt-2 font-medium">Clear your search filters and try again.</p>
                </div>
            )}

            {previewDoc && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 sm:p-8" onClick={() => setPreviewDoc(null)}>
                    <div className="bg-white rounded-3xl w-full max-w-4xl max-h-full flex flex-col overflow-hidden shadow-2xl relative" onClick={e => e.stopPropagation()}>
                        <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
                            <div>
                                <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                                    <ShieldCheck size={24} className="text-nature-600" /> {previewDoc.type} — {previewDoc.model}
                                </h3>
                                <p className="text-xs text-gray-500 mt-1 font-bold uppercase tracking-widest">Secure Document Preview • View Only Mode</p>
                            </div>
                            <button onClick={() => setPreviewDoc(null)} className="p-2 bg-white border border-gray-200 text-gray-500 hover:text-gray-900 rounded-xl hover:bg-gray-100 transition-colors"><X size={20} /></button>
                        </div>
                        <div className="flex-1 overflow-auto bg-gray-100 p-2 sm:p-8 flex items-center justify-center min-h-[260px] sm:min-h-[400px]">
                            {previewDoc.filename ? (
                                <div className="bg-white w-full max-w-2xl shadow-lg border border-gray-200 rounded-xl overflow-hidden relative">
                                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-10 z-10">
                                        <div className="transform -rotate-45 text-4xl font-black tracking-widest whitespace-nowrap">CONFIDENTIAL • DO NOT COPY</div>
                                    </div>
                                    {previewLoading ? (
                                        <div className="h-64 flex items-center justify-center text-sm font-semibold text-gray-500">Loading secure file…</div>
                                    ) : previewError ? (
                                        <div className="h-64 flex items-center justify-center flex-col gap-3 text-gray-500 p-4 text-center">
                                            <FileText size={48} />
                                            <p className="font-bold">Preview unavailable</p>
                                        </div>
                                    ) : previewUrl && previewDoc.filename.toLowerCase().endsWith('.pdf') ? (
                                        <iframe title={`${previewDoc.type} document`} src={previewUrl} className="w-full h-[65vh] min-h-[300px]" />
                                    ) : previewUrl ? (
                                        <img src={previewUrl} alt={`${previewDoc.type} document`} className="w-full h-auto max-h-[65vh] object-contain" />
                                    ) : null}
                                </div>
                            ) : (
                                <div className="text-center text-gray-400">
                                    <FileText size={64} className="mx-auto mb-4" />
                                    <p className="font-bold">No document uploaded</p>
                                </div>
                            )}
                        </div>
                        <div className="p-4 sm:p-6 border-t border-gray-100 bg-white flex justify-end shrink-0">
                            <button className="px-6 py-2.5 bg-gray-900 text-white hover:bg-gray-800 rounded-xl font-bold shadow-md transition-colors" onClick={() => setPreviewDoc(null)}>
                                Close Viewer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EquipmentApprovals;
