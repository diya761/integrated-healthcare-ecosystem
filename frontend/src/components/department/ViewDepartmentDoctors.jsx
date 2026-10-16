import React, { useEffect, useState } from 'react'
import { useGetDeptDoctorsQuery } from '../../services/departmentApi';
import { useRemoveUserHospitalRoleMutation } from '../../services/hospitalStaffApi';
import { IoClose } from 'react-icons/io5';
import { IoIosMail, IoMdCall } from 'react-icons/io';
import { MdDelete } from 'react-icons/md';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6';

function ViewDepartmentDoctors({ dept, onClose }) {
    console.log(dept.deptId);


    const { data: doctors, isLoading: loadingDoctors, isError: isDoctorError, error: doctorError } = useGetDeptDoctorsQuery(
        dept.deptId,
        { skip: !dept.deptId }
    );

    const [removeDoctor, { isLoading: removingDoctor }] = useRemoveUserHospitalRoleMutation();

    const handleRemovedoctor = async (id) => {
        const response = await removeDoctor(id).unwrap();
        console.log(response);

    }

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const recordsPerPage = 5;

    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

    const currentDoctors = doctors?.slice(indexOfFirstRecord, indexOfLastRecord) || [];
    const totalPages = doctors ? Math.ceil(doctors.length / recordsPerPage) : 0;

    const [inputVal, setInputVal] = useState(currentPage.toString());

    useEffect(() => {
        setInputVal(currentPage.toString());
    }, [currentPage]);

    const handleInputChange = (e) => {
        setInputVal(e.target.value);
    };

    const handleInputBlurOrSubmit = () => {
        const num = parseInt(inputVal, 10);
        if (!isNaN(num) && num >= 1 && num <= totalPages) {
            setCurrentPage(num);
        } else {
            setInputVal(currentPage.toString());
        }
    };

    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm p-4" onClick={onClose}>
                <div className="relative w-full max-w-6xl max-h-[85vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>

                    {/* Header */}
                    <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-8 pt-8 pb-2">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{dept.deptName} Department Doctor Directory</h2>
                            <p className="mt-1 text-md text-slate-500 dark:text-slate-400">
                                Manage authorized personnel and active department doctors.
                            </p>
                        </div>

                        <button onClick={onClose} className="cursor-pointer rounded-xl p-2 text-slate-800 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-colors" aria-label="Close">
                            <IoClose size={22} />
                        </button>
                    </div>

                    {/* Content Body */}
                    <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50 dark:bg-slate-950/20">

                        {/* Loading State*/}
                        {loadingDoctors && (
                            <div className="overflow-hidden rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/50 shadow-sm animate-pulse">
                                <div className="h-10 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-100 dark:border-slate-800"></div>
                                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {[1, 2, 3, 4].map((n) => (
                                        <div key={n} className="flex items-center justify-between px-6 py-4 space-x-4">
                                            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
                                            <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/6"></div>
                                            <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/6"></div>
                                            <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/12"></div>
                                            <div className="hidden lg:block h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/4"></div>
                                            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-6"></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Error State */}
                        {isDoctorError && (
                            <div className="text-center py-8 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 rounded-xl p-4 text-rose-700 dark:text-rose-400 text-sm">
                                Failed to load doctor directory. Please try again.
                            </div>
                        )}

                        {/* Empty State */}
                        {(!loadingDoctors && !isDoctorError) && doctors?.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <p className="mt-4 text-lg font-semibold text-slate-800 dark:text-slate-400">No doctor members listed.</p>
                                <p className="text-md text-slate-500 dark:text-slate-500">Add personnel to populate this directory.</p>
                            </div>
                        )}
                        {console.log(doctors)
                        }

                        {(!loadingDoctors && !isDoctorError) && (doctors?.length > 0) && (

                            <div className="overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/50 shadow-sm">
                                <table className="w-full border-collapse text-left text-md text-slate-500 dark:text-slate-400">
                                    <thead className="bg-slate-50 text-sm font-semibold uppercase tracking-wider text-slate-700 dark:bg-slate-800/70 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800">
                                        <tr>
                                            <th scope="col" className="px-4 py-3.5">Name</th>
                                            <th scope="col" className="px-4 py-3.5">Consultation Fee</th>
                                            <th scope="col" className="px-4 py-3.5">YOE</th>
                                            <th scope="col" className="px-6 py-3.5">Qualification</th>

                                            <th scope="col" className="px-4 py-3.5">Expertise</th>
                                            <th scope="col" className="px-6 py-3.5">Contact Details</th>
                                            <th scope="col" className="relative px-6 py-3.5"><span className="sr-only">Actions</span></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {currentDoctors?.map((doctor) => (
                                            <tr key={doctor.identityId}>
                                                <td className="whitespace-nowrap px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                                                    Dr. {doctor.name}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <span className="inline-flex items-center gap-1.5 font-semibold text-green-700 dark:text-green-400">
                                                        {doctor.consultationFee}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-slate-800 dark:text-slate-400">
                                                    {doctor.metadata?.["Years Of Experience"] ? doctor.metadata?.["Years Of Experience"] : "N/A"}
                                                </td>
                                                <td className="pharmacywhitespace-nowrap px-6 py-4 text-slate-800 dark:text-slate-400">
                                                    <span className="flex items-center gap-1.5">
                                                        {doctor.metadata?.Qualifications ? doctor.metadata?.Qualifications : "N/A"}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-800 dark:text-slate-300">
                                                    {doctor.metadata?.Expertise ? doctor.metadata.Expertise : "N/A"}
                                                </td>
                                                <td className="pharmacywhitespace-nowrap px-6 py-4 text-slate-800 dark:text-slate-400">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="flex items-center gap-1.5">
                                                            <IoIosMail size={18} className="text-slate-400" />
                                                            {doctor.email}
                                                        </span>
                                                        <span className="flex items-center gap-1.5">
                                                            <IoMdCall size={18} className="text-slate-400" />
                                                            {doctor.phone}
                                                        </span>
                                                    </div>
                                                </td>



                                                <td className="whitespace-nowrap px-2 py-4 text-right">
                                                    <div className="flex justify-end">
                                                        <button
                                                            onClick={() => handleRemovedoctor(doctor.identityId)}
                                                            aria-label={`Remove ${doctor.name}`}
                                                            className="cursor-pointer group flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors"
                                                        >
                                                            <MdDelete size={20} className="transition-transform group-hover:scale-105" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>


                    {!loadingDoctors && !isDoctorError && totalPages > 1 && (
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-2 pb-3">

                            <div className="flex items-center gap-3">

                                {/* Previous Button */}
                                <button
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    type="button"
                                    className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white disabled:pointer-events-none disabled:opacity-40"
                                >
                                    <FaChevronLeft className="h-3.5 w-3.5" />
                                </button>

                                <div className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-3 py-1 text-sm font-medium select-none text-slate-700 dark:text-slate-300">
                                    <span>Page</span>
                                    <input
                                        type="text"
                                        value={inputVal}
                                        onChange={handleInputChange}
                                        onBlur={handleInputBlurOrSubmit}
                                        onKeyDown={(e) => e.key === 'Enter' && handleInputBlurOrSubmit()}
                                        className="w-10 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-center font-bold text-slate-800 dark:text-slate-100 outline-none shadow-inner focus:border-green-500 focus:ring-1 focus:ring-green-500 py-0.5 text-sm transition-colors"
                                    />
                                    <span>of <span className="text-slate-800 dark:text-slate-200 px-1 font-semibold">{totalPages}</span></span>
                                </div>

                                {/* Next Button */}
                                <button
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    type="button"
                                    className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 shadow-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white disabled:pointer-events-none disabled:opacity-40"
                                >
                                    <FaChevronRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950">
                        <button
                            onClick={onClose}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 transition-colors"
                        >
                            Close
                        </button>
                    </div>

                </div>
            </div>
        </>
    )
}

export default ViewDepartmentDoctors
