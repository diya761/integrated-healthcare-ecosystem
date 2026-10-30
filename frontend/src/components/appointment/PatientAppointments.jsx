import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useStartAppointmentMutation, useViewDoctorAppointmentQuery } from '../../services/appointmentApi';
import {
    LuCalendarDays,
    LuClock3,
    LuStethoscope,
    LuBuilding2,
    LuTicket,
    LuRefreshCw,
    LuPlay,
    LuClipboardList,
    LuUser,
} from 'react-icons/lu';
import { RiProgress5Line, RiResetLeftFill } from "react-icons/ri";
import { IoMdAlert } from "react-icons/io";
import { FaRegCheckCircle } from 'react-icons/fa';
import { useViewPatientProfileQuery, useViewProfileQuery } from '../../services/userApi';
import Button from '../ui/Button';
import PatientDetails from './PatientDetails';
import { useNavigate } from 'react-router-dom';

function PatientAppointments() {
    const { user } = useSelector((state) => state.auth);
    const getToday = () => {
        const now = new Date();
        const offset = now.getTimezoneOffset();

        return new Date(now.getTime() - offset * 60000)
            .toISOString()
            .slice(0, 10);
    };
    const [appointmentDateFiter, setAppointmentDateFilter] = useState(getToday);
    const [shiftFilter, setShiftFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [selectedPatientId, setSelectedPatientId] = useState(null);
    const navigate = useNavigate();

    const {
        data,
        isLoading,
        isError,
        refetch,
        isFetching,
    } = useViewDoctorAppointmentQuery(user?.userId, {
        skip: !user?.userId,
    });

    const appointments = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];

    const {
        data: selectedDoctor,
        isLoading: doctorLoading,
        isError: doctorError,
    } = useViewProfileQuery(user?.userId, {
        skip: !user?.userId,
    });

    const timeSlotOptions = useMemo(() => {
        return Object.entries(selectedDoctor?.metadata ?? {})
            .filter(([key, value]) => key.endsWith("Shift"))
            .map(([shift, timing]) => ({
                value: `${shift}: ${timing}`,
                label: `${shift}: ${timing}`
            }));
    }, [selectedDoctor]);

    const {
        data: selectedPatient,
        isLoading: patientLoading,
        isError: patientError,
    } = useViewPatientProfileQuery(selectedPatientId, {
        skip: !selectedPatientId,
    });

    const [startAppointment, { isLoading: startingAppointment }] = useStartAppointmentMutation();

    const filteredAppointments = useMemo(() => {
        return appointments.filter((appointment) => {
            const matchesDate = appointmentDateFiter === "" || appointment.appointmentDate === appointmentDateFiter;
            const matchesShift = shiftFilter === "ALL" || appointment.timeSlot === shiftFilter;
            const matchesStatus = statusFilter === "ALL" || appointment.status === statusFilter;

            return matchesDate && matchesShift && matchesStatus;
        });
    }, [appointments, appointmentDateFiter, shiftFilter, statusFilter]);


    const formatDate = (date) => {
        if (!date) return 'Not specified';
        return new Date(`${date}T00:00:00`).toLocaleDateString(
            'en-IN',
            {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }
        );
    };

    const handleStartAppointment = async (appointment) => {
        await startAppointment(appointment.id);
        navigate(`/consultation/${appointment.id}`)
    };

    const handleContinueAppointment = (appointment) => {
        navigate(`/consultation/${appointment.id}`)
    }

    const getStatusStyle = (status) => {
        switch (status) {
            case 'SCHEDULED':
                return 'bg-sky-50 text-sky-700 ring-sky-200';
            case 'IN_PROGRESS':
                return 'bg-indigo-50 text-indigo-700 ring-indigo-200';
            case 'COMPLETED':
                return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
            case 'CANCELLED':
                return 'bg-red-50 text-red-700 ring-red-200';
            default:
                return 'bg-gray-100 text-gray-600 ring-gray-200';
        }
    };

    const closeModal = () => {
        setSelectedPatientId(null);
    };


    if (isLoading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#DCE9E6] border-t-[#174D49]" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
                <IoMdAlert className="mx-auto mb-3 h-9 w-9 text-red-500" />
                <h2 className="font-semibold text-gray-900">
                    Unable to load appointments
                </h2>
                <p className="mt-2 text-sm text-gray-700">
                    Something went wrong while fetching your appointments.
                </p>
                <button
                    onClick={() => refetch()}
                    className="mt-5 rounded-xl bg-[#174D49] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#123E3B]"
                >
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F7F9F8] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full">
                {/* Header Container */}
                <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    {/* Title and Subtitle */}
                    <div className="flex-1 min-w-0">
                        <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                            <span>Patient Queue</span>
                            <span className="inline-flex items-center rounded-full bg-[#E5F0ED] px-3 py-1 text-sm font-semibold text-[#174D49]">
                                {filteredAppointments.length} records
                            </span>
                        </h1>
                        <p className="mt-1.5 text-md text-gray-600">
                            View scheduled appointments and begin patient consultations.
                        </p>
                    </div>

                    {/* Filters and Action Controls */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center md:justify-end">
                        <input
                            value={appointmentDateFiter}
                            type="date"
                            onChange={(event) => setAppointmentDateFilter(event.target.value)}
                            className="w-full sm:w-44 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-md text-slate-700 outline-none transition focus:border-[#36615b] focus:ring-4 focus:ring-[#36615b]/10"
                        />
                        <select
                            value={shiftFilter}
                            onChange={(event) => setShiftFilter(event.target.value)}
                            className="w-full sm:w-33 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-md text-slate-700 outline-none transition focus:border-[#36615b] focus:ring-4 focus:ring-[#36615b]/10"
                        >
                            <option value="ALL">All time slots</option>
                            {timeSlotOptions.map((slot) => (
                                <option key={slot.label} value={slot.label}>
                                    {slot.label}
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={() => {
                                setAppointmentDateFilter("");
                                setShiftFilter("ALL");
                                setStatusFilter("ALL");
                            }}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 active:bg-gray-100 disabled:opacity-60 w-full sm:w-auto"
                        >
                            <span>Clear Filters</span>
                        </button>

                        <button
                            onClick={() => refetch()}
                            disabled={isFetching}
                            title={isFetching ? "Refreshing..." : "Refresh data"}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 active:bg-gray-100 disabled:opacity-60 w-full sm:w-auto"
                        >
                            <LuRefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
                        </button>

                    </div>
                </div>

                {/* Queue summary */}
                <div className="mb-7 grid grid-cols-1 gap-4 md:grid-cols-4">
                    <button type='button' onClick={() => setStatusFilter("ALL")} className="block w-full text-left group">
                        <div className={`rounded-2xl border bg-white p-5 shadow-sm transition duration-200 group-hover:shadow-md ${statusFilter === "ALL" ? "border-[#174D49] ring-2 ring-[#174D49]/10 bg-gradient-to-br from-white to-[#E5F0ED]/20" : "border-gray-100 group-hover:border-gray-200"}`} >
                            <div className="flex flex-wrap items-center justify-between">
                                <p className="text-md font-semibold text-gray-700"> Total appointments </p>
                                <div className="rounded-xl bg-[#E5F0ED] p-2.5 text-[#174D49]">
                                    <LuClipboardList size={20} />
                                </div>
                            </div>
                            <p className="mt-2 text-3xl font-bold text-gray-950"> {filteredAppointments.length} </p>
                            <p className="mt-1 text-sm text-gray-600"> Appointments in this list </p>
                        </div>
                    </button>

                    <button type='button' onClick={() => setStatusFilter("SCHEDULED")} className="block w-full text-left group">
                        <div className={`rounded-2xl border bg-white p-5 shadow-sm transition duration-200 group-hover:shadow-md ${statusFilter === "SCHEDULED" ? "border-sky-600 ring-2 ring-sky-600/10 bg-gradient-to-br from-white to-sky-50/30" : "border-gray-100 group-hover:border-gray-200"}`} >
                            <div className="flex flex-wrap items-center justify-between">
                                <p className="text-md font-semibold text-gray-700"> Scheduled </p>
                                <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
                                    <LuCalendarDays size={20} />
                                </div>
                            </div>
                            <p className="mt-2 text-3xl font-bold text-gray-950"> {filteredAppointments.filter((a) => a.status === 'SCHEDULED').length} </p>
                            <p className="mt-1 text-sm text-gray-600"> Awaiting consultation </p>
                        </div>
                    </button>

                    <button type='button' onClick={() => setStatusFilter("COMPLETED")} className="block w-full text-left group">
                        <div className={`rounded-2xl border bg-white p-5 shadow-sm transition duration-200 group-hover:shadow-md ${statusFilter === "COMPLETED" ? "border-emerald-600 ring-2 ring-emerald-600/10 bg-gradient-to-br from-white to-emerald-50/30" : "border-gray-100 group-hover:border-gray-200"}`} >
                            <div className="flex flex-wrap items-center justify-between">
                                <p className="text-md font-semibold text-gray-700"> Completed </p>
                                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                                    <FaRegCheckCircle size={20} />
                                </div>
                            </div>
                            <p className="mt-2 text-3xl font-bold text-gray-950"> {filteredAppointments.filter((a) => a.status === 'COMPLETED').length} </p>
                            <p className="mt-1 text-sm text-gray-600"> Completed consultations </p>
                        </div>
                    </button>
                    <button type='button' onClick={() => setStatusFilter("IN_PROGRESS")} className="block w-full text-left group">
                        <div className={`rounded-2xl border bg-white p-5 shadow-sm transition duration-200 group-hover:shadow-md ${statusFilter === "IN_PROGRESS" ? "border-indigo-600 ring-2 ring-indigo-600/10 bg-gradient-to-br from-white to-indigo-50/30" : "border-gray-100 group-hover:border-gray-200"}`} >
                            <div className="flex flex-wrap items-center justify-between">
                                <p className="text-md font-semibold text-gray-700"> In Progress </p>
                                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                                    <RiProgress5Line size={22} />
                                </div>
                            </div>
                            <p className="mt-2 text-3xl font-bold text-gray-950"> {filteredAppointments.filter((a) => a.status === 'IN_PROGRESS').length} </p>
                            <p className="mt-1 text-sm text-gray-600"> Continue consultations </p>
                        </div>
                    </button>
                </div>

                {/* Queue list */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    {filteredAppointments.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0F5F3] text-[#39776E]">
                                <LuClipboardList size={30} />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900"> No appointments found </h3>
                            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-700"> Appointments assigned to you will appear here when available. </p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {filteredAppointments
                                .filter(appointment => statusFilter === "ALL" || appointment.status === statusFilter)
                                .map((appointment) => (
                                    <div key={appointment.id} className="p-5 transition hover:bg-gray-50/70 sm:p-6" >
                                        {/* Appointment header */}
                                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E5F0ED] text-[#174D49]">
                                                    <LuStethoscope size={23} />
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="text-base font-bold text-gray-950"> {appointment.departmentName || 'General Consultation'} </h3>
                                                        <span className={`rounded-full px-2.5 py-1 text-sm font-semibold ring-1 ring-inset ${getStatusStyle(appointment.status)}`} >
                                                            {(appointment.status || 'UNKNOWN').replaceAll('_', ' ')}
                                                        </span>
                                                    </div>
                                                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-700">
                                                        <LuBuilding2 size={15} />
                                                        <span> {appointment.hospitalName || 'Hospital not specified'} </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Token */}
                                            <div className="flex w-fit items-center gap-3 rounded-xl border border-dashed border-[#B8D5CD] bg-[#F5FAF8] px-4 py-3">
                                                <LuTicket size={20} className="text-[#174D49]" />
                                                <div>
                                                    <p className="text-sm text-gray-700"> Queue token </p>
                                                    <p className="mt-0.5 text-sm font-bold text-[#174D49]"> {appointment.tokenNo || 'Not assigned'} </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Appointment details */}
                                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                            <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-3.5">
                                                <LuCalendarDays size={18} className="mt-0.5 shrink-0 text-gray-700" />
                                                <div>
                                                    <p className="text-sm text-gray-700"> Appointment date </p>
                                                    <p className="mt-1 text-sm font-semibold text-gray-900"> {formatDate(appointment.appointmentDate)} </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-3.5">
                                                <LuClock3 size={18} className="mt-0.5 shrink-0 text-gray-700" />
                                                <div>
                                                    <p className="text-sm text-gray-700"> Scheduled time </p>
                                                    <p className="mt-1 text-sm font-semibold text-gray-900"> {appointment.timeSlot || 'Not specified'} </p>
                                                </div>
                                            </div>

                                            {/* Patient Details Button */}
                                            <div className="flex flex-col justify-center rounded-xl bg-gray-50 p-3 sm:col-span-2 lg:col-span-1">
                                                <button
                                                    type="button"
                                                    disabled={!appointment.patientId}
                                                    onClick={() => setSelectedPatientId(appointment.patientId)}
                                                    className="inline-flex items-center justify-center gap-2 w-full h-full min-h-[44px] rounded-xl bg-white border border-gray-200 text-md font-semibold text-gray-700 shadow-sm transition hover:bg-gray-100 active:bg-gray-200 disabled:opacity-50 disabled:pointer-events-none"
                                                >
                                                    <LuUser size={18} className="text-gray-500" />
                                                    <span>Patient Details</span>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Patient concern */}
                                        <div className="mt-4 rounded-xl border border-gray-100 p-4">
                                            <p className="text-sm font-semibold uppercase tracking-wide text-gray-600"> Reason for visit </p>
                                            <p className="mt-2 text-sm leading-6 text-gray-700"> {appointment.description || 'No reason provided.'} </p>
                                        </div>

                                        {/* Actions */}
                                        <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                            {appointment.status === 'SCHEDULED' && (
                                                <button onClick={() => handleStartAppointment(appointment)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123E3B] focus:outline-none focus:ring-2 focus:ring-[#174D49] focus:ring-offset-2" >
                                                    <LuPlay size={16} fill="currentColor" /> Start Appointment
                                                </button>
                                            )}
                                            {appointment.status === 'IN_PROGRESS' && (
                                                <button onClick={() => handleContinueAppointment(appointment)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800" >
                                                    <LuPlay size={16} fill="currentColor" /> Continue Appointment
                                                </button>
                                            )}
                                            {appointment.status === 'COMPLETED' && (
                                                <button onClick={() => handleContinueAppointment(appointment)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800" >
                                                    <LuPlay size={16} fill="currentColor" /> View Appointment Details
                                                </button>
                                            )}
                                            {appointment.status === 'COMPLETED' && (
                                                <span className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-50 px-5 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-200"> Consultation Completed </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    )}
                </div>

                {/* Patient Details Modal */}
                {selectedPatientId &&
                    <PatientDetails
                        closeModal={closeModal}
                        patientLoading={patientLoading}
                        selectedPatient={selectedPatient}
                        patientError={patientError}
                    />}

            </div>
        </div>
    );
}

export default PatientAppointments;