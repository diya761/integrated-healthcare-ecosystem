import React, { useEffect, useState } from 'react';
import { useApproveHospitalRequestMutation, useGetPendingRequestsQuery, useRejectHospitalRequestMutation } from '../../services/hospitalApi';
import { MdOutlineLocationOn } from "react-icons/md";
import Button from '../ui/Button';
import { Link } from 'react-router-dom';
import { FaArrowCircleRight } from 'react-icons/fa';
import { ImCross } from "react-icons/im";
import ResponseHandler from '../auth/ResponseHandler';
import Loader from '../ui/Loader';
import { TfiViewListAlt } from 'react-icons/tfi';

function PendingHospitalRequests({ dashboardView = false, setViewAllRequests }) {
    const { data: requests, isSuccess, isError, isLoading, error } = useGetPendingRequestsQuery();
    const [approveRequest, { isLoading: approvalLoading, isError: isApprovalError, error: approvalError }] = useApproveHospitalRequestMutation();
    const [rejectRequest, { isLoading: rejectionLoading, isError: isRejectionError, error: rejectionError }] = useRejectHospitalRequestMutation();

    const handleApproveRequest = async (id) => {
        const response = await approveRequest(JSON.stringify(id)).unwrap();
        console.log(response);
    }

    const handleRejectRequest = async (id) => {
        const response = await rejectRequest(JSON.stringify(id)).unwrap();
        console.log(response)
    }

    const recentRequests = isSuccess && dashboardView && requests
        ? [...requests]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 2)
        : requests || [];

    let dashboardError = "";
    const [closeAlert, setCloseAlert] = useState(false);

    useEffect(() => {
        if (isApprovalError || isRejectionError) {
            setCloseAlert(false);
        }
    }, [isApprovalError, isRejectionError]);

    if (isApprovalError) {
        dashboardError = (approvalError.status === 403)
            ? "Action not allowed. Please contact your administrator if you believe this is a mistake."
            : (approvalError?.data?.message || "Something went wrong. Please try again later.");
    }

    if (isRejectionError) {
        dashboardError = (rejectionError.status === 403)
            ? "Action not allowed. Please contact your administrator if you believe this is a mistake."
            : (rejectionError?.data?.message || "Something went wrong. Please try again later.");
        console.log(error)
    }

    return (
        <ResponseHandler error={error} isLoading={isLoading} loaderMsg={"Loading recent requests..."}>
            <div className="p-6 max-w-full mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">

                {dashboardError !== "" && !closeAlert && (
                    <div className="flex justify-between items-center gap-2 p-1.5 px-3 mb-4 max-w-full bg-red-50 border border-red-200 text-red-900 rounded-md shadow-sm text-sm" role="alert">
                        <div className="flex-1">
                            <span className="font-semibold">Error: </span>
                            <span>{dashboardError}</span>
                        </div>

                        <button
                            onClick={() => setCloseAlert(true)}
                            className="p-1 rounded-md hover:bg-red-100 transition-colors"
                            aria-label="Close alert"
                        >
                            <ImCross className="w-3 h-3" />
                        </button>
                    </div>
                )}
                {
                    (approvalLoading || rejectionLoading) && <Loader loaderMsg='Applying action...' />
                }

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-5">

                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-xl font-bold tracking-tight text-gray-950 sm:text-2xl">
                                Recent Hospital Requests
                            </h1>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 shadow-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                Total Pending: {requests?.length || 0}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 font-medium">
                            Review and approve new hospital onboarding registrations.
                        </p>
                    </div>

                    {dashboardView && (
                        <Link
                            to="/hospital-requests"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-bg-primary hover:bg-green-800 active:scale-98 shadow-sm transition-all duration-150 group"
                        >
                            <span>View All</span>
                            <FaArrowCircleRight className="text-base transform transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                    )}
                    
                    {!dashboardView && <button
                        type="button"
                        onClick={() => setViewAllRequests(true)}
                        className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition 
                            border-transparent bg-[#174D49] text-white hover:bg-[#1A6A56]
                            `}
                    >
                        <TfiViewListAlt size={13} />
                            All Requests
                    </button>}
                </div>

                {isSuccess && (!recentRequests || recentRequests.length === 0) ?
                    <div className="text-center p-8 bg-gray-50 border border-dashed border-gray-300 rounded-lg max-w-full mx-auto">
                        <p className="text-gray-600 font-medium">No pending recent registration requests found.</p>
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
                                {recentRequests?.map((request) => (
                                    <tr key={request.id} className="hover:bg-gray-50 transition-colors">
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
                                                {/* Clean indicator dot for context */}
                                                <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${request.status === 'APPROVED' ? 'bg-emerald-500' :
                                                    request.status === 'REJECTED' ? 'bg-rose-500' : 'bg-amber-500'
                                                    }`} />
                                                {request.status}
                                            </span>

                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm align-middle">
                                            <div className="flex items-center gap-3">
                                                {request.status === "PENDING" ? (
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleApproveRequest(request.id)}
                                                            className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 transition-colors"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleRejectRequest(request.id)}
                                                            className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 ring-1 ring-inset ring-rose-200 hover:bg-rose-50 hover:ring-rose-300 transition-colors"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${request.status === "APPROVED"
                                                        ? "bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20"
                                                        : "bg-gray-50 text-gray-600 ring-1 ring-inset ring-gray-500/10"
                                                        }`}>
                                                        {request.status}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>}
            </div >
        </ResponseHandler>

    );
}

export default PendingHospitalRequests;
