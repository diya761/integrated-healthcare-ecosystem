import React, { useState } from 'react';
import { useDeactivateHospitalMutation, useGetAllActiveHospitalsQuery, useGetAllHospitalsQuery } from '../../services/hospitalApi';
import { useSelector } from 'react-redux';
import Button from '../ui/Button';
import { FaEdit } from 'react-icons/fa';
import HospitalDetails from './HospitalDetails';

function ViewAllHospitals() {
    const { user } = useSelector(state => state.auth);
    const isSuperAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).includes("SUPER_ADMIN")
        : false;

    const [deactivatedHospital, { isLoading: deactivateLoading, error }] = useDeactivateHospitalMutation();

    const handleDeactivate = async (hospitalId) => {
        const response = await deactivatedHospital(JSON.stringify(hospitalId)).unwrap();
        console.log(response);
    }

    const superAdminResult = useGetAllHospitalsQuery(undefined, {
        skip: !isSuperAdmin,
    });

    const activeHospitalsResult = useGetAllActiveHospitalsQuery(undefined, {
        skip: isSuperAdmin,
    });

    const currentResult = isSuperAdmin ? superAdminResult : activeHospitalsResult;
    const { data: hospitals, isSuccess, isLoading, isError } = currentResult;


    const [selectedHospital, setSelectedHospital] = useState(null);
    const [viewMode, setViewMode] = useState(true);

    const handleDetails = (data, vMode) => {
        setSelectedHospital(data);
        console.log(data);
        setViewMode(vMode);
    }

    const onClose = () => {
        setSelectedHospital(null);
        setViewMode(true);
    }


    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600 font-medium">Loading hospital directory...</span>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-4 mx-auto max-w-4xl bg-red-50 border border-red-200 text-red-700 rounded-lg shadow-sm">
                <p className="font-semibold">Error</p>
                <p className="text-sm">Failed to load hospital lists. Please try again later.</p>
            </div>
        );
    }

    if (isSuccess && (!hospitals || hospitals.length === 0)) {
        return (
            <div className="text-center p-8 bg-gray-50 border border-dashed border-gray-300 rounded-lg max-w-4xl mx-auto mt-6">
                <p className="text-gray-500 font-medium">No records found matching your directory access.</p>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Hospital Directory</h1>
                <p className="mt-1 text-sm text-gray-600">
                    Showing all {isSuperAdmin ? 'system records' : 'actively listed'} partner hospitals.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {hospitals?.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-all duration-200 flex flex-col justify-between">
                        <div>
                            {/* Card Header: Name & Status */}
                            <div className="flex justify-between items-start mb-3 gap-2">
                                <div className="min-w-0">
                                    <h3 className=" inline font-bold text-xl text-gray-900 truncate pr-3" title={item.name}>
                                        {item.name || 'Unnamed Hospital'}
                                    </h3>
                                    {item.status == "ACTIVE" && (user?.userEmail == item?.adminEmail || isSuperAdmin) &&
                                        <button onClick={() => handleDetails(item, false)}>
                                            <FaEdit size={20} className='inline mb-2' />
                                        </button>}
                                    <p className="text-xs text-gray-500 mt-0.5">Reg No: {item.registrationNo || 'N/A'}</p>
                                </div>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${item.status === 'ACTIVE'
                                    ? 'bg-green-100 text-green-800'
                                    : item.status === 'PENDING'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-red-100 text-red-800'
                                    }`}>
                                    {item.status || 'UNKNOWN'}
                                </span>
                            </div>

                            <div className="mt-5 space-y-1.5 text-sm text-gray-600 border-t border-gray-100 pt-3">
                                <p><span className="font-medium text-gray-700">Phone:</span> {item.phone || 'N/A'}</p>
                                <p className="truncate" title={item.hospitalEmail}>
                                    <span className="font-medium text-gray-700">Email:</span> {item.hospitalEmail || 'N/A'}
                                </p>

                                {item.address && (
                                    <div className="mt-3 text-xs text-gray-500 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                                        <span className="font-medium text-gray-700 block text-xs mb-0.5">Address Details:</span>
                                        <p className="line-clamp-2" title={item.address.addressLine}>
                                            {item.address.addressLine}
                                        </p>
                                        <p className="mt-0.5 font-medium text-gray-600">
                                            {item.address.city}, {item.address.state} - {item.address.pinCode}
                                        </p>
                                        <p className="text-gray-400 text-[10px] uppercase tracking-wider mt-0.5">
                                            {item.address.country}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                        {isSuperAdmin ? <>
                            <div className='flex flex-wrap px-2 pt-4 justify-between'>
                                <Button onClick={() => handleDetails(item, true)} className="rounded-xl my-2">View Details</Button>
                                {item.status == "ACTIVE" && (user?.userEmail == item?.adminEmail || isSuperAdmin) && <Button className="rounded-xl my-2" onClick={() => handleDeactivate(item.id)}>Deactivate</Button>}
                            </div>
                        </> : <>
                            <div className='flex flex-wrap gap-2 px-2 pt-4 justify-between'>
                                <Button onClick={() => handleDetails(item, true)} className="rounded-xl my-2">View Details</Button>
                            </div>
                        </>}
                    </div>
                ))}
            </div>
            {selectedHospital && (
                <HospitalDetails
                    details={{ 
                        ...selectedHospital, 
                        hospitalName: selectedHospital.name,
                        hospitalPhone: selectedHospital.phone
                    }}
                    inViewMode={viewMode}
                    setInViewMode={setViewMode}
                    onClose={onClose}
                />
            )}

        </div>
    );
}

export default ViewAllHospitals;
