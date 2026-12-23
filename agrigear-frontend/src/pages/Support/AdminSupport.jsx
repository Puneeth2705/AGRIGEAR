import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import axios from 'axios';
import useSecureFile from '../../hooks/useSecureFile';
import { RefreshCw, Eye, MessageSquare, CheckCircle, AlertCircle, X, Paperclip, Send } from 'lucide-react';

const AdminSupport = () => {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalTickets, setTotalTickets] = useState(0);

    const [replyModalOpen, setReplyModalOpen] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const attachmentFilename = selectedTicket?.attachment_path?.replace(/\\/g, '/').split('/').pop();
    const attachmentPath = attachmentFilename
        ? `/api/admin/documents/${encodeURIComponent(attachmentFilename)}`
        : null;
    const { url: attachmentUrl, loading: attachmentLoading, error: attachmentError } = useSecureFile(attachmentPath);
    const [replyText, setReplyText] = useState('');
    const [newStatus, setNewStatus] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [replyError, setReplyError] = useState('');

    useEffect(() => {
        fetchTickets();
    }, [page]);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`/api/support/tickets/all?page=${page}&per_page=10`);
            setTickets(res.data.tickets);
            setTotalPages(res.data.pages);
            setTotalTickets(res.data.total);
        } catch (error) {
            console.error("Failed to fetch tickets", error);
        } finally {
            setLoading(false);
        }
    };

    const openReplyModal = (ticket) => {
        setSelectedTicket(ticket);
        setNewStatus(ticket.status);
        setReplyText(ticket.admin_reply || '');
        setReplyError('');
        setReplyModalOpen(true);
    };

    const closeReplyModal = () => {
        setReplyModalOpen(false);
        setSelectedTicket(null);
    };

    const handleReplySubmit = async (e) => {
        e.preventDefault();

        if (!newStatus) {
            setReplyError("Please select a status.");
            return;
        }

        setIsSubmitting(true);
        setReplyError('');

        try {
            const res = await axios.put(`/api/support/tickets/${selectedTicket.id}/reply`, {
                status: newStatus,
                reply: replyText
            });

            closeReplyModal();
            fetchTickets(); 
        } catch (error) {
            console.error("Submission error", error);
            if (error.response && error.response.data && error.response.data.error) {
                setReplyError(error.response.data.error);
            } else {
                setReplyError("A network error occurred. Please try again.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'open':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 border border-yellow-200">
                        <AlertCircle size={12} /> Open
                    </span>
                );
            case 'in_progress':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                        <RefreshCw size={12} className="animate-spin-slow" /> In Progress
                    </span>
                );
            case 'resolved':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
                        <CheckCircle size={12} /> Resolved
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800 border border-gray-200">
                        Unknown
                    </span>
                );
        }
    };

    return (
        <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                        <MessageSquare className="text-nature-600" size={32} />
                        Support Management
                    </h1>
                    <p className="mt-2 text-sm font-medium text-gray-500">
                        Review and resolve {totalTickets} support tickets from Farmers and Owners.
                    </p>
                </div>
                <button
                    onClick={() => fetchTickets()}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-all shadow-sm"
                >
                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-500 uppercase tracking-widest">ID / User</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-500 uppercase tracking-widest">Subject</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-500 uppercase tracking-widest text-center">Status</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-500 uppercase tracking-widest text-center">Date</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-500 uppercase tracking-widest text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="p-12 text-center text-gray-500 font-medium">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nature-600 mx-auto mb-3"></div>
                                        Fetching tickets...
                                    </td>
                                </tr>
                            ) : tickets.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-12 text-center">
                                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <CheckCircle size={32} className="text-gray-400" />
                                        </div>
                                        <p className="text-gray-900 font-bold mb-1">Inbox Zero!</p>
                                        <p className="text-gray-500 text-sm">There are no support tickets in the system.</p>
                                    </td>
                                </tr>
                            ) : (
                                tickets.map((ticket) => (
                                    <tr key={ticket.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900">#{ticket.id} &bull; {ticket.user_name}</div>
                                            <div className="text-xs font-bold text-gray-500 uppercase mt-1">
                                                {ticket.user_role}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900 line-clamp-1" title={ticket.subject}>{ticket.subject}</div>
                                            <div className="text-sm text-gray-500 line-clamp-1" title={ticket.description}>{ticket.description}</div>
                                            {ticket.attachment_path && (
                                                <div className="flex items-center gap-1 mt-1 text-xs font-bold text-nature-600">
                                                    <Paperclip size={12} /> Contains Attachment
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {getStatusBadge(ticket.status)}
                                        </td>
                                        <td className="px-6 py-4 text-center whitespace-nowrap text-sm font-semibold text-gray-500">
                                            {new Date(ticket.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => openReplyModal(ticket)}
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-200 text-gray-700 hover:border-nature-500 hover:text-nature-600 rounded-xl font-bold text-sm transition-all"
                                            >
                                                <Eye size={16} /> View / Reply
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">
                            Page <span className="font-bold text-gray-900">{page}</span> of <span className="font-bold text-gray-900">{totalPages}</span>
                        </span>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="px-4 py-2 font-bold text-sm rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="px-4 py-2 font-bold text-sm rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {replyModalOpen && selectedTicket && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm" onClick={closeReplyModal}></div>
                    <div className="relative bg-white rounded-3xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <h2 className="text-xl font-black text-gray-900">Ticket #{selectedTicket.id} - {selectedTicket.subject}</h2>
                            <button onClick={closeReplyModal} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto custom-scrollbar">
                            <div className="mb-6">
                                <span className="text-xs font-extrabold text-nature-600 uppercase tracking-widest mb-1 block">Created by</span>
                                <div className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                    {selectedTicket.user_name}
                                    <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-md text-[10px] uppercase">{selectedTicket.user_role}</span>
                                </div>
                            </div>

                            <div className="mb-6 bg-gray-50 p-5 rounded-2xl border border-gray-100">
                                <span className="text-xs font-extrabold text-gray-500 uppercase tracking-widest mb-2 block">Description</span>
                                <p className="text-gray-800 text-sm whitespace-pre-wrap">{selectedTicket.description}</p>
                            </div>

                            {selectedTicket.attachment_path && (
                                <div className="mb-6">
                                    {attachmentUrl ? (
                                        <a href={attachmentUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-xl font-bold text-sm transition-colors">
                                            <Paperclip size={16} /> View Attachment
                                        </a>
                                    ) : (
                                        <span className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-500" role={attachmentError ? 'alert' : undefined}>
                                            <Paperclip size={16} /> {attachmentError ? 'Attachment unavailable' : attachmentLoading ? 'Loading attachment…' : 'Attachment unavailable'}
                                        </span>
                                    )}
                                </div>
                            )}

                            <form onSubmit={handleReplySubmit} className="space-y-5 pt-4 border-t border-gray-100">
                                {replyError && (
                                    <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm font-medium flex items-start gap-3">
                                        <AlertCircle className="flex-shrink-0 mt-0.5 text-red-600" size={18} />
                                        {replyError}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Ticket Status</label>
                                    <div className="flex flex-wrap gap-3">
                                        {['open', 'in_progress', 'resolved'].map((status) => (
                                            <button
                                                type="button"
                                                key={status}
                                                onClick={() => setNewStatus(status)}
                                                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border-2 ${newStatus === status
                                                    ? 'bg-nature-50 border-nature-500 text-nature-700 shadow-sm'
                                                    : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                                                    }`}
                                            >
                                                {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Admin Reply</label>
                                    <textarea
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder="Enter your response here. This will be visible to the user."
                                        rows="4"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 resize-none"
                                    ></textarea>
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={closeReplyModal}
                                        className="px-5 py-2.5 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-white transition-all shadow-md ${isSubmitting ? 'bg-nature-400 cursor-not-allowed' : 'bg-nature-600 hover:bg-nature-500 hover:shadow-lg hover:-translate-y-0.5'
                                            }`}
                                    >
                                        {isSubmitting ? <RefreshCw className="animate-spin" size={18} /> : <Send size={18} />}
                                        {isSubmitting ? 'Saving...' : 'Send Reply & Save'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminSupport;
