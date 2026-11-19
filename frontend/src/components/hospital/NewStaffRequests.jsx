import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  useApproveStaffRequestMutation,
  useRejectStaffRequestMutation,
  useViewStaffRequestsQuery,
} from '../../services/hospitalStaffApi';
import ResponseHandler from '../auth/ResponseHandler';
import { MdGroups } from 'react-icons/md';

function EmptyRequestsState({ filterVal, totalCount, onResetFilter }) {
  const emptyMessages = {
    PENDING: {
      title: 'No pending requests',
      description: 'All incoming staff onboarding requests have been reviewed.',
    },
    APPROVED: {
      title: 'No approved requests yet',
      description: 'Staff members you approve will appear here.',
    },
    REJECTED: {
      title: 'No rejected requests',
      description: 'Declined staff onboarding requests will appear here.',
    },
    ALL: {
      title: 'No requests found',
      description:
        'There are currently no outstanding onboarding requests waiting for review.',
    },
  };

  const { title, description } =
    emptyMessages[filterVal] || emptyMessages.ALL;

  return (
    <div className="mx-auto mt-2 max-w-full rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
        <MdGroups size={35} />
      </div>

      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
        {description}
      </p>

      {filterVal !== 'ALL' && totalCount > 0 && (
        <button
          type="button"
          onClick={onResetFilter}
          className="mt-5 inline-flex items-center rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
        >
          View all requests ({totalCount})
        </button>
      )}
    </div>
  );
}

function NewStaffRequests() {
  const { user } = useSelector((state) => state.auth);
  const ifHospitalAdmin = user?.hospitalRoles
    ? Object.values(user.hospitalRoles).flat().includes('ROLE_HOSPITAL_ADMIN')
    : false;

  const hospitalId =
    ifHospitalAdmin &&
    Object.keys(user.hospitalRoles).find((key) =>
      user.hospitalRoles[key].includes('ROLE_HOSPITAL_ADMIN')
    );

  const {
    data: staffRequests = [],
    isLoading,
    error,
  } = useViewStaffRequestsQuery(hospitalId, {
    skip: !hospitalId,
  });

  const [filterVal, setFilterVal] = useState('PENDING');
  const [approve] = useApproveStaffRequestMutation();
  const [reject] = useRejectStaffRequestMutation();

  const handleApprove = async (requestId) => {
    await approve(requestId).unwrap();
  };

  const handleReject = async (requestId) => {
    await reject(requestId).unwrap();
  };

  const pendingCount = useMemo(
    () => staffRequests.filter((r) => r.status === 'PENDING').length,
    [staffRequests]
  );

  const filteredRequests = useMemo(() => {
    if (filterVal === 'ALL') return staffRequests;
    return staffRequests.filter((request) => request.status === filterVal);
  }, [staffRequests, filterVal]);

  const getButtonStyles = (value) => {
    const baseStyles =
      'px-4 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer';
    const activeStyles =
      'bg-white text-slate-900 shadow-sm border border-slate-400/40';
    const inactiveStyles =
      'text-slate-600 hover:text-slate-900 hover:bg-white/90';
    return filterVal === value
      ? `${baseStyles} ${activeStyles}`
      : `${baseStyles} ${inactiveStyles}`;
  };

  return (
    <ResponseHandler
      error={error}
      isLoading={isLoading}
      loaderMsg={'Loading requests...'}
    >
      <div className="mx-auto min-h-screen max-w-7xl bg-slate-50/50 p-6">
        {/* Header Section */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Staff Onboarding Requests
              </h1>
              {pendingCount > 0 && (
                <span className="inline-flex items-center gap-x-1.5 rounded-lg bg-amber-50 px-2 py-1 text-sm font-semibold text-amber-800 ring-2 ring-inset ring-amber-600/20">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-700" />
                  {pendingCount} Pending
                </span>
              )}
            </div>
            <p className="mt-1.5 text-sm text-slate-500">
              Manage, review, and approve incoming staff membership requests
              for your hospital.
            </p>
          </div>

          <div className="flex items-center gap-1.5 self-start rounded-xl border border-slate-300/60 bg-slate-100 p-1 lg:self-center">
            <button
              type="button"
              className={getButtonStyles('APPROVED')}
              onClick={() => setFilterVal('APPROVED')}
            >
              Approved
            </button>
            <button
              type="button"
              className={getButtonStyles('REJECTED')}
              onClick={() => setFilterVal('REJECTED')}
            >
              Rejected
            </button>
            <button
              type="button"
              className={getButtonStyles('ALL')}
              onClick={() => setFilterVal('ALL')}
            >
              All Requests
            </button>
            <button
              type="button"
              className={getButtonStyles('PENDING')}
              onClick={() => setFilterVal('PENDING')}
            >
              Pending
            </button>
          </div>
        </div>

        {/* Empty State vs Request Cards */}
        {filteredRequests.length === 0 ? (
          <EmptyRequestsState
            filterVal={filterVal}
            totalCount={staffRequests.length}
            onResetFilter={() => setFilterVal('ALL')}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredRequests.map((request) => {
              const validMetadata = request.metadata
                ? Object.entries(request.metadata).filter(
                    ([, value]) =>
                      String(value) !== '' && value !== null && value !== 0
                  )
                : [];

              return (
                <div
                  key={request.requestId}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md"
                >
                  <div>
                    <div className="mb-4 flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="text-md flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-green-50 font-bold uppercase text-green-800 transition-colors group-hover:bg-green-100">
                          {request.userName
                            ? request.userName.substring(0, 2)
                            : 'ST'}
                        </div>
                        <div className="min-w-0">
                          <h3
                            className="truncate text-lg font-bold text-slate-900"
                            title={request.userName}
                          >
                            {request.userName || 'Unnamed User'}
                          </h3>
                          <p className="text-bg-primary/90 mt-1 text-sm font-medium">
                            {request.roleName || 'N/A'}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex flex-shrink-0 items-center rounded-md px-2 py-0.5 text-sm font-semibold uppercase tracking-wide shadow-sm ${
                          request.status === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                            : request.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20'
                            : request.status === 'REJECTED'
                            ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
                            : 'bg-gray-50 text-gray-700 ring-1 ring-inset ring-gray-600/20'
                        }`}
                      >
                        {request.status || 'UNKNOWN'}
                      </span>
                    </div>

                    {request.deptName && request.consultationFee && (
                      <div className="m-1 flex flex-col rounded-xl border border-slate-100 bg-gray-50 p-2">
                        <div className="space-y-1 text-sm text-slate-700">
                          <strong className="text-slate-800">
                            {request.deptName} Department:{' '}
                          </strong>
                          ₹{String(request.consultationFee)}
                        </div>
                      </div>
                    )}

                    {request.labName && (
                      <div className="m-1 flex flex-col rounded-xl border border-slate-100 bg-gray-50 p-2">
                        <div className="space-y-1 text-sm text-slate-700">
                          <strong className="text-slate-800">
                            Laboratory: {request.labName}
                          </strong>
                        </div>
                      </div>
                    )}

                    {request.pharmacyName && (
                      <div className="m-1 flex flex-col rounded-xl border border-slate-100 bg-gray-50 p-2">
                        <div className="space-y-1 text-sm text-slate-700">
                          <strong className="text-slate-800">
                            Pharmacy: {request.pharmacyName}
                          </strong>
                        </div>
                      </div>
                    )}

                    {validMetadata.length > 0 && (
                      <div className="flex flex-col rounded-xl border border-slate-100 bg-gray-50 p-4">
                        <div className="space-y-2 text-sm text-slate-700">
                          {validMetadata.map(([key, value]) => (
                            <p key={key}>
                              <strong className="text-slate-800">
                                {key}:{' '}
                              </strong>
                              {String(value)}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="text-md mt-2 space-y-1 border-t border-slate-100 pt-1 text-slate-600">
                      <div className="flex items-center justify-between py-0.5 text-sm">
                        <span className="font-medium text-slate-800">Age</span>
                        <span className="rounded bg-gray-50 px-2 py-0.5 font-semibold text-slate-900">
                          {request.age || 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-0.5 text-sm">
                        <span className="font-medium text-slate-800">
                          Phone
                        </span>
                        <span className="font-medium text-slate-900">
                          {request.userPhone || 'N/A'}
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5 pt-1">
                        <span className="text-sm font-medium text-slate-800">
                          Email Address
                        </span>
                        <span
                          className="truncate rounded border border-slate-100 bg-slate-50/50 p-1.5 text-sm font-medium text-slate-900"
                          title={request.userEmail}
                        >
                          {request.userEmail || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {request.status === 'PENDING' && (
                    <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        className="cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-200 hover:text-slate-900"
                        onClick={() => handleReject(request.requestId)}
                      >
                        Dismiss
                      </button>
                      <button
                        type="button"
                        className="shadow-bg-primary/10 cursor-pointer rounded-lg bg-green-800 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-green-700 hover:shadow"
                        onClick={() => handleApprove(request.requestId)}
                      >
                        Approve
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ResponseHandler>
  );
}

export default NewStaffRequests;