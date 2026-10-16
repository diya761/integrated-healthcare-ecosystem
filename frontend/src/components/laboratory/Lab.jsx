import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import InputBox from '../ui/InputBox';
import Button from '../ui/Button';
import { MdDelete } from 'react-icons/md';
import { IoMdAdd } from "react-icons/io";
import { useGetHospitalLabsQuery } from '../../services/hospitalApi';
import { useActivateLaboratoryMutation, useAddLaboratoryMutation, useDeactivateLaboratoryMutation } from '../../services/laboratorApi';
import { createLabSchema } from '../../schemas/requestSchema';
import ViewLabTests from './ViewLabTests';
import ViewLabStaff from './ViewLabStaff';

function Lab() {
    const [showAddForm, setShowAddForm] = useState(false);
    const [selectedLab, setSelectedLab] = useState(null);
    const [viewLabTests, setViewLabTests] = useState(false);
    const [viewStaffDetails, setViewStaffDetails] = useState(false);

    const { user } = useSelector(state => state.auth);

    const ifHospitalAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).flat().includes("ROLE_HOSPITAL_ADMIN")
        : false;

    const hospitalId = ifHospitalAdmin && Object.keys(user.hospitalRoles).find(
        key => user.hospitalRoles[key].includes("ROLE_HOSPITAL_ADMIN")
    );

    const {
        data: labs,
        isLoading: labLoading,
        isError: islabFetchError,
        error: labFetchError
    } = useGetHospitalLabsQuery(hospitalId, { skip: !hospitalId });

    const [addLab, { isLoading: addingLab }] = useAddLaboratoryMutation();
    const [deactivate, { isLoading: deactivatingLab }] = useDeactivateLaboratoryMutation();
    const [activate, { isLoading: activatingLab }] = useActivateLaboratoryMutation();


    const { register, handleSubmit, resetField, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(createLabSchema),
        defaultValues: { name: "" }
    });

    const onSubmit = async (data) => {
        if (!hospitalId) {

        }
        const payload = { ...data, hospitalId: hospitalId };
        try {
            console.log(payload)
            await addLab(payload).unwrap();

            resetField("name");
            setShowAddForm(false); // Hide form on successful addition
        } catch (err) {
            console.error("Failed to add laboratory:", err);
        }
    };

    const handleDeactivate = async (labId) => {
        if (window.confirm("Are you sure you want to deactivate this laboratory?")) {
            try {
                await deactivate((labId)).unwrap();
            } catch (err) {
                console.error("Failed to deactivate laboratory:", err);
            }
        }
    };

    const handleActivate = async (labId) => {
        try {

            const res = await activate(labId).unwrap();

            console.log(res);

        } catch (err) {
            console.error("Failed to activate department:", err);
        }
    }

    const handleViewTests = (lab) => {
        setViewLabTests(true);
        setSelectedLab(lab)
    }

    const handleStaffDetails = (lab) => {
        setViewStaffDetails(true);
        setSelectedLab(lab)
    }

    const onClose = () => {
        setViewLabTests(false);
        setViewStaffDetails(false);
    }


    return (
        <div className='w-full min-h-[50vh] flex items-top justify-center py-4'>
            <div className='w-full max-w-8xl mx-4 bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-12 text-left'>

                {/* Header */}
                <div className="mb-5 border-b border-slate-100 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h2 className="text-xl md:text-3xl font-bold text-[#174d49]"> Laboratories </h2>
                        <p className="mt-2 text-lg text-[#36615b]">
                            List of all laboratories belonging to the hospital you manage.
                        </p>
                    </div>
                    <div>
                        <Button
                            type="button"
                            onClick={() => setShowAddForm(!showAddForm)}
                            className="rounded-xl px-6 py-2.5 text-md font-medium shadow-sm bg-[#174d49] text-white transition-all hover:opacity-90"
                        >
                            {showAddForm ? 'View List' : <span><IoMdAdd className='inline' /> Add Laboratory</span>}
                        </Button>
                    </div>
                </div>

                {/* Lab Add Form */}
                {showAddForm ? (
                    <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100 transition-all">
                        <h3 className="text-xl font-bold text-[#174d49] mb-4">Create New Laboratory</h3>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <div className="w-full">
                                <InputBox
                                    label='Laboratory Name'
                                    placeholder='Enter a name for laboratory'
                                    type='text'
                                    required={true}
                                    error={errors.name?.message}
                                    {...register("name")}
                                />
                            </div>
                            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3 scroll-auto">
                                <Button
                                    type='button'
                                    onClick={() => setShowAddForm(false)}
                                    className="rounded-xl px-6 py-2.5 text-md bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type='submit'
                                    disabled={isSubmitting || addingLab}
                                    className="rounded-xl px-8 py-2.5 text-md font-medium shadow-md transition-all hover:opacity-90 bg-[#174d49] text-white"
                                >
                                    {isSubmitting || addingLab ? 'Creating...' : 'Save Laboratory'}
                                </Button>
                            </div>
                        </form>
                    </div>
                ) : (
                    <div>
                        {/* Loading and Error States */}
                        {labLoading && <p className="text-[#7a9692] text-center py-4">Loading laboratories...</p>}
                        {islabFetchError && (
                            <p className="text-red-500 text-center py-8">
                                Error loading laboratories: {labFetchError?.data?.message || 'Something went wrong.'}
                            </p>
                        )}

                        {/* laboratories List Grid */}
                        {!labLoading && !islabFetchError && labs && (
                            <div className="overflow-hidden border border-slate-100 rounded-xlsm:justify-end gap-1 overflow-x-auto whitespace-nowrap scrollbar-auto">
                                <table className="min-w-full divide-y divide-slate-100">
                                    <thead className="bg-slate-50">
                                        <tr>
                                            <th className="px-5 py-2 md:px-10 md:py-4 text-left text-sm font-semibold uppercase tracking-wider text-[#174d49]">laboratory Name</th>
                                            <th className="px-5 py-2 md:px-10 md:py-4 text-left text-sm font-semibold uppercase tracking-wider text-[#174d49]">Status</th>
                                            <th className="px-5 py-2 md:px-10 md:py-4 text-right text-sm font-semibold uppercase tracking-wider text-[#174d49]">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-slate-100">
                                        {labs.length === 0 ? (
                                            <tr>
                                                <td colSpan="3" className="px-6 py-10 text-center text-md text-[#7a9692]">
                                                    No laboratories found. Click "Add Laboratory" to create one.
                                                </td>
                                            </tr>
                                        ) : (
                                            labs?.map((lab) => (
                                                <tr key={lab.labId} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-5 py-2 md:px-10 md:py-4 whitespace-nowrap text-md font-medium text-slate-800">
                                                        {lab.labName}
                                                    </td>
                                                    <td className="px-5 py-2 md:px-10 md:py-4 whitespace-nowrap text-md">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${lab.active !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                                            {lab.active !== false ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-2 md:px-10 md:py-4 whitespace-nowrap text-right text-md font-medium">
                                                        {lab.active !== false ? (
                                                            <div className='flex flex-wrap justify-end items-center gap-3'>

                                                                <button
                                                                    className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-emerald-800 text-white hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                                                                    onClick={() => handleViewTests(lab)}
                                                                >
                                                                    View Lab Tests
                                                                </button>

                                                                <button
                                                                    className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                                                                    onClick={() => handleStaffDetails(lab)}
                                                                >
                                                                    Staff Details
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDeactivate(lab.labId)}
                                                                    disabled={deactivatingLab}
                                                                    className="cursor-pointer p-1.5 text-slate-400 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-lg hover:bg-rose-50 inline-flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-rose-500"
                                                                    title="Deactivate laboratory"
                                                                >
                                                                    <MdDelete size={20} />
                                                                </button>
                                                            </div>
                                                        ) :
                                                            <div className='flex flex-wrap justify-end items-center gap-3'>

                                                                <button
                                                                    className="cursor-pointer px-3 py-1.5 text-sm font-semibold bg-emerald-800 text-white hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                                                                    onClick={() => handleActivate(lab.labId)}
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

                )}

            </div>
            {viewLabTests && selectedLab && <ViewLabTests lab={selectedLab} onClose={onClose} />}
            {viewStaffDetails && selectedLab && <ViewLabStaff lab={selectedLab} onClose={onClose} />}
        </div>
    );
}

export default Lab;
