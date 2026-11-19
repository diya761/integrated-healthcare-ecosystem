import React, { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    useApplyLeaveMutation,
    useCancelLeaveMutation,
    useViewMyLeavesQuery,
} from "../../services/leaveApi";
import { leaveSchema } from "../../schemas/requestSchema";


const ITEMS_PER_PAGE = 10;

const UserLeaveManagement = () => {
    const hospitalRoles = useSelector((state) => state.auth?.user?.hospitalRoles) || {};

    // Flatten/Extract all unique roles with their respective hospital mapping
    const allRolesList = useMemo(() => {
        const roleMap = [];
        Object.entries(hospitalRoles).forEach(([hId, roles]) => {
            if (Array.isArray(roles)) {
                roles.forEach((role) => {
                    roleMap.push({ roleName: role, hospitalId: hId });
                });
            }
        });
        return roleMap;
    }, [hospitalRoles]);

    // Unique list of role names to display in dropdown
    const uniqueRoles = useMemo(() => {
        return [...new Set(allRolesList.map((item) => item.roleName))];
    }, [allRolesList]);

    const [feedback, setFeedback] = useState({ type: "", message: "" });
    const [currentPage, setCurrentPage] = useState(1);
    const [cancellingId, setCancellingId] = useState(null);

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(leaveSchema),
        defaultValues: {
            hospitalId: "",
            roleName: uniqueRoles.length === 1 ? uniqueRoles[0] : "",
            startDate: "",
            endDate: "",
            reason: "",
        },
    });

    const selectedRoleName = watch("roleName");
    const startDateValue = watch("startDate");

    // Automatically assign hospitalId when roleName changes
    useEffect(() => {
        if (selectedRoleName) {
            const match = allRolesList.find((item) => item.roleName === selectedRoleName);
            if (match) {
                setValue("hospitalId", match.hospitalId);
            }
        } else {
            setValue("hospitalId", "");
        }
    }, [selectedRoleName, allRolesList, setValue]);

    // Auto-select role if only one exists
    useEffect(() => {
        if (uniqueRoles.length === 1 && !selectedRoleName) {
            setValue("roleName", uniqueRoles[0]);
        }
    }, [uniqueRoles, selectedRoleName, setValue]);

    const {
        data: leavesResponse,
        isLoading: isFetchingLeaves,
        isError: isFetchError,
    } = useViewMyLeavesQuery();


    // Handle wrapped API responses safely
    const leavesList = useMemo(() => {
        if (Array.isArray(leavesResponse)) return leavesResponse;
        return [];
    }, [leavesResponse]);
    
    const [applyLeave, { isLoading: isApplying }] = useApplyLeaveMutation();
    const [cancelLeave] = useCancelLeaveMutation();

    // Pagination Calculations
    const totalPages = Math.max(1, Math.ceil(leavesList.length / ITEMS_PER_PAGE));
    const paginatedLeaves = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return leavesList.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [leavesList, currentPage]);

    const onApplySubmit = async (data) => {
        setFeedback({ type: "", message: "" });

        try {
            await applyLeave(data).unwrap();

            setFeedback({
                type: "success",
                message: "Leave application submitted successfully.",
            });

            // Reset form fields
            reset({
                hospitalId: "",
                roleName: uniqueRoles.length === 1 ? uniqueRoles[0] : "",
                startDate: "",
                endDate: "",
                reason: "",
            });
            setCurrentPage(1);
        } catch (err) {
            setFeedback({
                type: "error",
                message:
                    err?.data?.message || "Failed to apply for leave. Please try again.",
            });
        }
    };

    const handleCancelLeave = async (leaveId) => {
        if (!leaveId) {
            setFeedback({
                type: "error",
                message: "Leave ID is missing. Ensure backend returns the leave ID.",
            });
            return;
        }

        if (!window.confirm("Are you sure you want to cancel this leave request?")) {
            return;
        }

        setCancellingId(leaveId);
        setFeedback({ type: "", message: "" });

        try {
            await cancelLeave(leaveId).unwrap();
            setFeedback({
                type: "success",
                message: "Leave request cancelled successfully.",
            });
        } catch (err) {
            setFeedback({
                type: "error",
                message: err?.data?.message || "Unable to cancel leave request.",
            });
        } finally {
            setCancellingId(null);
        }
    };

    const getStatusBadge = (status) => {
        const normalized = status?.toUpperCase() || "PENDING";
        const styles = {
            PENDING: "bg-amber-100 text-amber-800 border-amber-200",
            APPROVED: "bg-emerald-100 text-emerald-800 border-emerald-200",
            REJECTED: "bg-rose-100 text-rose-800 border-rose-200",
            CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
        };

        return (
            <span
                className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${styles[normalized] || styles.PENDING
                    }`}
            >
                {normalized}
            </span>
        );
    };

    return (
        <div className="max-w-full mx-auto p-8 space-y-8">
            {/* Global Feedback Alert */}
            {feedback.message && (
                <div
                    className={`p-4 rounded-xl border text-sm font-medium ${feedback.type === "success"
                            ? "bg-[#EAF4F1] border-[#B8D5CC] text-[#174D49]"
                            : "bg-rose-50 border-rose-200 text-rose-800"
                        }`}
                >
                    {feedback.message}
                </div>
            )}

            {/* Apply for Leave Form */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-2xl font-bold text-[#174D49] mb-6">
                    Apply for Leave
                </h2>

                <form onSubmit={handleSubmit(onApplySubmit)} className="space-y-4">
                    {/* Hidden field to keep hospitalId registered for Zod and submission */}
                    <input type="hidden" {...register("hospitalId")} />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Role Name Dropdown */}
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                                Select Role *
                            </label>
                            <select
                                {...register("roleName")}
                                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white outline-none focus:border-[#174D49]"
                            >
                                <option value="">Choose your role</option>
                                {uniqueRoles.map((role) => (
                                    <option key={role} value={role}>
                                        {role}
                                    </option>
                                ))}
                            </select>
                            {errors.roleName && (
                                <p className="text-xs text-rose-600 mt-1">
                                    {errors.roleName.message}
                                </p>
                            )}
                            {errors.hospitalId && !errors.roleName && (
                                <p className="text-xs text-rose-600 mt-1">
                                    {errors.hospitalId.message}
                                </p>
                            )}
                        </div>

                        {/* Start Date */}
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                                Start Date *
                            </label>
                            <input
                                type="date"
                                {...register("startDate")}
                                min={new Date().toISOString().split("T")[0]}
                                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:border-[#174D49]"
                            />
                            {errors.startDate && (
                                <p className="text-xs text-rose-600 mt-1">
                                    {errors.startDate.message}
                                </p>
                            )}
                        </div>

                        {/* End Date */}
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                                End Date *
                            </label>
                            <input
                                type="date"
                                {...register("endDate")}
                                min={startDateValue || new Date().toISOString().split("T")[0]}
                                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:border-[#174D49]"
                            />
                            {errors.endDate && (
                                <p className="text-xs text-rose-600 mt-1">
                                    {errors.endDate.message}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Reason */}
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                            Reason *
                        </label>
                        <textarea
                            {...register("reason")}
                            rows={2}
                            placeholder="Enter reason for leave..."
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:border-[#174D49]"
                        />
                        {errors.reason && (
                            <p className="text-xs text-rose-600 mt-1">
                                {errors.reason.message}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end pt-2">
                        <button
                            type="submit"
                            disabled={isApplying}
                            className="px-5 py-2.5 bg-[#174D49] hover:bg-[#123d39] disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition shadow-sm"
                        >
                            {isApplying ? "Submitting..." : "Submit Leave Request"}
                        </button>
                    </div>
                </form>
            </div>

            {/* Applied Leaves Table with Pagination */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-[#174D49]">
                            My Applied Leaves
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            Cancellation is only available while requests are pending.
                        </p>
                    </div>
                    <span className="text-md font-semibold text-slate-700">
                        Total: {leavesList.length}
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                <th className="py-3.5 px-4">Hospital</th>
                                <th className="py-3.5 px-4">Role</th>
                                <th className="py-3.5 px-4">Duration</th>
                                <th className="py-3.5 px-4">Reason</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 px-4">Reviewed By</th>
                                <th className="py-3.5 px-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {isFetchingLeaves ? (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-slate-500">
                                        Loading leave records...
                                    </td>
                                </tr>
                            ) : isFetchError ? (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-rose-500">
                                        Failed to load leave records.
                                    </td>
                                </tr>
                            ) : paginatedLeaves.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-slate-500">
                                        No leave applications found.
                                    </td>
                                </tr>
                            ) : (
                                paginatedLeaves.map((leave, index) => {
                                    const recordId = leave.id || leave.leaveId;
                                    const isPending =
                                        leave.status?.toUpperCase() === "PENDING";

                                    return (
                                        <tr
                                            key={recordId || index}
                                            className="hover:bg-slate-50 transition-colors"
                                        >
                                            <td className="py-3.5 px-4 font-medium text-slate-900">
                                                {leave.hospitalName || "—"}
                                            </td>
                                            <td className="py-3.5 px-4 font-medium text-slate-900">
                                                {leave.roleName.slice(5,) || "—"}
                                            </td>
                                            <td className="py-3.5 px-4 text-slate-900 whitespace-nowrap">
                                                {leave.startDate} <span className="text-slate-600">to</span>{" "}
                                                {leave.endDate}
                                            </td>
                                            <td
                                                className="py-3.5 px-4 text-slate-900 max-w-xs truncate"
                                                title={leave.reason}
                                            >
                                                {leave.reason}
                                            </td>
                                            <td className="py-3.5 px-4">
                                                {getStatusBadge(leave.status)}
                                            </td>
                                            <td className="py-3.5 px-4 text-slate-900">
                                                {leave.approvedBy || "—"}
                                            </td>
                                            <td className="py-3.5 px-4 text-right">
                                                {isPending ? (
                                                    <button
                                                        onClick={() => handleCancelLeave(recordId)}
                                                        disabled={cancellingId === recordId}
                                                        className="px-3 py-1.5 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors disabled:opacity-50"
                                                    >
                                                        {cancellingId === recordId
                                                            ? "Cancelling..."
                                                            : "Cancel"}
                                                    </button>
                                                ) : (
                                                    <span className="text-xs text-slate-400 italic">
                                                        Locked
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
                {leavesList.length > 0 && (
                    <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-slate-600">

                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1.5 border border-slate-200 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs font-semibold text-slate-700"
                            >
                                Previous
                            </button>

                            <span className="px-2 font-semibold text-slate-700 text-xs">
                                Page {currentPage} of {totalPages}
                            </span>

                            <button
                                onClick={() =>
                                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                                }
                                disabled={currentPage === totalPages}
                                className="px-3 py-1.5 border border-slate-200 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs font-semibold text-slate-700"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserLeaveManagement;