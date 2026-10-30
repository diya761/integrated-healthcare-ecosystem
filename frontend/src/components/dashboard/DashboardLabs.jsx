import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiArrowRight, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { ImLab } from 'react-icons/im';
import { useGetHospitalLabsQuery } from '../../services/hospitalApi';

function DashboardLabs() {
    const navigate = useNavigate();

    const { user } = useSelector(state => state.auth);

    const ifHospitalAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).flat().includes("ROLE_HOSPITAL_ADMIN")
        : false;

    const hospitalId = ifHospitalAdmin && Object.keys(user.hospitalRoles).find(
        key => user.hospitalRoles[key].includes("ROLE_HOSPITAL_ADMIN")
    );
    const {
        data: labs,
        isLoading,
        isError,
        error
    } = useGetHospitalLabsQuery(hospitalId, { skip: !hospitalId });

    // Limit preview list items to 4
    const labList = useMemo(() => (labs || []).slice(0, 4), [labs]);

    return (
        <div className="mt-6 rounded-2xl border border-[#DCE9E6] bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md">
            {/* Header Section */}
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                        <ImLab size={20} />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold tracking-tight text-[#174D49]">
                            Laboratories
                        </h2>
                        <p className="text-sm font-medium text-gray-500">
                            Overview of active diagnostic units
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => navigate('/manage-hospital')}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE9E6] bg-white px-4 py-2.5 text-sm font-semibold text-[#174D49] shadow-sm transition-all hover:bg-[#F5F8F7] hover:text-[#133F3C] active:scale-[0.98]"
                >
                    Manage laboratories
                    <FiArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </button>
            </div>

            {/* Content States */}
            {isLoading ? (
                <div className="space-y-3 py-2">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="flex items-center justify-between py-1 animate-pulse">
                            <div className="flex items-center gap-3 w-2/3">
                                <div className="h-9 w-9 rounded-xl bg-gray-100 shrink-0" />
                                <div className="h-4 bg-gray-100 rounded w-full" />
                            </div>
                            <div className="h-6 bg-gray-100 rounded-full w-16" />
                        </div>
                    ))}
                </div>
            ) : isError ? (
                <div className="rounded-xl bg-rose-50/60 border border-rose-100 p-4 text-center">
                    <p className="text-sm font-medium text-rose-600">
                        Unable to load dashboard laboratory matrix. Please refresh.
                    </p>
                </div>
            ) : labList.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-[#F8FAFA] px-4 py-8 text-center">
                    <ImLab className="mx-auto mb-3 text-3xl text-gray-300" />
                    <p className="text-sm font-semibold text-gray-700">No laboratories setup</p>
                    <p className="mt-1 text-sm text-gray-400 max-w-[220px] mx-auto">
                        Get started by initializing laboratory modules in settings.
                    </p>
                </div>
            ) : (
                /* List Matrix */
                <div className="space-y-1">
                    {labList.map((lab) => {
                        const isActive = lab.active !== false;
                        return (
                            <div
                                key={lab.labId}
                                className="group flex items-center justify-between gap-4 rounded-xl p-2.5 transition-all duration-200 hover:bg-[#F6FAF9]"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5F8F7] text-[#174D49] transition-colors group-hover:bg-[#E8F3EF]">
                                        <ImLab size={16} />
                                    </div>
                                    <p className="truncate text-md font-semibold text-gray-700 transition-colors group-hover:text-gray-900">
                                        {lab.labName || 'Unnamed Lab Unit'}
                                    </p>
                                </div>
                                <span
                                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border-l-2 px-2.5 py-1 text-[12px] font-bold tracking-wide transition-all ${isActive
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-500'
                                            : 'bg-rose-50 text-rose-600 border-rose-400'
                                        }`}
                                >
                                    {isActive ? <FiCheckCircle size={12} /> : <FiXCircle size={12} />}
                                    {isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Footer Trigger */}
            {!isLoading && !isError && (labs?.length || 0) > 4 && (
                <button
                    type="button"
                    onClick={() => navigate('/manage-labs')}
                    className="group mt-4 flex w-full items-center justify-center gap-2 border-t border-[#E8F0ED] pt-4 text-sm font-bold text-[#174D49] transition-colors hover:text-[#133F3C]"
                >
                    View all {labs.length} laboratories
                    <FiArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
            )}
        </div>
    );
}

export default DashboardLabs;
