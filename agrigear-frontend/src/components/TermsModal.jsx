import React from 'react';
import { X } from 'lucide-react';

const TermsModal = ({ isOpen, onClose, role }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h3 className="text-2xl font-bold text-gray-900">
                        {role === 'farmer' ? 'Farmer Terms & Conditions' : 'Owner Terms & Conditions'}
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-grow text-gray-600 space-y-4">
                    <p className="font-semibold text-gray-800">Welcome to AGRIGEAR. By registering, you agree to the following terms:</p>

                    {role === 'farmer' ? (
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong>Document Authenticity:</strong> You attest that the Aadhar Card and Driving License provided are valid and belong to you.</li>
                            <li><strong>Equipment Handling:</strong> You agree to handle rented equipment with utmost care and use it strictly for agricultural purposes.</li>
                            <li><strong>Liability:</strong> Any damages to the equipment during the active rental period will be your responsibility.</li>
                            <li><strong>Payment & Verification:</strong> You must verify the equipment upon physical receipt and complete the payment before the rental is considered active.</li>
                            <li><strong>Timeliness:</strong> Equipment must be returned by the agreed-upon end time to avoid late fees.</li>
                        </ul>
                    ) : (
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong>Document & Ownership Authenticity:</strong> You attest that all personal documents and equipment bills/documents provided are genuine.</li>
                            <li><strong>Equipment Maintenance:</strong> You are responsible for ensuring listed equipment safely operates and is maintained well prior to handover.</li>
                            <li><strong>Accurate Listing:</strong> You agree to provide accurate photos (minimum 3), pricing, and locations for your equipment.</li>
                            <li><strong>Scheduling Approvals:</strong> You must respond to booking requests promptly. An unapproved request will expire after 24 hours.</li>
                            <li><strong>Platform Fees:</strong> You agree that AGRIGEAR reserves the right to charge nominal service fees on completed rentals.</li>
                        </ul>
                    )}

                    <p className="mt-6 pt-4 border-t border-gray-100 text-sm italic">
                        AGRIGEAR reserves the right to suspend or terminate accounts that violate these terms or provide fraudulent documentation.
                    </p>
                </div>

                <div className="p-6 bg-gray-50 border-t border-gray-100 shrink-0">
                    <button onClick={onClose} className="w-full sm:w-auto px-6 py-2 bg-nature-600 hover:bg-nature-700 text-white font-medium rounded-xl transition-colors">
                        Understood & Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TermsModal;
