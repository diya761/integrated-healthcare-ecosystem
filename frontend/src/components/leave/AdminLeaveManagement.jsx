import React, { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  useViewMyHospitalLeavesQuery,
  useApproveLeaveMutation,
  useRejectLeaveMutation,
} from "../../services/leaveApi";

const ITEMS_PER_PAGE = 10;

const AdminLeaveManagement = () => {
  // Extract hospitals where user has an ADMIN role
  const hospitalRoles = useSelector((state) => state.auth?.user?.hospitalRoles) || {};

  const adminHospitalIds = useMemo(() => {
    return Object.entries(hospitalRoles)
      .filter(([_, roles]) => Array.isArray(roles) && roles.map(r => r.toUpperCase()).includes("ROLE_HOSPITAL_ADMIN"))
      .map(([hId]) => hId);
  }, [hospitalRoles]);
console.log(adminHospitalIds);

  // Selected Hospital State (Default to first admin hospital if available)
  const [selectedHospitalId, setSelectedHospitalId] = useState(
    adminHospitalIds.length > 0 ? adminHospitalIds[0] : ""
  );

  // Auto-update selected hospital if adminHospitalIds changes
  useEffect(() => {
    if (!selectedHospitalId && adminHospitalIds.length > 0) {
      setSelectedHospitalId(adminHospitalIds[0]);
    }
  }, [adminHospitalIds, selectedHospitalId]);

  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const [actionLoadingId, setActionLoadingId] = useState(null);


  const {
    data: leavesResponse,
    isLoading: isFetchingLeaves,
    isError: isFetchError,
  } = useViewMyHospitalLeavesQuery(selectedHospitalId, {
    skip: !selectedHospitalId,
  });

  const [approveLeave] = useApproveLeaveMutation();
  const [rejectLeave] = useRejectLeaveMutation();

  const leavesList = useMemo(() => {
    if (Array.isArray(leavesResponse)) return leavesResponse;
    return [];
  }, [leavesResponse]);

  // Pagination Calculations
  const totalPages = Math.max(1, Math.ceil(leavesList.length / ITEMS_PER_PAGE));
  const paginatedLeaves = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return leavesList.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [leavesList, currentPage]);

  const handleApprove = async (leaveId) => {
    if (!leaveId) return;
    setActionLoadingId(leaveId);
    setFeedback({ type: "", message: "" });

    try {
      await approveLeave(leaveId).unwrap();
      setFeedback({
        type: "success",
        message: "Leave request approved successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err?.data?.message || "Failed to approve leave request.",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (leaveId) => {
    if (!leaveId) return;
    setActionLoadingId(leaveId);
    setFeedback({ type: "", message: "" });

    try {
      await rejectLeave(leaveId).unwrap();
      setFeedback({
        type: "success",
        message: "Leave request rejected.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err?.data?.message || "Failed to reject leave request.",
      });
    } finally {
      setActionLoadingId(null);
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
        className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${
          styles[normalized] || styles.PENDING
        }`}
      >
        {normalized}
      </span>
    );
  };

  // If user has no admin hospitals at all
  if (adminHospitalIds.length === 0) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center text-rose-800 text-sm font-medium">
          You do not have administrative privileges for any hospital.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-full mx-auto p-6 space-y-8">
      {/* Global Feedback Alert */}
      {feedback.message && (
        <div
          className={`p-4 rounded-xl border text-sm font-medium ${
            feedback.type === "success"
              ? "bg-[#EAF4F1] border-[#B8D5CC] text-[#174D49]"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.message}
        </div>
      )}


      {/* SECTION: Hospital Leaves Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#174D49]">
              Hospital Leave Requests
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Review and manage pending leave applications from hospital staff.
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
                <th className="py-3.5 px-6">Applicant (Taken By)</th>
                <th className="py-3.5 px-6">Role</th>
                <th className="py-3.5 px-6">Duration</th>
                <th className="py-3.5 px-6">Reason</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isFetchingLeaves ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Loading hospital leave records...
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
                    No leave requests found for this hospital.
                  </td>
                </tr>
              ) : (
                paginatedLeaves.map((leave, index) => {
                  const recordId = leave.id;
                  const isPending =
                    leave.status?.toUpperCase() === "PENDING";
                  const isLoadingThis = actionLoadingId === recordId;

                  return (
                    <tr
                      key={recordId || index}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3.5 px-6 font-semibold text-slate-800">
                        {leave.takenBy || "—"}
                      </td>
                      <td className="py-3.5 px-6 text-slate-600">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                          {leave.roleName || "—"}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-slate-900 whitespace-nowrap">
                        {leave.startDate} <span className="text-slate-600">to</span>{" "}
                        {leave.endDate}
                      </td>
                      <td
                        className="py-3.5 px-6 text-slate-600 max-w-xs truncate"
                        title={leave.reason}
                      >
                        {leave.reason}
                      </td>
                      <td className="py-3.5 px-6">
                        {getStatusBadge(leave.status)}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        {isPending ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleApprove(recordId)}
                              disabled={isLoadingThis}
                              className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors disabled:opacity-50"
                            >
                              {isLoadingThis ? "Processing..." : "Approve"}
                            </button>
                            <button
                              onClick={() => handleReject(recordId)}
                              disabled={isLoadingThis}
                              className="px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors disabled:opacity-50"
                            >
                              {isLoadingThis ? "Processing..." : "Reject"}
                            </button>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-600 italic">
                            {leave.approvedBy ? `By ${leave.approvedBy}` : "Completed"}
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
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-600">
            <div>
              Showing{" "}
              <span className="font-semibold text-slate-900">
                {(currentPage - 1) * ITEMS_PER_PAGE + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-slate-900">
                {Math.min(currentPage * ITEMS_PER_PAGE, leavesList.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-900">
                {leavesList.length}
              </span>{" "}
              entries
            </div>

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

export default AdminLeaveManagement;