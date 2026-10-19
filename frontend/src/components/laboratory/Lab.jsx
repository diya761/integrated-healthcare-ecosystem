import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import InputBox from '../ui/InputBox';
import Button from '../ui/Button';
import { MdDelete } from 'react-icons/md';
import { IoMdAdd } from "react-icons/io";
import { useGetHospitalLabsQuery } from '../../services/hospitalApi';
import { useActivateLaboratoryMutation, useAddLaboratoryMutation, useDeactivateLaboratoryMutation, useEditLabMutation } from '../../services/laboratorApi';
import { createLabSchema } from '../../schemas/requestSchema';
import ViewLabTests from './ViewLabTests';
import ViewLabStaff from './ViewLabStaff';
import { RiPencilFill } from 'react-icons/ri';
import PaginationButtons from '../ui/PaginationButtons';
import { MdScience } from "react-icons/md";
import { FaCheckCircle } from 'react-icons/fa';
import { FaCircleMinus } from 'react-icons/fa6';

function Lab() {
    const [showAddForm, setShowAddForm] = useState(false);
    const [selectedLab, setSelectedLab] = useState(null);
    const [viewLabTests, setViewLabTests] = useState(false);
    const [viewStaffDetails, setViewStaffDetails] = useState(false);
    const [editLab, setEditLab] = useState(null);
    const [currentTab, setTab] = useState(1);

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
    const [editingLab, { isLoading: editingLabLoading }] = useEditLabMutation();

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const recordsPerPage = 5;

    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

    const currentLabs = labs?.slice(indexOfFirstRecord, indexOfLastRecord) || [];
    const totalPages = labs ? Math.ceil(labs.length / recordsPerPage) : 0;

    const statCards = [
        {
            name: 'Total Laboratories',
            value: labs?.length ?? 0,
            icon: MdScience,
            color: 'text-slate-700 bg-slate-100 border-slate-200',
            cardStyle: 'bg-white border-slate-200 hover:border-slate-300',
            tab: 1
        },
        {
            name: 'Active Laboratories',
            value: labs?.filter(ph => ph.active).length ?? 0,
            icon: FaCheckCircle,
            color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
            cardStyle: 'bg-white border-slate-200 hover:border-emerald-300',
            tab: 2
        },
        {
            name: 'Deactivated Laboratories',
            value: labs?.filter(ph => !ph.active).length ?? 0,
            icon: FaCircleMinus,
            color: 'text-rose-700 bg-rose-50 border-rose-200',
            cardStyle: 'bg-white border-slate-200 hover:border-rose-300',
            tab: 3
        },
    ];

    const { register, handleSubmit, resetField, setValue, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(createLabSchema),
        defaultValues: { name: "" }
    });

    const onSubmit = async (data) => {
        if (!hospitalId) {

        }
        try {
            if (editLab) {
                const payload = { ...data, labId: editLab };
                console.log(payload)

                await editingLab(payload).unwrap();

                setEditLab(null);
            } else {
                const payload = { ...data, hospitalId: hospitalId };
                console.log(payload)

                await addLab(payload).unwrap();
            }
            resetField("name");
            setShowAddForm(false);
        } catch (err) {
            console.error("Failed to add lab:", err);
        }
    };

    const handleDeactivate = async (labId) => {
        try {
            await deactivate((labId)).unwrap();
        } catch (err) {
            console.error("Failed to deactivate laboratory:", err);
        }
    };

    const handleActivate = async (labId) => {
        try {

            const res = await activate(labId).unwrap();

            console.log(res);

        } catch (err) {
            console.error("Failed to activate lab:", err);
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
        setEditLab(null)
        setViewLabTests(false);
        setViewStaffDetails(false);
    }

    useEffect(() => {
        if (editLab) {
            const labToEdit = labs?.find(d => d.labId === editLab);
            if (labToEdit) {
                setValue("name", labToEdit.labName);
            }
        } else {
            setValue("name", "");
        }
    }, [editLab, labs, setValue]);


    return (
        <div className='w-full min-h-[50vh] flex items-top justify-center py-4'>
            <div className='w-full max-w-8xl mx-4 bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-12 text-left'>

                {/* Header */}
                <div className="border-b border-slate-100 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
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
                {(showAddForm || editLab) ? (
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
                                    onClick={onClose}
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
                        <div className="px-4 bg-white rounded-b-none py-5 rounded-md shadow-sm">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-1 lg:grid-cols-3">
                                {statCards.map((card, index) => {
                                    const Icon = card.icon;
                                    return (
                                        <button type="button" onClick={() => setTab(card.tab)} className='text-left'>
                                            <div
                                                key={index}
                                                className={`py-4 px-6 rounded-2xl border shadow-sm transition-all duration-200 hover:shadow-md flex items-center justify-start gap-4 'border-gray-100'
                                    ${card.cardStyle}
                                `}
                                            >
                                                <div className={`p-2 rounded-full border ${card.color}`}>
                                                    {Icon ? <Icon className="w-7 h-7" /> : <span className="w-6 h-6 block bg-current opacity-20 rounded" />}
                                                </div>

                                                <div className="space-y-1">
                                                    <p className="text-md font-semibold text-gray-600 tracking-wide">
                                                        {card.name}
                                                    </p>
                                                    <p className="text-3xl font-bold text-gray-900 tracking-tight">
                                                        {card.value}
                                                    </p>
                                                </div>

                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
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
                                <table className="min-w-full divide-y divide-slate-100 mb-4">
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
                                            currentLabs?.filter(lab => (currentTab === 2) ? lab.active : (currentTab === 3 ? !lab.active : lab))
                                                .map((lab) => (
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
                                                                        onClick={() => setEditLab(lab.labId)}
                                                                        disabled={editLab != null}
                                                                        className="cursor-pointer text-slate-400 hover:text-rose-600 transition-colors rounded-lg pl-1 hover:bg-rose-50 inline-flex items-center justify-center"
                                                                    >
                                                                        <RiPencilFill size={20} />
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleDeactivate(lab.labId)}
                                                                        disabled={deactivatingLab}
                                                                        className="cursor-pointer text-slate-400 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-lg hover:bg-rose-50 inline-flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-rose-500"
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

                                {!labLoading && !islabFetchError && totalPages > 1 && (
                                    <PaginationButtons currentPage={currentPage} setCurrentPage={setCurrentPage} totalPages={totalPages} />
                                )}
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
