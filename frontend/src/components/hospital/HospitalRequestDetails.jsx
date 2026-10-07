import React from 'react';
import { IoClose } from 'react-icons/io5';
import { MdOutlineLocationOn } from 'react-icons/md';
import { useApproveHospitalRequestMutation, useRejectHospitalRequestMutation } from '../../services/hospitalApi';

function HospitalRequestDetails({ details, onClose }) {
    const [approveRequest, { isLoading: approvalLoading, error: approvalError }] = useApproveHospitalRequestMutation();
    const [rejectRequest, { isLoading: rejectionLoading, error: rejectionError }] = useRejectHospitalRequestMutation();

    if (!details) return null;

    const onApprove = async (id) => {
        const response = await approveRequest(JSON.stringify(id)).unwrap();
        console.log(response);
    }

    const onReject = async (id) => {
        const response = await rejectRequest(JSON.stringify(id)).unwrap();
        console.log(response)
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >

                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            Hospital Request Details
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Review the submitted hospital information.
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                        aria-label="Close"
                    >
                        <IoClose size={24} />
                    </button>
                </div>

                <div className="space-y-6 p-6">

                    {/* Hospital Information */}
                    <section>
                        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
                            Hospital Information
                        </h3>

                        <div className="grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">

                            <DetailItem
                                label="Hospital Name"
                                value={details.hospitalName}
                            />

                            <DetailItem
                                label="Registration Number"
                                value={details.registrationNo}
                            />

                            <DetailItem
                                label="Hospital Phone"
                                value={details.hospitalPhone}
                            />

                            <DetailItem
                                label="Hospital Email"
                                value={details.hospitalEmail}
                            />

                        </div>
                    </section>


                    {/* Administrator Information */}
                    <section>
                        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
                            Administrator Information
                        </h3>

                        <div className="grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">

                            <DetailItem
                                label="Admin Email"
                                value={details.adminEmail}
                            />

                            <DetailItem
                                label="Request Status"
                                value={details.status}
                            />

                        </div>
                    </section>


                    {/* Address */}
                    <section>
                        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
                            Hospital Address
                        </h3>

                        <div className="rounded-xl bg-gray-50 p-4">

                            <div className="flex gap-3">
                                <MdOutlineLocationOn
                                    className="mt-0.5 shrink-0 text-emerald-600"
                                    size={22}
                                />

                                <div className="space-y-1 text-sm text-gray-700">

                                    <p>
                                        {details.address?.addressLine || 'N/A'}
                                    </p>

                                    <p>
                                        {details.address?.city}
                                        {details.address?.state &&
                                            `, ${details.address.state}`}
                                    </p>

                                    <p>
                                        {details.address?.country}
                                        {details.address?.pinCode &&
                                            ` - ${details.address.pinCode}`}
                                    </p>

                                </div>
                            </div>

                        </div>
                    </section>


                    <section>
                        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
                            Request Information
                        </h3>

                        <div className="grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">

                            <DetailItem
                                label="Submitted On"
                                value={
                                    details.createdAt
                                        ? new Date(details.createdAt).toLocaleString(
                                            'en-GB',
                                            {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                                hour12: true
                                            }
                                        )
                                        : 'N/A'
                                }
                            />

                            <DetailItem
                                label="Request ID"
                                value={details.id}
                            />

                        </div>
                    </section>

                </div>

                <div className="sticky bottom-0 border-t border-gray-200 bg-white px-6 py-4">
                    <div className="flex justify-end items-center gap-4">
                        <div className='flex flex-wrap gap-2'>

                            {details.status === "PENDING" &&
                                <>
                                    <button
                                        onClick={() => {
                                            onApprove(details.id);
                                            onClose();
                                        }}
                                        className="rounded-md bg-emerald-600 px-3 py-1.5 text-md font-semibold text-white shadow-sm hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 transition-colors"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => {
                                            onReject(details.id);
                                            onClose();
                                        }}
                                        className="rounded-md bg-white px-4 py-2 text-md font-semibold text-rose-900 ring-1 ring-inset ring-rose-200 hover:bg-rose-50 hover:ring-rose-300 transition-colors"
                                    >
                                        Reject
                                    </button>
                                </>
                            }
                            <button
                                onClick={onClose}
                                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-md font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                Close
                            </button>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}


function DetailItem({ label, value }) {
    return (
        <div>
            <p className="text-xs font-medium text-gray-500">
                {label}
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-900 break-words">
                {value || 'N/A'}
            </p>
        </div>
    );
}

export default HospitalRequestDetails