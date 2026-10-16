import React, { useState } from 'react'
import { useSelector } from 'react-redux';
import { useGetHospitalPharmaciesQuery } from '../../services/hospitalApi';
import { zodResolver } from '@hookform/resolvers/zod';
import InputBox from '../ui/InputBox';
import Button from '../ui/Button';
import { MdDelete } from 'react-icons/md';
import { IoMdAdd } from "react-icons/io";
import PharmacyDetails from './PharmacyDetails';
import ViewPharmacyStaffDetails from './ViewPharmacyStaffDetails';
import { useActivatePharmacyMutation, useDeactivatePharmacyMutation } from '../../services/pharmacyApi';
import { BsArrowRightCircle } from "react-icons/bs";
import { Link } from "react-router-dom";

function Pharmacy() {
    const [showAddForm, setShowAddForm] = useState(false);
    const { user } = useSelector(state => state.auth);
    const [selectedPharmacy, setSelectedPharmacy] = useState(null);
    const [viewPharmacyDetails, setViewPharmacyDetails] = useState(false);
    const [viewStaffDetails, setViewStaffDetails] = useState(false);

    const ifHospitalAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).flat().includes("ROLE_HOSPITAL_ADMIN")
        : false;

    const hospitalId = ifHospitalAdmin && Object.keys(user.hospitalRoles).find(
        key => user.hospitalRoles[key].includes("ROLE_HOSPITAL_ADMIN")
    );

    const {
        data: pharmacies,
        isLoading: pharmacyLoading,
        isError: isPharmacyFetchError,
        error: pharmacyFetchError
    } = useGetHospitalPharmaciesQuery(hospitalId, { skip: !hospitalId });

    console.log(pharmacies);

    const [deactivate, { isLoading: deactivatingPharmacy }] = useDeactivatePharmacyMutation();
    const [activate, { isLoading: activatingPharmacy }] = useActivatePharmacyMutation();


    const onClose = () => {
        setShowAddForm(false);
        setViewPharmacyDetails(false);
        setViewStaffDetails(false);
    }

    const handleViewDetails = (pharmacy) => {
        setViewPharmacyDetails(true);
        setSelectedPharmacy(pharmacy);
    }

    const handleStaffDetails = (pharmacy) => {
        setViewStaffDetails(true);
        setSelectedPharmacy(pharmacy);
    }

    const handleDeactivate = async (pharmacyId) => {
        const response = await deactivate(pharmacyId).unwrap();
        console.log(response);
    }

    const handleActivate = async (pharmacyId) => {
        const response = await activate(pharmacyId).unwrap();
        console.log(response);
    }

    return (
        <div className='w-full min-h-[50vh] flex items-top justify-center py-4'>
            <div className='w-full max-w-8xl mx-4 bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-12 text-left'>

                {/* Header */}
                <div className="mb-5 border-b border-slate-100 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h2 className="text-xl md:text-3xl font-bold text-[#174d49]"> Pharmacies </h2>
                        <p className="mt-2 text-lg text-[#36615b]">
                            List of all pharmacies belonging to the hospital you manage.
                        </p>
                    </div>
                    <div>
                        <Button
                            type="button"
                            onClick={() => setShowAddForm(!showAddForm)}
                            className="rounded-xl px-6 py-2.5 text-md font-medium shadow-sm bg-[#174d49] text-white transition-all hover:opacity-90"
                        >
                            {showAddForm ? 'View List' : <span><IoMdAdd className='inline' /> Add Pharmacy</span>}
                        </Button>
                    </div>
                </div>

                <div>
                    {/* Loading and Error States */}
                    {pharmacyLoading && <p className="text-[#7a9692] text-center py-4">Loading pharmacies...</p>}
                    {isPharmacyFetchError && (
                        <p className="text-red-500 text-center py-8">
                            Error loading pharmacies: {pharmacyFetchError?.data?.message || 'Something went wrong.'}
                        </p>
                    )}

                    {/* Pharmacies List Grid */}
                    {!pharmacyLoading && !isPharmacyFetchError && pharmacies && (
                        <div className="overflow-hidden border border-slate-100 rounded-xlsm:justify-end gap-1 overflow-x-auto whitespace-nowrap scrollbar-auto">
                            <table className="min-w-full divide-y divide-slate-100">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-5 py-2 md:px-10 md:py-4 text-left text-sm font-semibold uppercase tracking-wider text-[#174d49]">Pharmacy Name</th>
                                        <th className="px-5 py-2 md:px-10 md:py-4 text-left text-sm font-semibold uppercase tracking-wider text-[#174d49]">Status</th>
                                        <th className="px-5 py-2 md:px-10 md:py-4 text-right text-sm font-semibold uppercase tracking-wider text-[#174d49]">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-100">
                                    {console.log(pharmacies)
                                    }
                                    {pharmacies.length === 0 ? (
                                        <tr>
                                            <td colSpan="3" className="px-6 py-10 text-center text-md text-[#7a9692]">
                                                No pharmacies found. Click "Add Pharmacy" to create one.
                                            </td>
                                        </tr>
                                    ) : (

                                        pharmacies?.map((pharmacy) => (
                                            <tr key={pharmacy.pharmacyId} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="whitespace-nowrap px-4 py-3 text-md font-medium text-slate-800 md:px-6 md:py-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="truncate max-w-[150px] md:max-w-[250px]" title={pharmacy.pharmacyName}>
                                                            {pharmacy.pharmacyName}
                                                        </span>
                                                        <div className="group relative inline-flex items-center">
                                                            <Link to="/pharmacy-inventory">
                                                                <BsArrowRightCircle
                                                                    size={18}
                                                                    className="shrink-0 text-slate-400 hover:text-green-800 transition-colors cursor-pointer"
                                                                />
                                                            </Link>
                                                            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                                                                View Inventory
                                                            </span>
                                                        </div>

                                                    </div>
                                                </td>


                                                <td className="px-5 py-2 md:px-10 md:py-4 whitespace-nowrap text-md">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${pharmacy.active !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                                        {pharmacy.active !== false ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-2 md:px-10 md:py-4 whitespace-nowrap text-right text-md font-medium">
                                                    {pharmacy.active !== false ? (
                                                        <div className='flex flex-wrap justify-end items-center gap-3'>

                                                            <button
                                                                className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-emerald-800 text-white hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                                                                onClick={() => handleViewDetails(pharmacy)}
                                                            >
                                                                Pharmacy Details
                                                            </button>

                                                            <button
                                                                className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                                                                onClick={() => handleStaffDetails(pharmacy)}
                                                            >
                                                                Staff Details
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => handleDeactivate(pharmacy.pharmacyId)}
                                                                disabled={deactivatingPharmacy}
                                                                className="cursor-pointer p-1.5 text-slate-400 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-lg hover:bg-rose-50 inline-flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-rose-500"
                                                                title="Deactivate pharmacy"
                                                            >
                                                                <MdDelete size={20} />
                                                            </button>
                                                        </div>
                                                    ) :
                                                        <div className='flex flex-wrap justify-end items-center gap-3'>

                                                            <button
                                                                className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-emerald-800 text-white hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                                                                disabled={activatingPharmacy}
                                                                onClick={() => handleActivate(pharmacy.pharmacyId)}
                                                            >
                                                                Activate
                                                            </button>
                                                        </div>}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

            </div>
            {(showAddForm || (viewPharmacyDetails && selectedPharmacy)) &&
                <PharmacyDetails
                    showAddForm={showAddForm}
                    pharmacy={showAddForm ? null : {
                        name: selectedPharmacy.pharmacyName,
                        services: selectedPharmacy.additionalDetails.services,
                        ...selectedPharmacy
                    }}
                    onClose={onClose} />
            }
            {viewStaffDetails && selectedPharmacy && <ViewPharmacyStaffDetails pharmacy={selectedPharmacy} onClose={onClose} />}
        </div>
    );
}

export default Pharmacy
