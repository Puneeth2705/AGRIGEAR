import React, { useState, useEffect } from 'react';
import { Search, CheckCircle, XCircle, FileText, AlertCircle, Eye, RefreshCw, ShieldCheck, X } from 'lucide-react';
import axios from 'axios';
import useSecureFile from '../../hooks/useSecureFile';

const UserApprovals = ({ type }) => {
    const isFarmer = type === 'farmers';

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [actionLoading, setActionLoading] = useState(null);

    const [previewDoc, setPreviewDoc] = useState(null);
    const previewPath = previewDoc?.filename
        ? `/api/admin/documents/${encodeURIComponent(previewDoc.filename)}`
        : null;
    const { url: previewUrl, loading: previewLoading, error: previewError } = useSecureFile(previewPath);

    const [rejectModal, setRejectModal] = useState(null);
    const [rejectReason, setRejectReason] = useState('');

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const role = isFarmer ? 'farmer' : 'owner';
            const res = await axios.get(`/api/admin/users/all?role=${role}&status=${filterStatus}`);
            setUsers(res.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [type, filterStatus]);

    const handleApprove = async (userId) => {
        setActionLoading(userId);
        try {
            await axios.post(`/api/admin/users/approve/${userId}`);
            setUsers(prev => prev.map(u => u.id === userId ? { ...u, verification_status: 'approved', rejection_reason: null } : u));
        } catch (error) {
            console.error('Error approving user:', error);
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (userId) => {
        setActionLoading(userId);
        try {
            await axios.post(`/api/admin/users/reject/${userId}`, { reason: rejectReason || 'Documents could not be verified.' });
            setUsers(prev => prev.map(u => u.id === userId ? { ...u, verification_status: 'rejected', rejection_reason: rejectReason } : u));
            setRejectModal(null);
            setRejectReason('');
        } catch (error) {
            console.error('Error rejecting user:', error);
        } finally {
            setActionLoading(null);
        }
    };

    const filteredUsers = users.filter(user => {
        const term = searchTerm.toLowerCase();
        return (
            user.name?.toLowerCase().includes(term) ||
            user.email?.toLowerCase().includes(term) ||
            String(user.id).includes(term)
        );
    });

    const getStatusBadge = (status) => {
        switch (status) {
            case 'approved':
                return { classes: 'bg-green-50 text-green-700 border-green-200', icon: CheckCircle };
            case 'rejected':
                return { classes: 'bg-red-50 text-red-700 border-red-200', icon: XCircle };
            default:
                return { classes: 'bg-yellow-50 text-yellow-700 border-yellow-200', icon: AlertCircle };
        }
    };

    const getDocFilename = (path) => {
        if (!path) return null;
        return path.replace(/\\/g, '/').split('/').pop();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight capitalize">{isFarmer ? 'Farmers Verification' : 'Owners Verification'}</h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium">Verify identity documents and manage {type} accounts.</p>
                </div>
                <button onClick={fetchUsers} className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold text-sm text-gray-700 transition-colors">
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>

            <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:p-6">
                <div className="relative w-full sm:max-w-md">
                    <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder={`Search ${type} by name, email or ID...`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-nature-500 outline-none transition-all"
                    />
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
                    <button onClick={() => setFilterStatus('all')} className={`min-h-10 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${filterStatus === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>All</button>
                    <button onClick={() => setFilterStatus('pending')} className={`min-h-10 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${filterStatus === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Pending</button>
                    <button onClick={() => setFilterStatus('approved')} className={`min-h-10 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${filterStatus === 'approved' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Approved</button>
                    <button onClick={() => setFilterStatus('rejected')} className={`min-h-10 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${filterStatus === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Rejected</button>
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-nature-600 mx-auto mb-4"></div>
                        <p className="text-gray-500 font-medium">Loading {type}...</p>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="p-12 text-center">
                        <AlertCircle size={40} className="mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 font-bold">No {type} found</p>
                        <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters.</p>
                    </div>
                ) : (
                    <>
                    <div className="grid gap-3 p-3 sm:hidden">
                        {filteredUsers.map(user => {
                            const badge = getStatusBadge(user.verification_status);
                            return (
                                <article key={user.id} className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h2 className="truncate font-extrabold text-gray-900">{user.name}</h2>
                                            <p className="mt-1 text-[10px] font-bold text-gray-400">ID: {user.id}</p>
                                        </div>
                                        <span className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[9px] font-extrabold uppercase tracking-wide shadow-sm ${badge.classes}`}>
                                            <badge.icon size={13} /> {user.verification_status}
                                        </span>
                                    </div>

                                    <div className="mt-3 grid gap-2 border-t border-gray-200 pt-3 text-sm">
                                        <p className="font-semibold text-gray-700">{user.phone}</p>
                                        <p className="break-all text-xs text-gray-500">{user.email}</p>
                                        {user.address && <p className="text-xs leading-relaxed text-gray-600">{user.address}</p>}
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-2 border-t border-gray-200 pt-3">
                                        {user.aadhar_path && (
                                            <button
                                                onClick={() => setPreviewDoc({ type: 'Aadhaar', filename: getDocFilename(user.aadhar_path), userName: user.name })}
                                                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 text-xs font-bold text-blue-700"
                                            >
                                                <Eye size={15} /> Aadhaar
                                            </button>
                                        )}
                                        {user.dl_path && (
                                            <button
                                                onClick={() => setPreviewDoc({ type: 'Driving License', filename: getDocFilename(user.dl_path), userName: user.name })}
                                                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-purple-100 bg-purple-50 px-3 text-xs font-bold text-purple-700"
                                            >
                                                <FileText size={15} /> License
                                            </button>
                                        )}
                                        {!user.aadhar_path && !user.dl_path && <span className="py-2 text-xs font-medium text-gray-400">No documents uploaded</span>}
                                    </div>

                                    <div className="mt-3 grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => handleApprove(user.id)}
                                            disabled={user.verification_status === 'approved' || actionLoading === user.id}
                                            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-green-200 bg-white px-2 text-xs font-bold text-green-700 shadow-sm disabled:cursor-not-allowed disabled:text-gray-300"
                                        >
                                            <CheckCircle size={16} /> Approve
                                        </button>
                                        <button
                                            onClick={() => { setRejectModal(user.id); setRejectReason(''); }}
                                            disabled={user.verification_status === 'rejected' || actionLoading === user.id}
                                            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-2 text-xs font-bold text-red-600 shadow-sm disabled:cursor-not-allowed disabled:text-gray-300"
                                        >
                                            <XCircle size={16} /> Reject
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    <div className="hidden overflow-x-auto sm:block">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 font-black uppercase tracking-wider text-[11px] text-gray-500">ID / Name</th>
                                    <th className="px-6 py-4 font-black uppercase tracking-wider text-[11px] text-gray-500">Contact Info</th>
                                    <th className="px-6 py-4 font-black uppercase tracking-wider text-[11px] text-gray-500">Address</th>
                                    <th className="px-6 py-4 font-black uppercase tracking-wider text-[11px] text-gray-500 text-center">Documents</th>
                                    <th className="px-6 py-4 font-black uppercase tracking-wider text-[11px] text-gray-500 text-center">Status</th>
                                    <th className="px-6 py-4 font-black uppercase tracking-wider text-[11px] text-gray-500 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredUsers.map(user => {
                                    const badge = getStatusBadge(user.verification_status);
                                    return (
                                        <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="font-extrabold text-gray-900">{user.name}</p>
                                                <p className="text-[10px] font-bold text-gray-400 mt-1">ID: {user.id}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-semibold text-gray-700">{user.phone}</p>
                                                <p className="text-xs text-gray-500 mt-1">{user.email}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-gray-600 truncate max-w-[200px]">{user.address}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex justify-center gap-2">
                                                    {user.aadhar_path && (
                                                        <button
                                                            onClick={() => setPreviewDoc({ type: 'Aadhaar', filename: getDocFilename(user.aadhar_path), userName: user.name })}
                                                            className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-blue-100 flex items-center gap-1.5 group"
                                                            title="View Aadhaar"
                                                        >
                                                            <Eye size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest hidden lg:block">Aadhaar</span>
                                                        </button>
                                                    )}
                                                    {user.dl_path && (
                                                        <button
                                                            onClick={() => setPreviewDoc({ type: 'Driving License', filename: getDocFilename(user.dl_path), userName: user.name })}
                                                            className="p-2 bg-purple-50 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors border border-purple-100 flex items-center gap-1.5 group"
                                                            title="View DL"
                                                        >
                                                            <FileText size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest hidden lg:block">DL</span>
                                                        </button>
                                                    )}
                                                    {!user.aadhar_path && !user.dl_path && (
                                                        <span className="text-xs text-gray-400 font-medium">No docs</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-widest shadow-sm border ${badge.classes}`}>
                                                    <badge.icon size={14} />
                                                    {user.verification_status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => handleApprove(user.id)}
                                                        disabled={user.verification_status === 'approved' || actionLoading === user.id}
                                                        className={`p-2 rounded-xl border transition-all ${user.verification_status === 'approved' ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' : 'bg-white text-green-600 border-green-200 hover:bg-green-50 hover:border-green-300 shadow-sm'}`}
                                                        title="Approve"
                                                    >
                                                        {actionLoading === user.id ? (
                                                            <div className="h-[18px] w-[18px] border-2 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
                                                        ) : (
                                                            <CheckCircle size={18} />
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => { setRejectModal(user.id); setRejectReason(''); }}
                                                        disabled={user.verification_status === 'rejected' || actionLoading === user.id}
                                                        className={`p-2 rounded-xl border transition-all ${user.verification_status === 'rejected' ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' : 'bg-white text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 shadow-sm'}`}
                                                        title="Reject"
                                                    >
                                                        <XCircle size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    </>
                )}

                {!loading && filteredUsers.length > 0 && (
                    <div className="p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between text-sm text-gray-500 font-medium">
                        <span>Showing {filteredUsers.length} {type}</span>
                    </div>
                )}
            </div>

            {previewDoc && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 sm:p-8" onClick={() => setPreviewDoc(null)}>
                    <div className="bg-white rounded-3xl w-full max-w-4xl max-h-full flex flex-col overflow-hidden shadow-2xl relative" onClick={e => e.stopPropagation()}>

                        <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
                            <div>
                                <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                                    <ShieldCheck size={24} className="text-nature-600" /> {previewDoc.type} — {previewDoc.userName}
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
                                        <div className="h-64 flex items-center justify-center text-sm font-semibold text-gray-500">Loading secure document…</div>
                                    ) : previewError ? (
                                        <div className="h-64 flex items-center justify-center flex-col gap-3 text-gray-500 p-4 text-center">
                                            <FileText size={48} />
                                            <p className="font-bold">Document preview unavailable</p>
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

                        <div className="p-4 sm:p-6 border-t border-gray-100 bg-white flex justify-end gap-3 shrink-0">
                            <button onClick={() => setPreviewDoc(null)} className="px-6 py-2.5 bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200 rounded-xl font-bold transition-colors">
                                Close
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {rejectModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={() => setRejectModal(null)}>
                    <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl" onClick={e => e.stopPropagation()}>
                        <h3 className="text-xl font-black text-gray-900 mb-2">Reject User</h3>
                        <p className="text-sm text-gray-500 font-medium mb-6">Provide a reason for rejection (optional).</p>
                        <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="e.g. Documents are unclear, wrong document type..."
                            rows={3}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all resize-none mb-6"
                        />
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setRejectModal(null)} className="px-6 py-2.5 bg-gray-100 text-gray-700 border border-gray-200 rounded-xl font-bold hover:bg-gray-200 transition-colors">
                                Cancel
                            </button>
                            <button
                                onClick={() => handleReject(rejectModal)}
                                disabled={actionLoading === rejectModal}
                                className="px-6 py-2.5 bg-red-600 text-white rounded-xl font-bold hover:bg-red-500 transition-colors shadow-md flex items-center gap-2"
                            >
                                {actionLoading === rejectModal ? (
                                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <XCircle size={18} />
                                )}
                                Reject User
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserApprovals;
