
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
    FiCalendar,
    FiClock,
    FiMapPin,
    FiSearch,
    FiActivity,
    FiHash,
    FiFileText,
    FiAlertCircle,
    FiRefreshCw,
    FiChevronRight,
    FiUser,
} from "react-icons/fi";
import { BiRupee } from "react-icons/bi";

import {
    useViewMyAppointmentQuery,
} from "../../services/appointmentApi";
import { FaRegCalendarCheck } from "react-icons/fa6";
import { useLocation, useNavigate } from "react-router-dom";
import { LuMoveRight } from "react-icons/lu";

const statusStyles = {
    SCHEDULED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    COMPLETED: "bg-blue-50 text-blue-700 ring-blue-600/20",
    CANCELLED: "bg-red-50 text-red-700 ring-red-600/20",
    CONFIRMED: "bg-teal-50 text-teal-700 ring-teal-600/20",
    CHECKED_IN: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
    IN_PROGRESS: "bg-sky-50 text-sky-700 ring-sky-600/20",
    RESCHEDULED: "bg-purple-50 text-purple-700 ring-purple-600/20",
    NO_SHOW: "bg-gray-50 text-gray-700 ring-gray-600/20"
};


function formatDate(dateString) {
    if (!dateString) return "Date unavailable";

    // Parse date-only strings locally to avoid timezone date shifts.
    const parts = dateString.split("-").map(Number);

    if (parts.length !== 3 || parts.some(Number.isNaN)) {
        return dateString;
    }

    const date = new Date(parts[0], parts[1] - 1, parts[2]);

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatBookedAt(dateString) {
    if (!dateString) return "Booking time unavailable";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "";

    return `Booked on ${date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    })}`;
}

function InfoItem({ icon: Icon, label, value }) {
    return (
        <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#174D49]">
                <Icon size={20} />
            </div>

            <div className="min-w-0">
                <p className="text-sm text-gray-500">{label}</p>
                <p className="mt-1 break-words text-md font-medium text-gray-800">
                    {value || "Not provided"}
                </p>
            </div>
        </div>
    );
}

function AppointmentCard({ appointment }) {
    const status = appointment.status?.toUpperCase() || "SCHEDULED";
    const navigate = useNavigate();

    const statusClass =
        statusStyles[status] ||
        "bg-gray-100 text-gray-700 ring-gray-500/20";

    const handleViewDetails = (id) => {
        navigate(`/appointment-details/${id}`)
    }

    return (
        <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:border-[#B8D5CE] hover:shadow-md">
            {/* Card header */}
            <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[#EAF3F1] text-[#174D49]">
                        <FiCalendar size={20} />
                        <span className="mt-1 text-[10px] font-bold uppercase">
                            Visit
                        </span>
                    </div>

                    <div className="min-w-0">
                        <h2 className="text-lg font-semibold text-gray-900">
                            {appointment.departmentName || "General Consultation"}
                        </h2>

                        <div className="mt-1 flex items-center gap-2 text-md text-gray-700">
                            <FiMapPin className="shrink-0" />
                            <span>{appointment.hospitalName || "Hospital unavailable"}</span>
                        </div>

                        <p className="mt-2 text-sm text-gray-600">
                            {formatBookedAt(appointment.bookedAt)}
                        </p>
                    </div>
                </div>

                <span
                    className={`inline-flex w-fit shrink-0 items-center rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ring-inset ${statusClass}`}
                >
                    <span className="mr-2 h-1.5 w-1.5 rounded-full bg-current" />
                    {status.replaceAll("_", " ")}
                </span>
            </div>

            {/* Appointment details */}
            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
                <InfoItem icon={FiCalendar} label="Appointment Date" value={formatDate(appointment.appointmentDate)} />
                <InfoItem icon={FiClock} label="Time Slot" value={appointment.timeSlot} />
                <InfoItem icon={FiActivity} label="Department" value={appointment.departmentName} />
                <InfoItem icon={FiFileText} label="Reason for Visit" value={appointment.description} />
                <InfoItem icon={FiUser} label="Doctor Name" value={`Dr. ${appointment.doctorName}`} />
                <InfoItem
                    icon={BiRupee}
                    label="Consultation Fee"
                    value={appointment.consultationFee ? `₹${appointment.consultationFee}` : undefined}
                />
            </div>


            {/* Token footer */}
            <div className="flex flex-col gap-3 border-t border-dashed border-gray-200 bg-gray-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="flex items-center gap-2">
                    <FiHash className="text-[#174D49]" size={18} />
                    <span className="text-sm text-gray-500">Appointment Token</span>
                    <span className="rounded-md bg-white px-2.5 py-1 font-mono text-sm font-bold text-[#174D49] ring-1 ring-gray-200">
                        {appointment.tokenNo || "Not assigned"}
                    </span>
                </div>

                <p className="text-sm text-gray-600">
                    {(appointment.status === "SCHEDULED" || appointment.status === "RESCHEDULED") && "Keep your token handy during your visit"}
                    {appointment.status === "COMPLETED" && <button
                        type="button"
                        onClick={() => handleViewDetails(appointment.id)}
                        className={`cursor-pointer whitespace-nowrap rounded-lg px-5 py-2.5 text-md font-semibold transition
                                        bg-[#174D49] text-white shadow-sm }`}
                    >
                        View Details <LuMoveRight size={16} className="inline mx-1" />
                    </button>
                    }
                </p>
            </div>
        </article>
    );
}

function AppointmentSkeleton() {
    return (
        <div className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6">
            <div className="mb-6 flex gap-4">
                <div className="h-14 w-14 rounded-xl bg-gray-200" />
                <div className="flex-1 space-y-3">
                    <div className="h-4 w-1/2 rounded bg-gray-200" />
                    <div className="h-3 w-2/3 rounded bg-gray-100" />
                </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="h-12 rounded-lg bg-gray-100" />
                ))}
            </div>
        </div>
    );
}

function MyAppointments() {
    const { user } = useSelector((state) => state.auth);
    const { pathname } = useLocation();
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('ALL');

    const {
        data: appointments,
        isLoading: appointmentLoading,
        isError: appointmentError,
        refetch,
    } = useViewMyAppointmentQuery(user?.userId, {
        skip: !user?.userId,
    });

    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState("ALL");

    const appointmentList = useMemo(() => {
        if (Array.isArray(appointments)) return appointments;
        if (Array.isArray(appointments?.data)) return appointments.data;
        if (Array.isArray(appointments?.appointments)) {
            return appointments.appointments;
        }
        return [];
    }, [appointments]);

    const departments = useMemo(() => {
        const deptSet = new Set(appointmentList.map((item) => item.departmentName).filter(Boolean));
        return ['ALL', ...Array.from(deptSet)];
    }, [appointmentList]);


    const filters = ["ALL", "SCHEDULED", "COMPLETED", "CANCELLED", "RESCHEDULED", "NO SHOW"];

    const filteredAppointments = useMemo(() => {
        const query = search.trim().toLowerCase();
        return appointmentList
            .filter((appointment) => {
                const matchesStatus = activeFilter === 'ALL' || appointment.status?.toUpperCase() === activeFilter;
                const matchesDepartment = selectedDepartment === 'ALL' || appointment.departmentName === selectedDepartment;
                const matchesDate = !selectedDate || appointment.appointmentDate === selectedDate;

                const searchableText = [
                    appointment.hospitalName,
                    appointment.departmentName,
                    appointment.description,
                    appointment.doctorName,
                    appointment.tokenNo,
                    appointment.status,
                    appointment.timeSlot,
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();

                return matchesStatus && matchesDepartment && matchesDate && searchableText.includes(query);
            })
            .sort((a, b) => (b.appointmentDate || '').localeCompare(a.appointmentDate || ''));
    }, [appointmentList, search, activeFilter, selectedDepartment, selectedDate]);

    const scheduledCount = appointmentList.filter((item) =>
        ["SCHEDULED", "CONFIRMED"].includes(item.status?.toUpperCase())
    ).length;

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [pathname]);

    return (
        <main className="min-h-screen bg-[#ffffff] px-4 py-6 sm:px-6 md:px-8 m-4 rounded-2xl">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                            My Appointments
                        </h1>
                        <p className="mt-2 text-md text-gray-500">
                            View and keep track of your hospital visits.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 sm:flex-nowrap">
                        {/* Date and Department Filters */}
                        <div className="flex w-full items-center gap-3 sm:w-auto">
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none transition focus:border-[#287D70] focus:bg-white sm:w-auto"
                            />

                            <select
                                value={selectedDepartment}
                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none transition focus:border-[#287D70] focus:bg-white sm:w-auto"
                            >
                                {departments.map((dept) => (
                                    <option key={dept} value={dept}>
                                        {dept === 'ALL' ? 'All Departments' : dept}
                                    </option>
                                ))}
                            </select>

                        </div>

                        {/* Scheduled Visits Stat Card */}
                        <div className="flex h-full min-w-[160px] shrink-0 items-center gap-3 rounded-xl border border-[#DCE9E6] bg-white px-4 py-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#174D49]">
                                <FaRegCalendarCheck size={20} />
                            </div>
                            <div>
                                <p className="text-xl font-bold text-gray-900">
                                    {scheduledCount}
                                </p>
                                <p className="text-sm text-gray-600">Scheduled visits</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search and filters */}
                <section className="mb-3 rounded-lg bg-white my-4 md:py-2">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="relative w-full lg:max-w-md">
                            <FiSearch
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600"
                                size={18}
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search hospital, department, token..."
                                aria-label="Search appointments"
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-11 pr-4 text-md outline-none transition focus:border-[#287D70] focus:bg-white focus:ring-2 focus:ring-[#287D70]/10"
                            />
                        </div>

                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {filters.map((filter) => (
                                <button
                                    key={filter}
                                    type="button"
                                    onClick={() => setActiveFilter(filter)}
                                    className={`whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition ${activeFilter === filter
                                        ? "bg-[#174D49] text-white shadow-sm"
                                        : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                        }`}
                                >
                                    {filter === "ALL"
                                        ? `All (${appointmentList.length})`
                                        : (filter === "NO SHOW" ? "No Show" : filter.charAt(0) +
                                            filter.slice(1).toLowerCase())}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Loading state */}
                {appointmentLoading && (
                    <div className="space-y-5">
                        <AppointmentSkeleton />
                        <AppointmentSkeleton />
                    </div>
                )}

                {/* Error state */}
                {!appointmentLoading && appointmentError && (
                    <div className="rounded-2xl border border-red-100 bg-white px-6 py-12 text-center">
                        <FiAlertCircle className="mx-auto text-red-500" size={36} />
                        <h2 className="mt-4 font-semibold text-gray-900">
                            Unable to load appointments
                        </h2>
                        <p className="mt-2 text-sm text-gray-500">
                            Something went wrong while fetching your appointments.
                            Please try again.
                        </p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#174D49] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103D39]"
                        >
                            <FiRefreshCw size={16} />
                            Try again
                        </button>
                    </div>
                )}

                {/* Empty and filtered states */}
                {!appointmentLoading &&
                    !appointmentError &&
                    appointmentList.length === 0 && (
                        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF3F1] text-[#174D49]">
                                <FiCalendar size={30} />
                            </div>
                            <h2 className="mt-5 text-lg font-semibold text-gray-900">
                                No appointments yet
                            </h2>
                            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                                Your booked appointments will appear here when you schedule
                                a visit with a hospital.
                            </p>
                        </div>
                    )}

                {!appointmentLoading &&
                    !appointmentError &&
                    appointmentList.length > 0 &&
                    filteredAppointments.length === 0 && (
                        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
                            <FiSearch className="mx-auto text-gray-600" size={30} />
                            <h2 className="mt-4 font-semibold text-gray-900">
                                No matching appointments
                            </h2>
                            <p className="mt-2 text-sm text-gray-500">
                                Try a different search term or status filter.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setActiveFilter("ALL");
                                }}
                                className="mt-4 text-sm font-semibold text-[#287D70] hover:underline"
                            >
                                Clear filters
                            </button>
                        </div>
                    )}

                {/* Appointment list */}
                {!appointmentLoading &&
                    !appointmentError &&
                    filteredAppointments.length > 0 && (
                        <section className="space-y-5">
                            <div className="flex items-center justify-start gap-x-4 w-full">
                                <h2 className="text-xl font-semibold text-gray-800">
                                    Your Visits
                                </h2>

                                <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-1.5 text-sm font-semibold text-gray-800">
                                    {filteredAppointments.length}{" "}
                                    {filteredAppointments.length === 1 ? "appointment" : "appointments"}
                                </span>

                                {/* Only show the button if any filter or search query is active */}
                                {(search !== '' || activeFilter !== 'ALL' || selectedDate !== '' || selectedDepartment !== 'ALL') && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            setActiveFilter('ALL');
                                            setSelectedDate('');
                                            setSelectedDepartment('ALL');
                                        }}
                                        className="ml-auto text-sm font-semibold text-[#08493f] bg-[#f6fefd] px-2.5 py-1.5 rounded-full hover:underline cursor-pointer"
                                    >
                                        Clear filters
                                    </button>
                                )}
                            </div>


                            {filteredAppointments.map((appointment) => (
                                <AppointmentCard
                                    key={appointment.id}
                                    appointment={appointment}
                                />
                            ))}

                        </section>
                    )}
            </div>
        </main>
    );
}

export default MyAppointments;