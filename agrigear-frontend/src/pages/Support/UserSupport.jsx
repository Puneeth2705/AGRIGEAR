import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { HelpCircle, Paperclip, Send, Clock, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

const UserSupport = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');
    const [attachment, setAttachment] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/api/support/tickets');
            setTickets(res.data);
        } catch (error) {
            console.error("Failed to fetch tickets", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { 
                setErrorMessage("File size must be less than 5MB");
                setAttachment(null);
                e.target.value = null;
            } else {
                setAttachment(file);
                setErrorMessage("");
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!subject.trim() || !description.trim()) {
            setErrorMessage("Subject and description are required.");
            return;
        }

        setIsSubmitting(true);
        setErrorMessage('');
        setSuccessMessage('');

        const formData = new FormData();
        formData.append('subject', subject);
        formData.append('description', description);
        if (attachment) {
            formData.append('attachment', attachment);
        }

        try {
            const res = await axios.post('/api/support/tickets', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            setSuccessMessage("Your issue has been submitted. Admin will respond shortly.");
            setSubject('');
            setDescription('');
            setAttachment(null);
            const fileInput = document.getElementById('attachment');
            if (fileInput) fileInput.value = '';

            fetchTickets(); 
        } catch (error) {
            console.error("Submission error", error);
            if (error.response && error.response.data && error.response.data.error) {
                setErrorMessage(error.response.data.error);
            } else {
                setErrorMessage("A network error occurred. Please try again.");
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
                return null;
        }
    };

    return (
        <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                        <HelpCircle className="text-nature-600" size={32} />
                        Support Center
                    </h1>
                    <p className="mt-2 text-sm font-medium text-gray-500">
                        Need help? Open a new ticket or check the status of your existing requests.
                    </p>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">

                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-6">
                        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                            <h2 className="text-lg font-bold text-gray-900">Create New Ticket</h2>
                        </div>

                        <div className="p-6">
                            {successMessage && (
                                <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-xl text-sm font-medium flex items-start gap-3">
                                    <CheckCircle className="flex-shrink-0 mt-0.5 text-green-600" size={18} />
                                    {successMessage}
                                </div>
                            )}

                            {errorMessage && (
                                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm font-medium flex items-start gap-3">
                                    <AlertCircle className="flex-shrink-0 mt-0.5 text-red-600" size={18} />
                                    {errorMessage}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Subject *</label>
                                    <input
                                        type="text"
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        placeholder="Brief summary of your issue"
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Problem Description *</label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Please provide details about your issue..."
                                        rows="5"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-nature-500/20 focus:border-nature-500 transition-all font-medium text-gray-900 resize-none"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Screenshot / Attachment (Optional)</label>
                                    <div className="relative">
                                        <input
                                            type="file"
                                            id="attachment"
                                            onChange={handleFileChange}
                                            accept=".jpg,.jpeg,.png,.pdf"
                                            className="hidden"
                                        />
                                        <label
                                            htmlFor="attachment"
                                            className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-gray-200 rounded-xl hover:bg-gray-50 hover:border-nature-400 transition-all cursor-pointer group"
                                        >
                                            <Paperclip size={18} className="text-gray-400 group-hover:text-nature-600" />
                                            <span className="text-sm font-semibold text-gray-600 group-hover:text-nature-700">
                                                {attachment ? attachment.name : "Attach a file (Max 5MB)"}
                                            </span>
                                        </label>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className={`w-full flex justify-center items-center gap-2 py-3.5 px-4 rounded-xl font-bold text-white transition-all shadow-md mt-6 ${isSubmitting ? 'bg-nature-400 cursor-not-allowed' : 'bg-nature-600 hover:bg-nature-500 hover:shadow-lg hover:-translate-y-0.5'
                                        }`}
                                >
                                    {isSubmitting ? (
                                        <><RefreshCw className="animate-spin" size={20} /> Submitting...</>
                                    ) : (
                                        <><Send size={18} /> Submit Ticket</>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <Clock className="text-nature-600" size={24} />
                            My Support Tickets
                        </h2>
                        <button
                            onClick={fetchTickets}
                            disabled={loading}
                            className="p-2 text-gray-500 hover:text-nature-600 bg-white hover:bg-nature-50 rounded-lg transition-colors border border-gray-200 shadow-sm"
                            title="Refresh Tickets"
                        >
                            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                        </button>
                    </div>

                    {loading ? (
                        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-nature-600 mx-auto mb-4"></div>
                            <p className="text-gray-500 font-medium">Loading your tickets...</p>
                        </div>
                    ) : tickets.length === 0 ? (
                        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm flex flex-col items-center justify-center">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                <HelpCircle size={32} className="text-gray-400" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-1">No Support Tickets Yet</h3>
                            <p className="text-gray-500 font-medium max-w-sm">
                                If you need assistance with AgriGear, use the form to submit a request and we'll help you out!
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {tickets.map((ticket) => (
                                <div key={ticket.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all">
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                                        <div>
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="text-sm font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md">ID: #{ticket.id}</span>
                                                <span className="text-sm font-semibold text-gray-500">
                                                    {new Date(ticket.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-900">{ticket.subject}</h3>
                                        </div>
                                        <div className="flex-shrink-0">
                                            {getStatusBadge(ticket.status)}
                                        </div>
                                    </div>

                                    <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 font-medium mb-4">
                                        {ticket.description}
                                    </div>

                                    {ticket.admin_reply && (
                                        <div className="bg-green-50/50 border border-green-100 rounded-xl p-4 relative mt-4">
                                            <div className="absolute -top-3 left-4 bg-white px-2 text-xs font-black tracking-wider text-green-700 uppercase border border-green-100 rounded-full">
                                                Admin Reply
                                            </div>
                                            <p className="text-sm text-gray-800 font-medium mt-1 whitespace-pre-wrap">
                                                {ticket.admin_reply}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default UserSupport;
