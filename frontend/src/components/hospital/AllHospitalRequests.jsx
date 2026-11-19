import React, { useState } from 'react';
import { useGetAllHospitalRequestsQuery } from '../../services/hospitalApi';
import { MdOutlineLocationOn } from "react-icons/md";
import Button from '../ui/Button';
import { Link } from 'react-router-dom';
import { FaArrowCircleRight } from 'react-icons/fa';
import HospitalRequestDetails from './HospitalRequestDetails';
import ResponseHandler from '../auth/ResponseHandler';
import { TfiViewListAlt } from 'react-icons/tfi';

function NewHospitalRequests({setViewAllRequests}) {
    const { data: requests, isSuccess, isError, isLoading, error } = useGetAllHospitalRequestsQuery();

    const [selectedRequest, setSelectedRequest] = useState(null);

    const viewDetails = (request) => {
        setSelectedRequest(request);
    }

    const onClose = () => {
        setSelectedRequest(null);
    }

    return (
        <ResponseHandler error={error} isLoading={isLoading} loaderMsg={"Loading requests..."}>

            <div className="p-6 max-w-full mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-5">

                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-xl font-bold tracking-tight text-gray-950 sm:text-2xl">
                                Hospital Onboarding Requests
                            </h1>
                        </div>
                        <p className="text-sm text-gray-500 font-medium">
                            All hospital onboarding requests.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setViewAllRequests(false)}
                        className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition 
                            border-transparent bg-[#174D49] text-white hover:bg-[#1A6A56]
                            `}
                    >
                        <TfiViewListAlt size={13} />
                            New Hospital Requests
                    </button>

                </div>
                {isSuccess && (!requests || requests.length === 0) ?
                    <div className="text-center p-8 bg-gray-50 border border-dashed border-gray-300 rounded-lg max-w-full mx-auto">
                        <p className="text-gray-500 font-medium">No pending registration requests found.</p>
                    </div>
                    :
                    <div className="overflow-x-auto shadow ring-1 ring-black ring-opacity-5 rounded-lg">
                        <table className="min-w-full divide-y divide-gray-300 bg-white">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider sm:pl-6">
                                        Hospital Info
                                    </th>
                                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Admin Email
                                    </th>
                                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Location
                                    </th>
                                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Created At
                                    </th>
                                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th scope="col" className="px-3 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {requests?.map((request) => (
                                    <tr
                                        key={request.id}
                                        className="hover:bg-gray-50 transition-colors"
                                    >
                                        {/* Hospital Name, Reg No & Phone */}
                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 sm:pl-6">
                                            <div className="font-semibold text-gray-900">{request.hospitalName || 'N/A'}</div>
                                            <div className="text-xs text-gray-500 mt-0.5">Reg No: {request.registrationNo}</div>
                                            <div className="text-xs text-gray-500">{request.hospitalPhone}</div>
                                        </td>

                                        {/* Emails */}
                                        <td className="px-3 py-4 text-sm text-gray-500">
                                            <div className="text-gray-900 font-medium">{request.adminEmail}</div>
                                            <div className="text-xs text-gray-400">{request.hospitalEmail}</div>
                                        </td>

                                        {/* Address Snippet */}
                                        <td className="px-3 py-4 text-sm text-gray-500 max-w-xs" title={request.address?.addressLine}>
                                            <div className="truncate font-medium text-gray-900">
                                                {request.address?.addressLine || 'N/A'}
                                            </div>
                                            <div className="truncate text-xs text-gray-500 mt-0.5">
                                                {request.address?.city && `${request.address.city}, `}
                                                {request.address?.state}
                                                {request.address?.pinCode && ` - ${request.address.pinCode}`}
                                            </div>
                                        </td>

                                        {/* Date Formatted */}
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {request.createdAt ? (
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-gray-900 font-medium">
                                                        {new Date(request.createdAt).toLocaleDateString('en-GB', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </span>
                                                    <span className="text-xs text-gray-400">
                                                        {new Date(request.createdAt).toLocaleDateString('en-GB', {
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                            hour12: true
                                                        })}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 italic">N/A</span>
                                            )}
                                        </td>

                                        {/* Status Badge */}
                                        <td className="whitespace-nowrap px-3 py-4 text-sm align-middle">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${request.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                                                request.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 ring-rose-600/20' :
                                                    'bg-amber-50 text-amber-800 ring-amber-600/20' /* Defaults to Pending/Yellow styling */
                                                }`}>
                                                <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${request.status === 'APPROVED' ? 'bg-emerald-500' :
                                                    request.status === 'REJECTED' ? 'bg-rose-500' : 'bg-amber-500'
                                                    }`} />
                                                {request.status}
                                            </span>

                                        </td>

                                        <td className="whitespace-nowrap px-3 py-4 text-sm align-middle">
                                            <button
                                                onClick={() => viewDetails(request)}
                                                className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors"
                                            >
                                                View Details
                                            </button>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>
                }

                {/* Modal */}
                {selectedRequest && (
                    <HospitalRequestDetails
                        details={selectedRequest}
                        onClose={onClose}
                    />
                )}
            </div>
        </ResponseHandler>
    );
}

export default NewHospitalRequests;