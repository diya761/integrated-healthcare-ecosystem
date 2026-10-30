import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUsers, FiArrowRight, FiClock } from 'react-icons/fi';

function DashboardRecentStaffRequests({ requests = [], isLoading, isError }) {
  const navigate = useNavigate();

  // Memoize sorting & slicing for optimal performance
  const recentRequests = useMemo(() => {
    return [...requests]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 4);
  }, [requests]);

  // Pure formatter functions optimized outside the render loop loop
  const formatRole = (roleName) =>
    roleName
      ?.replace('ROLE_', '')
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase()) || 'Staff';

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusStyle = (status) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-500';
      case 'REJECTED':
        return 'bg-rose-50 text-rose-600 border-rose-400';
      case 'PENDING':
        return 'bg-amber-50 text-amber-700 border-amber-500';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-300';
    }
  };

  return (
    <div className="mt-6 rounded-2xl border border-[#DCE9E6] bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md">
      {/* Header Panel */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
            <FiUsers size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#174D49]">
              Recent Staff Requests
            </h2>
            <p className="text-sm font-medium text-gray-600">
              Latest workforce access applications
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/staff-requests')}
          className="group flex items-center justify-center gap-2 rounded-xl border border-[#DCE9E6] bg-white px-4 py-2.5 text-sm font-semibold text-[#174D49] shadow-sm transition-all hover:bg-[#F5F8F7] hover:text-[#133F3C] active:scale-[0.98]"
        >
          View All
          <FiArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Conditional Layout Handlers */}
      {isLoading ? (
        <div className="space-y-4 py-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex flex-col gap-3 py-1 animate-pulse sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3 w-full sm:w-2/3">
                <div className="h-10 w-10 rounded-full bg-gray-100 shrink-0" />
                <div className="space-y-2 w-full">
                  <div className="h-4 bg-gray-100 rounded w-1/3" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
              <div className="h-6 bg-gray-100 rounded-full w-20 self-end sm:self-center" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-xl bg-rose-50/60 border border-rose-100 p-4 text-center">
          <p className="text-sm font-medium text-rose-600">
            Unable to fetch dashboard requests matrix. Please reload.
          </p>
        </div>
      ) : recentRequests.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 bg-[#F8FAFA] px-4 py-8 text-center">
          <FiUsers className="mx-auto mb-3 text-3xl text-gray-500" />
          <p className="text-md font-semibold text-gray-700">No new staff requests found</p>
          <p className="mt-1 text-xs text-gray-500 max-w-[220px] mx-auto">
            Pending user verifications will appear inside this log module.
          </p>
        </div>
      ) : (
        /* Requests Container Matrix */
        <div className="space-y-1">
          {recentRequests.map((request) => (
            <div
              key={request.requestId}
              className="group flex flex-col justify-between gap-4 rounded-xl p-3 transition-all duration-200 hover:bg-[#F6FAF9] sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                {/* User Avatar Circle */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F3EF] text-sm font-bold text-[#174D49] border-2 border-white ring-2 ring-[#E8F3EF]/30">
                  {request.userName?.trim()?.charAt(0)?.toUpperCase() || 'S'}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-gray-700 transition-colors group-hover:text-gray-900">
                    {request.userName || 'Unknown Staff'}
                  </h3>

                  <p className="mt-0.5 truncate text-sm font-medium text-gray-500">
                    {request.userEmail || 'Email unavailable'}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#E8F3EF] px-2 py-0.5 text-[12px] font-bold tracking-wide text-[#174D49]">
                      {formatRole(request.roleName)}
                    </span>

                    {request.hospitalName && (
                      <span className="text-[14px] font-medium text-gray-500 border-l border-gray-200 pl-2">
                        {request.hospitalName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Status and Timestamp Column */}
              <div className="flex shrink-0 items-center justify-between border-t border-dashed border-gray-100 pt-3 sm:border-0 sm:pt-0 sm:flex-col sm:items-end sm:gap-2">
                <span
                  className={`inline-flex items-center rounded-full border-l-2 px-2.5 py-0.5 text-[12px] font-bold tracking-wide shadow-2xs ${getStatusStyle(
                    request.status
                  )}`}
                >
                  {request.status || 'Unknown'}
                </span>

                <span className="flex items-center gap-1.5 text-[12px] font-medium text-gray-500">
                  <FiClock size={12} className="text-gray-500" />
                  {formatDate(request.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DashboardRecentStaffRequests;
