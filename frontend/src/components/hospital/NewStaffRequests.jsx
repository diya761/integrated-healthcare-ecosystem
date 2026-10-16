import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
    useApproveStaffRequestMutation,
    useRejectStaffRequestMutation,
    useViewStaffRequestsQuery
} from '../../services/hospitalStaffApi';
import ResponseHandler from '../auth/ResponseHandler';

function NewStaffRequests() {
    const { user } = useSelector(state => state.auth);
    const ifHospitalAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).flat().includes("ROLE_HOSPITAL_ADMIN")
        : false;

    const hospitalId = ifHospitalAdmin && Object.keys(user.hospitalRoles).find(
        key => user.hospitalRoles[key].includes("ROLE_HOSPITAL_ADMIN")
    );

    const { data: staffRequests, isLoading, isError, error } = useViewStaffRequestsQuery(hospitalId, {
        skip: !hospitalId,
    });

    console.log(staffRequests);


    const [filterVal, setFilterVal] = useState("PENDING");

    const [approve, { isLoading: approvingRequest, error: approvalError }] = useApproveStaffRequestMutation();
    const [reject, { isLoading: rejectingRequest, error: rejectionError }] = useRejectStaffRequestMutation();

    const handleApprove = async (requestId) => {
        console.log(requestId);
        const response = await approve(requestId).unwrap();
        console.log(response);
    };

    const handleReject = async (requestId) => {
        const response = await reject(requestId).unwrap();
        console.log(response);
    };

    // Highlight the active filter button
    const getButtonStyles = (value) => {
        const baseStyles = "px-4 py-2 text-sm font-semibold rounded-lg transition-all";
        const activeStyles = "bg-white text-slate-900 shadow-sm border border-slate-400/40";
        const inactiveStyles = "text-slate-600 hover:text-slate-900 hover:bg-white/90";

        return filterVal === value
            ? `${baseStyles} ${activeStyles}`
            : `${baseStyles} ${inactiveStyles}`;
    };

    return (
        <ResponseHandler error={error} isLoading={isLoading} loaderMsg={"Loading requests..."}>
            <div className="p-6 max-w-7xl mx-auto min-h-screen bg-slate-50/50">
                {/* Header Section */}
                <div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between border-b border-slate-200 pb-5 gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Staff Onboarding Requests</h1>
                            {staffRequests && staffRequests.length > 0 && (
                                <span className="inline-flex items-center gap-x-1.5 rounded-lg bg-amber-50 px-2 py-1 text-sm font-semibold text-amber-800 ring-2 ring-inset ring-amber-600/20">
                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-700 animate-pulse" />
                                    {staffRequests.filter(request => request.status === "PENDING").length} Pending
                                </span>
                            )}
                        </div>
                        <p className="mt-1.5 text-sm text-slate-500">
                            Manage, review, and approve incoming staff membership requests for your hospital.
                        </p>
                    </div>

                    <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start lg:self-center border border-slate-300/60">
                        <button
                            className={getButtonStyles('APPROVED')}
                            onClick={() => setFilterVal('APPROVED')}
                        >
                            Approved
                        </button>
                        <button
                            className={getButtonStyles('REJECTED')}
                            onClick={() => setFilterVal('REJECTED')}
                        >
                            Rejected
                        </button>
                        <button
                            className={getButtonStyles('ALL')}
                            onClick={() => setFilterVal('ALL')}
                        >
                            All Requests
                        </button>
                        <button
                            className={getButtonStyles('PENDING')}
                            onClick={() => setFilterVal('PENDING')}
                        >
                            Pending
                        </button>
                    </div>
                </div>

                {!staffRequests || staffRequests.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 shadow-sm max-w-6xl mx-auto mt-8">
                        <svg className="mx-auto h-12 w-12 text-slate-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <h3 className="mt-4 text-md font-semibold text-slate-900">No requests found</h3>
                        <p className="mt-1 text-md text-slate-500 px-4">There are currently no outstanding onboarding requests waiting for review.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {staffRequests
                            .filter(request => (filterVal !== "ALL" ? request.status === filterVal : request))
                            .map((request) => (
                                <div key={request.requestId} className="bg-white rounded-xl shadow-sm border border-slate-200/80 p-5 hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between group" >
                                    <div>
                                        <div className="flex justify-between items-start mb-4 gap-2">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="h-10 w-10 rounded-lg bg-green-50 text-green-800 flex items-center justify-center font-bold text-md uppercase flex-shrink-0 group-hover:bg-green-100 transition-colors">
                                                    {request.userName ? request.userName.substring(0, 2) : 'ST'}
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="font-bold text-lg text-slate-900 truncate" title={request.userName}>
                                                        {request.userName || 'Unnamed User'}
                                                    </h3>
                                                    <p className="text-sm font-medium text-bg-primary/90 mt-1">{request.roleName || 'N/A'}</p>
                                                </div>
                                            </div>
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-sm font-semibold tracking-wide uppercase shadow-sm flex-shrink-0 ${request.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20' : request.status === 'PENDING' ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20' : request.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20' : 'bg-gray-50 text-gray-700 ring-1 ring-inset ring-gray-600/20'}`}>
                                                {request.status || 'UNKNOWN'}
                                            </span>
                                        </div>

                                        {request.deptName && request.consultationFee && (
                                            <div className="bg-gray-50 rounded-xl p-2 m-1 border border-slate-100 flex flex-col">
                                                <div className="text-sm text-slate-700 space-y-1">
                                                    <strong className="text-slate-800">{request.deptName} Department: </strong> ₹{String(request.consultationFee)}
                                                </div>

                                            </div>
                                        )}

                                        {request.labName && (
                                            <div className="bg-gray-50 rounded-xl p-2 m-1 border border-slate-100 flex flex-col">
                                                <div className="text-sm text-slate-700 space-y-1">
                                                    <strong className="text-slate-800">Laboratory: {request.labName}</strong>
                                                </div>

                                            </div>
                                        )}

                                        {request.pharmacyName && (
                                            <div className="bg-gray-50 rounded-xl p-2 m-1 border border-slate-100 flex flex-col">
                                                <div className="text-sm text-slate-700 space-y-1">
                                                    <strong className="text-slate-800">Pharmacy: {request.pharmacyName}</strong>
                                                </div>

                                            </div>
                                        )}
                                        {console.log(request)
                                        }

                                        {request.metadata && Object.entries(request.metadata).filter(([key, value]) => (String(value) !== "" && value !== null && value !== 0)).length > 0 && (
                                            <div className="bg-gray-50 rounded-xl p-4 border border-slate-100 flex flex-col">
                                                <div className="text-sm text-slate-700 space-y-2">
                                                    {Object.entries(request.metadata).filter(([key, value]) => (String(value) !== "" && value !== null && value !== 0))
                                                        .map(([key, value]) => (
                                                            <p key={key}>
                                                                <strong className="text-slate-800">{key}: </strong> {String(value)}
                                                            </p>
                                                        ))}
                                                </div>
                                            </div>
                                        )}


                                        <div className="mt-2 space-y-1 text-md text-slate-600 border-t border-slate-100 pt-1">
                                            <div className="flex items-center justify-between text-sm py-0.5">
                                                <span className="font-medium text-slate-800">Age</span>
                                                <span className="font-semibold text-slate-900 bg-gray-50 px-2 py-0.5 rounded">{request.age || 'N/A'}</span>
                                            </div>
                                            <div className="flex items-center justify-between text-sm py-0.5">
                                                <span className="font-medium text-slate-800">Phone</span>
                                                <span className="text-slate-900 font-medium">{request.userPhone || 'N/A'}</span>
                                            </div>
                                            <div className="flex flex-col gap-0.5 pt-1">
                                                <span className="text-sm font-medium text-slate-800">Email Address</span>
                                                <span className="text-sm text-slate-900 font-medium truncate bg-slate-50/50 p-1.5 rounded border border-slate-100" title={request.userEmail}>
                                                    {request.userEmail || 'N/A'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    {request.status === "PENDING" && (
                                        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                                            <button className="cursor-pointer px-3.5 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-all" onClick={() => handleReject(request.requestId)}>
                                                Dismiss
                                            </button>
                                            <button className="cursor-pointer px-3.5 py-2 text-sm font-semibold bg-green-800 text-white hover:bg-green-700 rounded-lg shadow-sm shadow-bg-primary/10 hover:shadow transition-all" onClick={() => handleApprove(request.requestId)}>
                                                Approve
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                    </div>
                )}
            </div>
        </ResponseHandler>
    );
}

export default NewStaffRequests;
