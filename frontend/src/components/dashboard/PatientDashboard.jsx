import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
    FiActivity,
    FiAlertCircle,
    FiCalendar,
    FiChevronRight,
    FiClock,
    FiFileText,
    FiHash,
    FiInfo,
    FiMail,
    FiMapPin,
    FiPlus,
    FiRefreshCw,
    FiSearch,
    FiUser,
    FiX,
} from "react-icons/fi";
import { FaRegCalendarCheck } from "react-icons/fa6";
import { BiRupee } from "react-icons/bi";

import { useViewMyAppointmentQuery } from "../../services/appointmentApi";
import { useViewPatientLabOrdersQuery } from "../../services/labOrderApi";
import { LuFlaskConical } from "react-icons/lu";

function parseLocalDate(dateString) {
    if (!dateString) return null;
    const datePart = String(dateString).split("T")[0];
    const parts = datePart.split("-").map(Number);

    if (parts.length === 3 && !parts.some(Number.isNaN)) {
        return new Date(parts[0], parts[1] - 1, parts[2]);
    }

    const parsed = new Date(dateString);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDate(dateString) {
    const date = parseLocalDate(dateString);
    if (!date) return "Date unavailable";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatCurrency(amount) {
    if (amount == null || Number.isNaN(Number(amount))) return "Amount unavailable";
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(amount);
}

function getAddress(address) {
    if (!address) return null;
    return [
        address.addressLine,
        address.city,
        address.state,
        address.pinCode,
        address.country,
    ]
        .filter(Boolean)
        .join(", ");
}

const statusStyles = {
    SCHEDULED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    CONFIRMED: "border-teal-200 bg-teal-50 text-teal-700",
    RESCHEDULED: "border-purple-200 bg-purple-50 text-purple-700",
    CHECKED_IN: "border-indigo-200 bg-indigo-50 text-indigo-700",
    IN_PROGRESS: "border-amber-200 bg-amber-50 text-amber-700",
    COMPLETED: "border-blue-200 bg-blue-50 text-blue-700",
    CANCELLED: "border-red-200 bg-red-50 text-red-700",
};

const isScheduledAppointment = (appointment) => {
    const status = appointment?.status?.toUpperCase();
    return ["SCHEDULED", "CONFIRMED", "RESCHEDULED", "CHECKED_IN"].includes(status);
};

const isScheduledLabItem = (item) => {
    const status = item?.status?.toUpperCase();
    if (["COMPLETED", "CANCELLED"].includes(status)) return false;
    return (
        status === "SCHEDULED" ||
        status === "RESCHEDULED" ||
        Boolean(item?.scheduledDate)
    );
};


function LabOrderDetailsModal({ order, onClose }) {
    if (!order) return null;

    const items = Array.isArray(order.orderItems) ? order.orderItems : [];

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-3 sm:p-5"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="lab-order-modal-title"
                className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex items-start justify-between gap-4 border-b border-[#DCE9E6] bg-[#F5F8F7] px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                            <FiFileText size={20} />
                        </div>
                        <div>
                            <h2
                                id="lab-order-modal-title"
                                className="text-lg font-bold text-[#174D49]"
                            >
                                Scheduled Lab Order Details
                            </h2>
                            <p className="text-sm text-gray-500">
                                Review test preparation instructions, schedule, and lab location.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-white hover:text-gray-800"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                <div className="overflow-y-auto p-4 sm:p-6 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-[#DCE9E6] p-3.5">
                            <p className="text-sm font-medium text-gray-500">Order Status</p>
                            <p className="mt-1 font-semibold text-gray-800">
                                {(order.status || "SCHEDULED").replaceAll("_", " ")}
                            </p>
                        </div>
                        <div className="rounded-xl border border-[#DCE9E6] p-3.5">
                            <p className="text-sm font-medium text-gray-500">Total Tests</p>
                            <p className="mt-1 font-semibold text-gray-800">
                                {items.length} {items.length === 1 ? "test" : "tests"}
                            </p>
                        </div>
                        <div className="rounded-xl border border-[#C8DED7] bg-[#F5F8F7] p-3.5">
                            <p className="text-sm font-medium text-gray-500">Total Amount</p>
                            <p className="mt-1 font-bold text-[#174D49]">
                                {formatCurrency(order.totalAmount)}
                            </p>
                        </div>
                    </div>

                    <div className="divide-y divide-[#DCE9E6] overflow-hidden rounded-xl border border-[#DCE9E6]">
                        {items.map((item, idx) => {
                            const address = getAddress(item.hospitalAddress);
                            const badgeClass =
                                statusStyles[item.status?.toUpperCase()] ||
                                "border-gray-200 bg-gray-50 text-gray-700";

                            return (
                                <div key={item.itemId || idx} className="p-4 space-y-2">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h4 className="font-semibold text-gray-900">
                                                {item.labTestName || "Lab Test"}
                                            </h4>
                                            <span
                                                className={`rounded-full border px-2.5 py-0.5 text-sm font-medium ${badgeClass}`}
                                            >
                                                {(item.status || "SCHEDULED").replaceAll("_", " ")}
                                            </span>
                                        </div>
                                        <span className="font-bold text-[#174D49]">
                                            {formatCurrency(item.price)}
                                        </span>
                                    </div>

                                    <div className="space-y-1 text-sm text-gray-600">
                                        <p>
                                            <span className="font-medium text-gray-800">Lab:</span>{" "}
                                            {item.labName || "Not available"}
                                        </p>
                                        <p>
                                            <span className="font-medium text-gray-800">Hospital:</span>{" "}
                                            {item.hospitalName || order.hospitalName || "Not available"}
                                        </p>
                                        {item.scheduledDate && (
                                            <p className="flex items-center gap-1.5 text-indigo-700 font-medium">
                                                <FiCalendar />
                                                {formatDate(item.scheduledDate)}
                                                {item.scheduledTime ? ` at ${item.scheduledTime}` : ""}
                                            </p>
                                        )}
                                        {item.instructions && (
                                            <p className="rounded-lg bg-amber-50/70 px-3 py-2 text-amber-900 border border-amber-200/70">
                                                <span className="font-semibold">Instructions:</span>{" "}
                                                {item.instructions}
                                            </p>
                                        )}
                                        {item.labStaffEmail && (
                                            <p className="flex items-center gap-1.5">
                                                <FiMail />
                                                <a
                                                    href={`mailto:${item.labStaffEmail}`}
                                                    className="text-[#174D49] hover:underline"
                                                >
                                                    {item.labStaffEmail}
                                                </a>
                                            </p>
                                        )}
                                        {address && (
                                            <p className="flex items-start gap-1.5 text-gray-500">
                                                <FiMapPin className="mt-0.5 shrink-0" />
                                                <span>{address}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="flex justify-end border-t border-[#DCE9E6] bg-[#FAFCFB] px-5 py-3.5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-[#DCE9E6] bg-white px-5 py-2 text-sm font-medium text-[#174D49] transition hover:bg-[#F5F8F7]"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

function DashboardSkeleton() {
    return (
        <div className="space-y-4">
            {[1, 2, 3].map((n) => (
                <div
                    key={n}
                    className="animate-pulse rounded-2xl border border-gray-200 bg-white p-5"
                >
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-xl bg-gray-200" />
                        <div className="flex-1 space-y-2.5">
                            <div className="h-4 w-1/3 rounded bg-gray-200" />
                            <div className="h-3 w-1/2 rounded bg-gray-100" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}


function PatientDashboard() {
    const { user } = useSelector((state) => state.auth);
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const [typeFilter, setTypeFilter] = useState("ALL"); // ALL | APPOINTMENT | LAB_TEST
    const [search, setSearch] = useState("");
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedLabOrder, setSelectedLabOrder] = useState(null);

    const {
        data: appointmentsData,
        isLoading: isApptLoading,
        isError: isApptError,
        refetch: refetchAppointments,
    } = useViewMyAppointmentQuery(user?.userId, {
        skip: !user?.userId,
    });

    const {
        data: labOrdersData,
        isLoading: isLabLoading,
        isError: isLabError,
        refetch: refetchLabOrders,
    } = useViewPatientLabOrdersQuery(user?.userId, {
        skip: !user?.userId,
    });

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [pathname]);

    // Normalize API responses
    const appointmentsList = useMemo(() => {
        if (Array.isArray(appointmentsData)) return appointmentsData;
        if (Array.isArray(appointmentsData?.data)) return appointmentsData.data;
        if (Array.isArray(appointmentsData?.appointments)) {
            return appointmentsData.appointments;
        }
        return [];
    }, [appointmentsData]);

    const labOrdersList = useMemo(() => {
        if (Array.isArray(labOrdersData)) return labOrdersData;
        if (Array.isArray(labOrdersData?.content)) return labOrdersData.content;
        if (Array.isArray(labOrdersData?.data)) return labOrdersData.data;
        if (Array.isArray(labOrdersData?.orders)) return labOrdersData.orders;
        return [];
    }, [labOrdersData]);

    // Build unified scheduled list
    const unifiedSchedule = useMemo(() => {
        const scheduledAppts = appointmentsList
            .filter(isScheduledAppointment)
            .map((appt) => ({
                id: `appt-${appt.id}`,
                kind: "APPOINTMENT",
                title: appt.departmentName || "General Consultation",
                provider: appt.doctorName ? `Dr. ${appt.doctorName}` : "Doctor TBA",
                hospital: appt.hospitalName || "Hospital unavailable",
                date: appt.appointmentDate || "",
                time: appt.timeSlot || "",
                status: (appt.status || "SCHEDULED").toUpperCase(),
                badgeText: appt.tokenNo ? `Token: ${appt.tokenNo}` : null,
                fee: appt.consultationFee,
                note: appt.description,
                raw: appt,
            }));

        const scheduledLabs = labOrdersList.flatMap((order) => {
            const items = Array.isArray(order?.orderItems) ? order.orderItems : [];
            return items.filter(isScheduledLabItem).map((item, idx) => ({
                id: `lab-${order.labOrderId}-${item.itemId || idx}`,
                kind: "LAB_TEST",
                title: item.labTestName || "Lab Test",
                provider: item.labName || "Diagnostic Laboratory",
                hospital:
                    item.hospitalName || order.hospitalName || "Hospital unavailable",
                date: item.scheduledDate || "",
                time: item.scheduledTime || "",
                status: (item.status || "SCHEDULED").toUpperCase(),
                badgeText: order.labOrderId ? `Order #${order.labOrderId}` : null,
                fee: item.price,
                note: item.instructions,
                raw: { order, item },
            }));
        });

        return [...scheduledAppts, ...scheduledLabs].sort((a, b) => {
            const timeA = parseLocalDate(a.date)?.getTime() ?? Number.MAX_SAFE_INTEGER;
            const timeB = parseLocalDate(b.date)?.getTime() ?? Number.MAX_SAFE_INTEGER;
            if (timeA !== timeB) return timeA - timeB;
            return (a.time || "").localeCompare(b.time || "");
        });
    }, [appointmentsList, labOrdersList]);

    // Counts
    const counts = useMemo(() => {
        const appointments = unifiedSchedule.filter(
            (item) => item.kind === "APPOINTMENT"
        ).length;
        const labTests = unifiedSchedule.filter(
            (item) => item.kind === "LAB_TEST"
        ).length;

        return {
            total: unifiedSchedule.length,
            appointments,
            labTests,
        };
    }, [unifiedSchedule]);

    // Filtered schedule
    const filteredSchedule = useMemo(() => {
        const query = search.trim().toLowerCase();

        return unifiedSchedule.filter((item) => {
            const matchesType = typeFilter === "ALL" || item.kind === typeFilter;
            const matchesDate =
                !selectedDate || String(item.date).startsWith(selectedDate);

            const searchable = [
                item.title,
                item.provider,
                item.hospital,
                item.badgeText,
                item.note,
                item.status,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return matchesType && matchesDate && searchable.includes(query);
        });
    }, [unifiedSchedule, typeFilter, selectedDate, search]);

    const isLoading = isApptLoading || isLabLoading;
    const hasPartialError = isApptError || isLabError;
    const hasFullError = isApptError && isLabError;

    const handleRefreshAll = () => {
        refetchAppointments();
        refetchLabOrders();
    };

    return (
        <main className="min-h-screen bg-[#F5F8F7] px-2 py-4 sm:px-6 lg:px-6">
            <div className="mx-auto max-w-7xl space-y-4">
                {/* Top Welcome & Quick Actions */}
                <header className="flex flex-col gap-4 rounded-xl border border-[#DCE9E6] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div>
                        <h1 className="mt-1 text-xl font-bold tracking-tight text-green-900 sm:text-2xl">
                            Upcoming Appointments
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Here is your upcoming schedule for doctor visits and diagnostic
                            lab tests.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => navigate("/book-appointment")}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103D39]"
                        >
                            <FiPlus size={16} />
                            Book Appointment
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/book-lab-test")}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#C8DED7] bg-[#F5F8F7] px-4 py-2.5 text-sm font-semibold text-[#174D49] transition hover:bg-[#E8F3EF]"
                        >
                            <FiPlus size={16} />
                            Book Lab Test
                        </button>
                    </div>
                </header>

                {/* Summary Stat Cards */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <button
                        type="button"
                        onClick={() => setTypeFilter("ALL")}
                        className={`flex items-center gap-4 rounded-2xl border bg-white p-5 text-left shadow-sm transition ${typeFilter === "ALL"
                                ? "border-[#174D49] ring-2 ring-[#174D49]/10"
                                : "border-[#DCE9E6] hover:border-[#B8D5CE]"
                            }`}
                    >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#174D49]">
                            <FaRegCalendarCheck size={22} />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{counts.total}</p>
                            <p className="text-sm font-medium text-gray-600">
                                Total Scheduled
                            </p>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setTypeFilter("APPOINTMENT")}
                        className={`flex items-center gap-4 rounded-2xl border bg-white p-5 text-left shadow-sm transition ${typeFilter === "APPOINTMENT"
                                ? "border-[#174D49] ring-2 ring-[#174D49]/10"
                                : "border-[#DCE9E6] hover:border-[#B8D5CE]"
                            }`}
                    >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <FiUser size={22} />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">
                                {counts.appointments}
                            </p>
                            <p className="text-sm font-medium text-gray-600">
                                Scheduled Appointments
                            </p>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setTypeFilter("LAB_TEST")}
                        className={`flex items-center gap-4 rounded-2xl border bg-white p-5 text-left shadow-sm transition ${typeFilter === "LAB_TEST"
                                ? "border-indigo-600 ring-2 ring-indigo-600/10"
                                : "border-[#DCE9E6] hover:border-[#B8D5CE]"
                            }`}
                    >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                            <FiActivity size={22} />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">
                                {counts.labTests}
                            </p>
                            <p className="text-sm font-medium text-gray-600">
                                Scheduled Lab Tests
                            </p>
                        </div>
                    </button>
                </section>

                {/* Partial Error Banner */}
                {!isLoading && hasPartialError && !hasFullError && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        <div className="flex items-center gap-2">
                            <FiAlertCircle className="shrink-0" />
                            <span>
                                {isApptError
                                    ? "Could not load scheduled appointments."
                                    : "Could not load scheduled lab tests."}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={handleRefreshAll}
                            className="inline-flex items-center gap-1.5 font-semibold underline"
                        >
                            <FiRefreshCw size={14} /> Retry
                        </button>
                    </div>
                )}

                {/* Filter & Search Bar */}
                <section className="rounded-2xl border border-[#DCE9E6] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        {/* Tabs */}
                        <div className="flex flex-wrap gap-2">
                            {[
                                { key: "ALL", label: `All (${counts.total})` },
                                {
                                    key: "APPOINTMENT",
                                    label: `Appointments (${counts.appointments})`,
                                },
                                { key: "LAB_TEST", label: `Lab Tests (${counts.labTests})` },
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setTypeFilter(tab.key)}
                                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${typeFilter === tab.key
                                            ? "bg-[#174D49] text-white shadow-sm"
                                            : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Search & Date */}
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div className="relative w-full sm:w-72">
                                <FiSearch
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                                    size={16}
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search doctor, test, hospital..."
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-10 pr-3 text-sm outline-none transition focus:border-[#287D70] focus:bg-white"
                                />
                            </div>

                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                aria-label="Filter by date"
                                className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition focus:border-[#287D70] focus:bg-white"
                            />

                            {(search || selectedDate || typeFilter !== "ALL") && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setSelectedDate("");
                                        setTypeFilter("ALL");
                                    }}
                                    className="text-sm font-semibold text-[#174D49] hover:underline"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>
                </section>

                {/* Main Content */}
                {isLoading ? (
                    <DashboardSkeleton />
                ) : hasFullError ? (
                    <div className="rounded-2xl border border-red-100 bg-white px-6 py-12 text-center shadow-sm">
                        <FiAlertCircle className="mx-auto text-red-500" size={36} />
                        <h2 className="mt-4 text-lg font-semibold text-gray-900">
                            Unable to load your schedule
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Please check your connection and try again.
                        </p>
                        <button
                            type="button"
                            onClick={handleRefreshAll}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#174D49] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103D39]"
                        >
                            <FiRefreshCw size={16} />
                            Try Again
                        </button>
                    </div>
                ) : unifiedSchedule.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#C8DED7] bg-white px-6 py-14 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF3F1] text-[#174D49]">
                            <FiCalendar size={28} />
                        </div>
                        <h2 className="mt-4 text-lg font-semibold text-gray-900">
                            No upcoming appointments or lab tests
                        </h2>
                        <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
                            You have no scheduled hospital visits or diagnostic tests right
                            now.
                        </p>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <button
                                type="button"
                                onClick={() => navigate("/book-appointment")}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103D39]"
                            >
                                <FiPlus size={16} /> Book Appointment
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate("/book-lab-test")}
                                className="inline-flex items-center gap-2 rounded-xl border border-[#C8DED7] bg-[#F5F8F7] px-4 py-2.5 text-sm font-semibold text-[#174D49] hover:bg-[#E8F3EF]"
                            >
                                <FiPlus size={16} /> Book Lab Test
                            </button>
                        </div>
                    </div>
                ) : filteredSchedule.length === 0 ? (
                    <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
                        <FiSearch className="mx-auto text-gray-400" size={30} />
                        <h2 className="mt-3 font-semibold text-gray-900">
                            No matching scheduled items
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Try adjusting your search query, date, or category filter.
                        </p>
                    </div>
                ) : (
                    <section className="space-y-3.5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-900">
                                Upcoming Visits & Tests ({filteredSchedule.length})
                            </h2>

                            <div className="flex flex-wrap gap-3 text-base font-medium text-[#174D49]">
                                <button
                                    type="button"
                                    onClick={() => navigate("/my-appointments")}
                                    className="inline-flex items-center gap-2 rounded-xl border border-[#174D49]/30 bg-white px-4 py-2.5 shadow-sm transition-all duration-200 hover:border-[#174D49] hover:bg-[#174D49] hover:text-white active:scale-[0.98]"
                                >
                                    <FiCalendar className="h-4 w-4" />
                                    <span>All Appointments</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => navigate("/book-lab-test")}
                                    className="inline-flex items-center gap-2 rounded-xl border border-[#174D49]/30 bg-white px-4 py-2.5 shadow-sm transition-all duration-200 hover:border-[#174D49] hover:bg-[#174D49] hover:text-white active:scale-[0.98]"
                                >
                                    <LuFlaskConical className="h-4 w-4" />
                                    <span>All Lab Orders</span>
                                </button>
                            </div>
                        </div>



                        {filteredSchedule.map((item) => {
                            const isLab = item.kind === "LAB_TEST";
                            const statusClass =
                                statusStyles[item.status] ||
                                "border-gray-200 bg-gray-50 text-gray-700";

                            return (
                                <article
                                    key={item.id}
                                    className="overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white p-5 shadow-sm transition hover:border-[#B8D5CE] hover:shadow-md"
                                >
                                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                        {/* Left Info */}
                                        <div className="flex items-start gap-4">
                                            <div
                                                className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl ${isLab
                                                        ? "bg-indigo-50 text-indigo-700"
                                                        : "bg-[#EAF3F1] text-[#174D49]"
                                                    }`}
                                            >
                                                {isLab ? <FiActivity size={20} /> : <FiUser size={20} />}
                                                <span className="mt-0.5 text-[9px] font-bold uppercase">
                                                    {isLab ? "Lab" : "Visit"}
                                                </span>
                                            </div>

                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="text-base font-bold text-gray-900 sm:text-lg">
                                                        {item.title}
                                                    </h3>

                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${isLab
                                                                ? "bg-indigo-100 text-indigo-800"
                                                                : "bg-emerald-100 text-emerald-800"
                                                            }`}
                                                    >
                                                        {isLab ? "Lab Test" : "Doctor Visit"}
                                                    </span>

                                                    <span
                                                        className={`rounded-full border px-2.5 py-0.5 text-sm font-semibold ${statusClass}`}
                                                    >
                                                        {item.status.replaceAll("_", " ")}
                                                    </span>
                                                </div>

                                                <p className="mt-1 text-sm font-medium text-gray-700">
                                                    {item.provider} •{" "}
                                                    <span className="text-gray-500">{item.hospital}</span>
                                                </p>

                                                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-600">
                                                    <span className="inline-flex items-center gap-1.5 font-medium text-gray-800">
                                                        <FiCalendar className="text-[#174D49]" />
                                                        {formatDate(item.date)}
                                                    </span>

                                                    {item.time && (
                                                        <span className="inline-flex items-center gap-1.5 font-medium text-gray-800">
                                                            <FiClock className="text-[#174D49]" />
                                                            {item.time}
                                                        </span>
                                                    )}

                                                    {item.badgeText && (
                                                        <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 font-mono text-sm font-bold text-[#174D49]">
                                                            <FiHash size={12} />
                                                            {item.badgeText}
                                                        </span>
                                                    )}

                                                    {item.fee != null && (
                                                        <span className="inline-flex items-center gap-0.5 text-gray-700">
                                                            <BiRupee />
                                                            {item.fee}
                                                        </span>
                                                    )}
                                                </div>

                                                {item.note && (
                                                    <p className="mt-2.5 flex items-start gap-1.5 text-sm text-gray-500">
                                                        <FiInfo className="mt-0.5 shrink-0 text-[#174D49]" />
                                                        <span>{item.note}</span>
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Right Action */}
                                        <div className="flex shrink-0 items-center justify-end border-t border-gray-100 pt-3 lg:border-0 lg:pt-0">
                                            {isLab && (
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedLabOrder(item.raw.order)}
                                                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-2.5 text-sm font-semibold text-indigo-800 transition hover:bg-indigo-100"
                                                >
                                                    View Lab Order
                                                    <FiChevronRight size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </section>
                )}
            </div>

            {/* Lab Order Details Modal */}
            {selectedLabOrder && (
                <LabOrderDetailsModal
                    order={selectedLabOrder}
                    onClose={() => setSelectedLabOrder(null)}
                />
            )}
        </main>
    );
}

export default PatientDashboard;