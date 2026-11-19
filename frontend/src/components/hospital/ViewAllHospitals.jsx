import React, { useMemo, useState } from 'react';
import {
    useDeactivateHospitalMutation,
    useGetAllActiveHospitalsQuery,
    useGetAllHospitalsQuery,
} from '../../services/hospitalApi';
import { useSelector } from 'react-redux';
import Button from '../ui/Button';
import { FaArrowCircleRight, FaEdit, FaHospital } from 'react-icons/fa';
import HospitalDetails from './HospitalDetails';
import ResponseHandler from '../auth/ResponseHandler';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

function EmptyHospitalsState({ filterVal, totalCount }) {
    const isFilteredEmpty = filterVal !== 'ALL' && totalCount > 0;

    return (
        <div className="mx-auto mt-6 max-w-full rounded-2xl border border-dashed border-gray-300 bg-gray-50/70 px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-gray-500 shadow-xs ring-1 ring-gray-200">
                <FaHospital size={22} />
            </div>

            <h3 className="mt-4 text-base font-semibold text-gray-900">
                {isFilteredEmpty
                    ? `No ${filterVal.toLowerCase()} hospitals found`
                    : 'No hospitals found'}
            </h3>

            <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
                {isFilteredEmpty
                    ? `There are currently no hospitals with status "${filterVal}".`
                    : 'No records found matching your directory access.'}
            </p>
        </div>
    );
}

function ViewAllHospitals({ filterVal = 'ALL', dashboardView }) {
    const { user } = useSelector((state) => state.auth);
    const isSuperAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).flat().includes('SUPER_ADMIN')
        : false;

    const [deactivatedHospital] = useDeactivateHospitalMutation();

    const handleDeactivate = async (hospitalId) => {
        await deactivatedHospital(JSON.stringify(hospitalId)).unwrap();
    };

    const superAdminResult = useGetAllHospitalsQuery(undefined, {
        skip: !isSuperAdmin,
    });

    const activeHospitalsResult = useGetAllActiveHospitalsQuery(undefined, {
        skip: isSuperAdmin,
    });

    const currentResult = isSuperAdmin ? superAdminResult : activeHospitalsResult;
    const { data: hospitals = [], isLoading, error } = currentResult;

    const [selectedHospital, setSelectedHospital] = useState(null);
    const [viewMode, setViewMode] = useState(true);

    const handleDetails = (data, vMode) => {
        setSelectedHospital(data);
        setViewMode(vMode);
    };

    const onClose = () => {
        setSelectedHospital(null);
        setViewMode(true);
    };

    const filteredHospitals = useMemo(() => {
        if (!Array.isArray(hospitals)) return [];
        if (filterVal === 'ALL') return hospitals;
        return hospitals.filter((hospital) => hospital.status === filterVal);
    }, [hospitals, filterVal]);

    return (
        <ResponseHandler
            error={error}
            isLoading={isLoading}
            loaderMsg={'Loading hospitals...'}
        >
            <div className="mx-auto my-6 max-w-full px-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">

                    <div className="">
                        <h1 className="text-2xl font-bold text-gray-900">
                            Hospital Directory
                        </h1>
                        <p className="mt-1 text-sm text-gray-600">
                            Showing all {isSuperAdmin ? 'system records' : 'actively listed'}{' '}
                            partner hospitals.
                        </p>
                    </div>
                    {dashboardView &&
                        <Link
                            to="/hospital-requests"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-bg-primary hover:bg-green-800 active:scale-98 shadow-sm transition-all duration-150 group"
                        >
                            <span>View All</span>
                            <FaArrowCircleRight className="text-base transform transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                    }
                </div>
                {filteredHospitals.length === 0 ? (
                    <EmptyHospitalsState
                        filterVal={filterVal}
                        totalCount={hospitals.length}
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {(dashboardView ? filteredHospitals.slice(0, 3) : filteredHospitals).map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md"
                            >
                                <div>
                                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <h3 className="text-md inline-block truncate pr-3 font-bold text-gray-900 md:text-xl">
                                                {item.name || 'Unnamed Hospital'}
                                            </h3>
                                            {item.status === 'ACTIVE' &&
                                                (user?.userEmail === item?.adminEmail ||
                                                    isSuperAdmin) && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDetails(item, false)}
                                                        aria-label={`Edit ${item.name || 'hospital'}`}
                                                        className="cursor-pointer"
                                                    >
                                                        <FaEdit size={20} className="mb-5 inline-block" />
                                                    </button>
                                                )}
                                            <p className="text-sm text-gray-500">
                                                Reg No: {item.registrationNo || 'N/A'}
                                            </p>
                                        </div>
                                        <span
                                            className={`inline-flex flex-shrink-0 items-center rounded-full px-2.5 py-2.5 text-sm font-medium ${item.status === 'ACTIVE'
                                                ? 'bg-green-100 text-green-800'
                                                : item.status === 'PENDING'
                                                    ? 'bg-amber-100 text-amber-800'
                                                    : 'bg-red-100 text-red-800'
                                                }`}
                                        >
                                            {item.status || 'UNKNOWN'}
                                        </span>
                                    </div>

                                    <div className="mt-2 space-y-1.5 border-t border-gray-100 pt-3 text-sm text-gray-600">
                                        <p>
                                            <span className="font-semibold text-gray-700">
                                                Phone:
                                            </span>{' '}
                                            {item.phone || 'N/A'}
                                        </p>
                                        <p className="truncate" title={item.hospitalEmail}>
                                            <span className="font-semibold text-gray-700">
                                                Email:
                                            </span>{' '}
                                            {item.hospitalEmail || 'N/A'}
                                        </p>

                                        {item.address && (
                                            <div className="mt-3 rounded-lg border border-gray-100 bg-gray-50 p-2.5 text-sm text-gray-500">
                                                <span className="mb-0.5 block text-sm font-semibold text-gray-700">
                                                    Address Details:
                                                </span>
                                                <p
                                                    className="line-clamp-2"
                                                    title={item.address.addressLine}
                                                >
                                                    {item.address.addressLine}
                                                </p>
                                                <p className="mt-0.5 font-medium text-gray-600">
                                                    {item.address.city}, {item.address.state} -{' '}
                                                    {item.address.pinCode}
                                                </p>
                                                <p className="mt-0.5 text-[12px] uppercase tracking-wider text-gray-500">
                                                    {item.address.country}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {isSuperAdmin ? (
                                    <div className="flex flex-wrap justify-between px-2 pt-4">
                                        <Button
                                            onClick={() => handleDetails(item, true)}
                                            className="my-2 rounded-xl"
                                        >
                                            View Details
                                        </Button>
                                        {item.status === 'ACTIVE' &&
                                            (user?.userEmail === item?.adminEmail ||
                                                isSuperAdmin) && (
                                                <Button
                                                    className="my-2 rounded-xl"
                                                    onClick={() => handleDeactivate(item.id)}
                                                >
                                                    Deactivate
                                                </Button>
                                            )}
                                    </div>
                                ) : (
                                    <div className="flex flex-wrap justify-between gap-2 px-2 pt-4">
                                        <Button
                                            onClick={() => handleDetails(item, true)}
                                            className="my-2 rounded-xl"
                                        >
                                            View Details
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {selectedHospital && (
                    <HospitalDetails
                        details={{
                            ...selectedHospital,
                            hospitalName: selectedHospital.name,
                            hospitalPhone: selectedHospital.phone,
                        }}
                        inViewMode={viewMode}
                        setInViewMode={setViewMode}
                        onClose={onClose}
                    />
                )}
            </div>
        </ResponseHandler>
    );
}

export default ViewAllHospitals;