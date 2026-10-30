import React, { useState, useMemo } from 'react';
import { useGetAllDoctorQuery } from '../services/doctorApi';
import { IoIosMail, IoIosWarning, IoMdCall, IoIosSearch, IoIosCloseCircle } from "react-icons/io";
import { FaLocationDot } from "react-icons/fa6";
import { IoPersonCircle } from "react-icons/io5";
import { useSelector } from 'react-redux';
import AppointmentForm from '../components/appointment/AppointmentForm';

function BookAppointment() {
    const { user } = useSelector(state => state.auth);

    const { data: doctors, isLoading: fetchingDoctors, isSuccess: doctorsFetched, error: doctorFetchError } = useGetAllDoctorQuery();

    const [selectedDepts, setSelectedDepts] = useState({});
    const [bookingDetails, setBookingDetails] = useState(null);

    // Search and filter state
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDept, setFilterDept] = useState('');
    const [filterExp, setFilterExp] = useState('');

    const handleDeptChange = (detailId, dept) => {
        setSelectedDepts(prev => ({ ...prev, [detailId]: dept }));
    };

    const handleConfirmBooking = (data) => {
        setBookingDetails(data);
    };

    const onClose = () => {
        setBookingDetails(null);
    };

    // Extract numeric years of experience from additionalInfo
    const getDoctorExperience = (doctor) => {
        if (!doctor?.additionalInfo) return 0;
        const expEntry = Object.entries(doctor.additionalInfo).find(([key]) =>
            /years|experience/i.test(key)
        );
        if (!expEntry) return 0;
        const parsed = parseInt(String(expEntry[1]).match(/\d+/)?.[0] || '0', 10);
        return isNaN(parsed) ? 0 : parsed;
    };

    // Extract unique active department names across all doctors for the filter dropdown
    const availableDepartments = useMemo(() => {
        if (!doctors) return [];
        const deptsSet = new Set();
        doctors.forEach(doc => {
            (doc.departmentConsulationFee || []).forEach(dept => {
                if (dept.deptStatus === "ACTIVE" && dept.deptName) {
                    deptsSet.add(dept.deptName);
                }
            });
        });
        return Array.from(deptsSet).sort();
    }, [doctors]);

    // Filtered doctor list based on search term, department filter & yoe range
    const filteredDoctors = useMemo(() => {
        if (!doctors) return [];

        return doctors.filter(doctor => {
            const query = searchTerm.toLowerCase().trim();
            const matchesSearch =
                !query ||
                doctor.doctorName?.toLowerCase().includes(query) ||
                doctor.hospitalName?.toLowerCase().includes(query) ||
                doctor.hospitalAddress?.addressLine?.toLowerCase().includes(query) ||
                doctor.hospitalAddress?.state?.toLowerCase().includes(query) ||
                doctor.hospitalAddress?.pinCode?.toLowerCase().includes(query) ||
                doctor.hospitalAddress?.country?.toLowerCase().includes(query) ||
                doctor.hospitalAddress?.city?.toLowerCase().includes(query);

            const matchesDept =
                !filterDept ||
                (doctor.departmentConsulationFee || []).some(
                    dept => dept.deptStatus === "ACTIVE" && dept.deptName === filterDept
                );

            const exp = getDoctorExperience(doctor);
            let matchesExp = true;
            if (filterExp === '0-3') matchesExp = exp >= 0 && exp <= 3;
            else if (filterExp === '3-5') matchesExp = exp > 3 && exp <= 5;
            else if (filterExp === '5-10') matchesExp = exp > 5 && exp <= 10;
            else if (filterExp === '10+') matchesExp = exp > 10;

            return matchesSearch && matchesDept && matchesExp;
        });
    }, [doctors, searchTerm, filterDept, filterExp]);

    return (
        <div className="min-h-screen bg-white rounded-lg m-2 py-7 px-4 sm:px-6 lg:px-8">
            <div className="max-w-full mx-auto">
                {/* Header */}
                <div className="mb-4 border-b border-slate-200 pb-3">
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Book an Appointment</h1>
                    <p className="mt-2 text-md text-slate-500">Select a specialist and choose your required department consultation.</p>
                </div>

                {/* Search & Filter Bar */}
                <div className="mb-6 rounded-2xl">
                    <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
                        {/* Search Input */}
                        <div className="relative w-full md:flex-1">
                            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-600">
                                <IoIosSearch size={20} />
                            </span>
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search doctor, hospital, or address..."
                                className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-700/20 focus:border-green-800 text-slate-800 placeholder-slate-600 transition-all shadow-sm"
                            />
                            {searchTerm && (
                                <button
                                    type="button"
                                    onClick={() => setSearchTerm('')}
                                    className="cursor-pointer absolute inset-y-0 right-0 pr-3 flex items-center text-slate-600 hover:text-slate-600"
                                >
                                    <IoIosCloseCircle size={20} />
                                </button>
                            )}
                        </div>

                        {/* Department Dropdown Filter */}
                        <div className="w-full sm:w-auto md:w-56">
                            <select
                                value={filterDept}
                                onChange={(e) => setFilterDept(e.target.value)}
                                className="w-full py-2.5 px-3 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-700/20 focus:border-green-800 text-slate-700 shadow-sm transition-all cursor-pointer"
                            >
                                <option value="">All Departments</option>
                                {availableDepartments.map((deptName) => (
                                    <option key={deptName} value={deptName}>
                                        {deptName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Experience (YoE) Dropdown Filter */}
                        <div className="w-full sm:w-auto md:w-52">
                            <select
                                value={filterExp}
                                onChange={(e) => setFilterExp(e.target.value)}
                                className="w-full py-2.5 px-3 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-700/20 focus:border-green-800 text-slate-700 shadow-sm transition-all cursor-pointer"
                            >
                                <option value="">All Experience</option>
                                <option value="0-3">0 - 3 Years</option>
                                <option value="3-5">3 - 5 Years</option>
                                <option value="5-10">5 - 10 Years</option>
                                <option value="10+">10+ Years</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {fetchingDoctors && (
                    <div className="flex flex-col items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
                        <p className="mt-4 text-slate-700 font-medium animate-pulse">Loading available doctors...</p>
                    </div>
                )}

                {/* Error State */}
                {doctorFetchError && (
                    <div className="bg-red-50 border-l-4 border-red-700 p-4 rounded-md my-4">
                        <div className="flex">
                            <span className="text-red-700 text-2xl mr-3 my-auto"><IoIosWarning size={30} /></span>
                            <div>
                                <h3 className="text-md font-bold text-red-800">Failed to load medical staff</h3>
                                <p className="text-sm text-red-700 mt-1">Please try refreshing the page or contact network support.</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Success State & Doctor List */}
                {doctorsFetched && doctors && (
                    <div className="grid grid-cols-1 gap-6">
                        {filteredDoctors.length === 0 ? (
                            <div className="text-center py-12 bg-slate-50 border border-slate-200 rounded-2xl p-6">
                                <p className="text-slate-600 font-medium text-base">No doctors found matching your search.</p>
                                <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or search keywords.</p>
                            </div>
                        ) : (
                            filteredDoctors.map((doctor) => {
                                const departments = doctor.departmentConsulationFee || [];
                                const activeDept = selectedDepts[doctor.detailId] || (departments[0]?.deptStatus === "ACTIVE" && departments[0]);
                                const activeFee = activeDept?.fee || 0;

                                return (
                                    <div key={doctor.detailId} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col lg:flex-row justify-between overflow-hidden">

                                        {/* Doctor Identity & Info Blocks */}
                                        <div className="p-6 flex-1">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <h2 className="text-xl font-bold text-slate-800">Dr. {doctor.doctorName}</h2>
                                                </div>
                                            </div>

                                            {/* Contact Links */}
                                            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-b border-slate-100 pb-3">
                                                <div className="flex items-center text-sm text-slate-600">
                                                    <span className="mr-1.5"><IoIosMail size={18} /></span>
                                                    <a href={`mailto:${doctor.doctorEmail}`} className="hover:text-green-600 transition-colors truncate max-w-[200px]">{doctor.doctorEmail}</a>
                                                </div>
                                                <div className="flex items-center text-sm text-slate-600">
                                                    <span className="mr-1.5"><IoMdCall size={18} /></span>
                                                    <a href={`tel:${doctor.doctorPhone}`} className="hover:text-green-600 transition-colors">{doctor.doctorPhone}</a>
                                                </div>
                                            </div>

                                            {/* About & Location info */}
                                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {/* About Segment */}
                                                {doctor.additionalInfo && Object.keys(doctor.additionalInfo).length > 0 && (
                                                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex flex-col">
                                                        <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                                                            <IoPersonCircle size={18} className='inline mb-1' /> About
                                                        </div>
                                                        <div className="text-sm text-slate-500 space-y-1">
                                                            {Object.entries(doctor.additionalInfo).map(([key, value]) => (
                                                                <p key={key}>
                                                                    <strong className="text-slate-600">{key}: </strong> {String(value)}
                                                                </p>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Hospital Details */}
                                                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                                                    <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                                                        <FaLocationDot size={14} className='inline mb-1' /> Practice Location
                                                    </div>
                                                    <p className="text-sm font-bold text-slate-700 truncate">{doctor.hospitalName?.toUpperCase()}</p>
                                                    <p className="text-sm text-slate-500 mt-1">
                                                        {doctor.hospitalAddress?.addressLine}, {doctor.hospitalAddress?.city}, {doctor.hospitalAddress?.state} - {doctor.hospitalAddress?.pinCode}
                                                    </p>
                                                    <div className="flex items-center text-sm text-slate-600 mt-2">
                                                        <span className="mr-1.5"><IoIosMail size={16} /></span>
                                                        <a href={`mailto:${doctor.hospitalEmail}`} className="hover:text-green-600 transition-colors truncate">{doctor.hospitalEmail}</a>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Panel */}
                                        <div className="border-t lg:border-t-0 lg:border-l border-slate-100 bg-slate-50/60 p-6 flex flex-col justify-between lg:w-80 shrink-0">
                                            {/* Department Selector Segment */}
                                            <div className="mb-4">
                                                <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                                                    Select Department
                                                </label>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {departments.map((dept) => (
                                                        (dept.deptStatus === "ACTIVE" && <button
                                                            key={dept.deptId}
                                                            type="button"
                                                            onClick={() => handleDeptChange(doctor.detailId, dept)}
                                                            className={`px-2.5 py-1 rounded-lg text-[12px] font-semibold border transition-all ${activeDept === dept
                                                                ? 'bg-[#1d4c4a] border-[#1b4e4b] text-white shadow-sm'
                                                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                                                                }`}
                                                        >
                                                            {dept.deptName}
                                                        </button>)
                                                    ))}
                                                    {departments.filter(dept => dept.deptStatus === "ACTIVE").length === 0 && (
                                                        <p className="text-sm text-slate-500 italic p-2 border rounded-xl bg-white border-slate-300">
                                                            No departments currently available.
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between lg:flex-col lg:items-stretch gap-4 pt-4 border-t border-slate-200/60 lg:border-t-0 lg:pt-0">
                                                <div>
                                                    <p className="text-[12px] mb-0.5 text-slate-600 uppercase tracking-wider font-semibold">Consultation Fee</p>
                                                    <p className="text-2xl font-black text-slate-900">₹{activeFee}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleConfirmBooking({
                                                        hospitalId: doctor.hospitalId,
                                                        doctorDetailId: doctor.detailId,
                                                        departmentId: activeDept?.deptId,
                                                        patientEmail: user.userEmail
                                                    })}
                                                    className="cursor-pointer bg-[#103533] hover:bg-[#1f504c] text-white text-sm font-bold px-5 py-2.5 lg:w-full text-center rounded-xl transition-all transform active:scale-95 shadow-sm shadow-green-200"
                                                >
                                                    Confirm Appointment
                                                </button>
                                            </div>
                                        </div>

                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>
            {bookingDetails && (
                <AppointmentForm
                    details={bookingDetails}
                    onClose={onClose}
                />
            )}
        </div>
    );
}

export default BookAppointment;