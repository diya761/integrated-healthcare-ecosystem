import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useGetAppointmentDetailsQuery, useViewEhrQuery } from '../../services/appointmentApi';
import { FiCalendar, FiExternalLink, FiFileText, FiHeart, FiUser } from 'react-icons/fi';
import { FaBriefcaseMedical } from 'react-icons/fa';
import { TbReportMedical } from 'react-icons/tb';
import { useCancelLabOrderItemMutation, useConfirmLabOrderMutation, useLazyGetLabTestResultQuery, useViewLabOrderQuery } from '../../services/labOrderApi';
import { LuFlaskConical } from "react-icons/lu";
import {
    FiRefreshCw,
    FiTrash2,
    FiClipboard,
    FiAlertCircle,
    FiX,
    FiCheckCircle,
    FiClock,
} from "react-icons/fi";
import { FaCircleCheck } from 'react-icons/fa6';
import { RxCross2 } from "react-icons/rx";
import Prescription from './Prescription';

const SectionHeader = ({ icon: Icon, title, description }) => (
    <div className="mb-3 flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DCE9E6] text-[#174D49]">
            <Icon size={19} />
        </div>
        <div>
            <h3 className="font-semibold text-lg text-slate-800">{title}</h3>
            <p className="mt-1 text-md text-slate-500">{description}</p>
        </div>
    </div>
);

const RECORDS_PER_PAGE = 5;

const STATUS_STYLES = {
    completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    pending: "bg-amber-50 text-amber-800 ring-amber-800/20",
    cancelled: "bg-red-50 text-red-800 ring-red-800/20",
    canceled: "bg-red-50 text-red-700 ring-red-600/20",
    in_progress: "bg-blue-50 text-blue-700 ring-blue-600/20",
    "in progress": "bg-blue-50 text-blue-700 ring-blue-600/20",
};

function StatusBadge({ status }) {
    const normalizedStatus = String(status || "Pending")
        .trim()
        .toLowerCase();

    const styles =
        STATUS_STYLES[normalizedStatus] ||
        "bg-slate-100 text-slate-600 ring-slate-500/20";

    const label = String(status || "Pending")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());

    const Icon =
        normalizedStatus === "completed"
            ? FiCheckCircle
            : normalizedStatus === "in_progress" ||
                normalizedStatus === "in progress"
                ? FiRefreshCw
                : FiClock;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${styles}`}
        >
            <Icon size={13} />
            {label}
        </span>
    );
}

function InfoCard({ icon: Icon, label, value }) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-[#DCE9E6] bg-white p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCE9E6] text-[#174D49]">
                <Icon size={19} />
            </div>

            <div className="min-w-0">
                <p className="text-md font-semibold text-slate-700">{label}</p>
                <p className="mt-1 break-words text-xl font-bold text-[#174D49]">
                    {value}
                </p>
            </div>
        </div>
    );
}

function HealthRecordView() {
    const { appointmentId } = useParams();
    const [currentPage, setCurrentPage] = useState(1);
    const [actionError, setActionError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [cancellingItemId, setCancellingItemId] = useState(null);
    const navigate = useNavigate();

    const {
        data: appointment,
        isLoading: appointmentLoading,
        isError: appointmentError,
        refetch: refetchAppointment,
    } = useGetAppointmentDetailsQuery(appointmentId, {
        skip: !appointmentId,
    });

    const {
        data: ehr,
        isLoading: ehrLoading,
        isError: isEhrError,
        error: ehrError,
        refetch: refetchEhr,
    } = useViewEhrQuery(appointmentId, {
        skip: !appointmentId,
    });

    const {
        data: order,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useViewLabOrderQuery(appointment?.labOrderId, {
        skip: !appointment?.labOrderId,
    });

    const [getLabTestResult, {
        isFetching: isOpeningReport
    }] = useLazyGetLabTestResultQuery();


    const [cancelItem] = useCancelLabOrderItemMutation();
    const [confirmItem] = useConfirmLabOrderMutation();



    const orderItems = useMemo(
        () => order?.orderItems ?? [],
        [order?.orderItems]
    );

    const totalPages = Math.max(
        1,
        Math.ceil(orderItems.length / RECORDS_PER_PAGE)
    );

    const currentItems = useMemo(() => {
        const startIndex = (currentPage - 1) * RECORDS_PER_PAGE;
        return orderItems.slice(startIndex, startIndex + RECORDS_PER_PAGE);
    }, [orderItems, currentPage]);

    const statusCounts = useMemo(() => {
        return orderItems.reduce(
            (counts, item) => {
                const status = String(
                    item.status ?? item.itemStatus ?? "pending"
                ).toLowerCase();

                if (status === "completed") {
                    counts.completed += 1;
                } else if (
                    status === "cancelled" ||
                    status === "canceled"
                ) {
                    counts.cancelled += 1;
                } else {
                    counts.pending += 1;
                }

                return counts;
            },
            { completed: 0, pending: 0, cancelled: 0 }
        );
    }, [orderItems]);


    const handleCancel = async (item) => {
        const itemId = item.itemId ?? item.id;

        if (!itemId) {
            setActionError("Unable to identify this laboratory order item.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to cancel "${item.itemName || "this test"}"?`
        );

        if (!confirmed) return;

        setActionError("");
        setSuccessMessage("");
        setCancellingItemId(itemId);

        try {
            await cancelItem(itemId).unwrap();
            setSuccessMessage("Laboratory test cancelled successfully.");
        } catch (err) {
            setActionError(
                err?.data?.message
            );
        } finally {
            setCancellingItemId(null);
        }
    };

    const handleConfirm = async (labOrderId) => {
        try {
            await confirmItem(labOrderId).unwrap();
        } catch (error) {
            console.error(error?.data?.message);
        }
    }

    const handleOpenReport = async (itemId) => {
        try {
            const response = await getLabTestResult(itemId).unwrap();
            
            window.open(response.url, '_blank', 'noopener,noreferrer')
        } catch (error) {
            console.error('Unable to open lab report: ', error);
        }
    }

    useEffect(() => {
        setCurrentPage((page) => Math.min(page, totalPages));
    }, [totalPages]);


    return (
        <>
            <main className="min-h-screen w-full bg-[#F5F8F7] px-4 py-6 md:px-8 md:py-8">
                <div className="w-full space-y-6">
                    {/* Page Header */}
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-[15.5px] font-medium text-[#1A6A56]">
                                <Link to="/my-appointments">My Appointments</Link> / Health Record View
                            </p>
                            <div className="mt-4 flex flex-wrap items-center gap-3">
                                <h1 className="text-2xl font-bold tracking-tight text-[#174D49] md:text-3xl">
                                    Health Record View
                                </h1>
                                <button
                                    onClick={() => navigate(`/invoice/appointment/${appointment.id}`)}
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase shadow-md tracking-wider transition-all duration-200 cursor-pointer active:scale-95 transform 
                                        ${appointment?.status === 'COMPLETED'
                                            ? 'bg-white text-green-900 border border-green-700 hover:bg-green-50 hover:shadow-lg'
                                            : appointment?.status === 'PENDING'
                                                ? 'bg-amber-50 text-amber-700 border border-amber-400 hover:bg-amber-100 hover:shadow-lg'
                                                : 'bg-slate-100 text-slate-700 border border-slate-500 hover:bg-slate-200 hover:shadow-lg'
                                        }`}
                                >
                                    Invoice
                                </button>
                            </div>


                            <p className="mt-2 text-md text-slate-500">
                                Easily view your medical summaries, doctor notes, lab results, and prescriptions all in one place.
                            </p>
                        </div>

                        <div className="mt-4 inline-flex w-fit items-center gap-6 rounded-xl border border-[#DCE9E6] bg-white px-5 py-3 text-sm">
                            <div className="flex flex-col">
                                <span className="text-[12px] font-bold uppercase tracking-wider text-slate-500 leading-none mb-1">
                                    Appointment date:
                                </span>
                                <span className="font-semibold text-slate-800">
                                    {appointment?.appointmentDate || "Not available"}
                                </span>
                            </div>

                            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />

                            <div className="flex flex-col">
                                <span className="text-[12px] font-bold uppercase tracking-wider text-slate-500 leading-none mb-1">
                                    Time Slot:
                                </span>
                                <span className="font-semibold text-slate-800">
                                    {appointment?.timeSlot || "Not available"}
                                </span>
                            </div>
                        </div>

                    </header>

                    {/* Appointment summary */}
                    <section className="overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-sm">
                        <div className="grid gap-4 p-8 sm:p-6 sm:grid-cols-2 lg:grid-cols-5">
                            {/* Doctor Name */}
                            <div className="flex items-start gap-3 min-w-0">
                                <div className="shrink-0 rounded-xl bg-[#DCE9E6] p-3 text-[#174D49]">
                                    <FiUser size={20} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Doctor Name</h3>
                                    <p className="mt-1 break-words font-semibold text-slate-800">Dr. {appointment?.doctorName || "Not available"}</p>
                                </div>
                            </div>

                            {/* Patient Name */}
                            <div className="flex items-start gap-3 min-w-0">
                                <div className="shrink-0 rounded-xl bg-[#DCE9E6] p-3 text-[#174D49]">
                                    <FiUser size={20} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Patient Name</h3>
                                    <p className="mt-1 break-words font-semibold text-slate-800">{appointment?.patientName || "Not available"}</p>
                                </div>
                            </div>

                            {/* Age */}
                            <div className="flex items-start gap-3 min-w-0">
                                <div className="shrink-0 rounded-xl bg-[#DCE9E6] p-3 text-[#174D49]">
                                    <FiCalendar size={20} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Patient Age</h3>
                                    <p className="mt-1 font-semibold text-slate-800">{appointment?.age || "Not available"}</p>
                                </div>
                            </div>

                            {/* Department */}
                            <div className="flex items-start gap-3 min-w-0">
                                <div className="shrink-0 rounded-xl bg-[#DCE9E6] p-3 text-[#174D49]">
                                    <FaBriefcaseMedical size={20} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Department</h3>
                                    <p className="mt-1 break-words font-semibold text-slate-800">{appointment?.departmentName || "Not available"}</p>
                                </div>
                            </div>

                            {/* Reason */}
                            <div className="flex items-start gap-3 min-w-0">
                                <div className="shrink-0 rounded-xl bg-[#DCE9E6] p-3 text-[#174D49]">
                                    <TbReportMedical size={20} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Reason</h3>
                                    <p className="mt-1 break-words font-semibold text-slate-800">{appointment?.description || "Not available"}</p>
                                </div>
                            </div>
                        </div>
                        <div className="h-1 bg-gradient-to-r from-[#174d49] via-[#2f8e79] to-[#98bdb4]" aria-hidden="true" />
                    </section>

                    {/* Health Record View */}
                    <section className="rounded-2xl border border-[#DCE9E6] bg-white p-5 shadow-sm sm:p-7 space-y-6">
                        <div>
                            <SectionHeader icon={FiFileText} title="Clinical Assessment" description="Symptoms, observations, and diagnostics documented during this visit." />

                            <div className="mt-5 grid grid-cols-2 gap-4 col-span-2">

                                {/* Left Column Card */}
                                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 flex flex-col">
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Clinical Notes</h4>
                                    <p className="mt-2 text-md font-semibold text-slate-800 whitespace-pre-wrap leading-relaxed flex-1">
                                        {ehr?.clinicalNotes || "No notes captured for this session."}
                                    </p>
                                </div>

                                {/* Right Column Card */}
                                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 flex flex-col">
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Diagnosis</h4>
                                    <p className="mt-1 text-md font-semibold text-slate-800 flex-1">
                                        {ehr?.diagnosis || "No formal diagnosis captured."}
                                    </p>
                                </div>

                            </div>

                        </div>

                        <div className="border-t pt-6 border-neutral-200">
                            <SectionHeader icon={FiHeart} title="Patient Vitals" description="Measurements recorded during your consultation." />

                            <div className="mt-5 grid gap-4 sm:grid-cols-3">
                                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 flex justify-between items-center">
                                    <div>
                                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Blood Pressure</h4>
                                        <p className="mt-1 text-lg font-bold text-slate-800">{ehr?.vitals?.bloodPressure || "--"}</p>
                                    </div>
                                    <span className="text-sm font-medium text-slate-900 bg-white px-2 py-1 rounded border shadow-xs">mmHg</span>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 flex justify-between items-center">
                                    <div>
                                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Temperature</h4>
                                        <p className="mt-1 text-lg font-bold text-slate-800">{ehr?.vitals?.temperature || "--"}</p>
                                    </div>
                                    <span className="text-sm font-medium text-slate-900 bg-white px-2 py-1 rounded border shadow-xs">°F</span>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 flex justify-between items-center">
                                    <div>
                                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pulse Rate</h4>
                                        <p className="mt-1 text-lg font-bold text-slate-800">{ehr?.vitals?.pulseRate || "--"}</p>
                                    </div>
                                    <span className="text-sm font-medium text-slate-900 bg-white px-2 py-1 rounded border shadow-xs">bpm</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Lab Tests */}
                    <section className="space-y-5 rounded-2xl border border-[#DCE9E6] bg-white p-4 shadow-sm sm:p-6 lg:p-7">
                        {/* Header */}
                        <header className="flex flex-col justify-between gap-4 border-b border-[#E8F0EE] pb-5 sm:flex-row sm:items-center">
                            <div className="flex items-start gap-3">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#DCE9E6] text-[#174D49]">
                                    <LuFlaskConical size={23} />
                                </div>

                                <div>
                                    <h2 className="text-xl font-bold text-[#174D49] sm:text-2xl">
                                        Lab Tests
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Lab tests suggested by this consultation.
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => refetch()}
                                    disabled={isFetching}
                                    title="Refresh laboratory order"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE9E6] px-4 py-2.5 text-sm font-medium text-[#174D49] transition hover:bg-[#F5F8F7] disabled:opacity-50"
                                >
                                    <FiRefreshCw
                                        className={isFetching ? "animate-spin" : ""}
                                        size={16}
                                    />
                                    Refresh
                                </button>
                            </div>
                        </header>

                        {/* Feedback messages */}
                        {successMessage && (
                            <div
                                className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
                            >
                                <FiCheckCircle className="mt-0.5 shrink-0" size={17} />
                                <span>{successMessage}</span>
                                <button
                                    type="button"
                                    aria-label="Dismiss success message"
                                    onClick={() => setSuccessMessage("")}
                                    className="ml-auto"
                                >
                                    <FiX size={16} />
                                </button>
                            </div>
                        )}

                        {actionError && (
                            <div
                                role="alert"
                                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                            >
                                <FiAlertCircle className="mt-0.5 shrink-0" size={17} />
                                <span>{actionError}</span>
                                <button
                                    type="button"
                                    aria-label="Dismiss error message"
                                    onClick={() => setActionError("")}
                                    className="ml-auto"
                                >
                                    <FiX size={16} />
                                </button>
                            </div>
                        )}


                        {/* Summary */}
                        {!isLoading && !isError && (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <InfoCard
                                    icon={FiClipboard}
                                    label="Total tests"
                                    value={orderItems.length}
                                />
                                <InfoCard
                                    icon={FiClock}
                                    label="Pending / In Progress"
                                    value={statusCounts.pending}
                                />
                                <InfoCard
                                    icon={FiCheckCircle}
                                    label="Completed"
                                    value={statusCounts.completed}
                                />
                            </div>
                        )}

                        {/* Loading */}
                        {isLoading && (
                            <div className="space-y-3 py-4">
                                {[1, 2, 3].map((item) => (
                                    <div
                                        key={item}
                                        className="h-14 animate-pulse rounded-xl bg-slate-100"
                                    />
                                ))}
                                <p className="text-center text-sm text-slate-500">
                                    Loading laboratory order...
                                </p>
                            </div>
                        )}

                        {/* Fetch error */}
                        {isError && !isLoading && (
                            <div className="rounded-2xl border border-red-100 bg-red-50/50 px-5 py-10 text-center">
                                <FiAlertCircle
                                    className="mx-auto text-red-500"
                                    size={30}
                                />
                                <h3 className="mt-3 font-semibold text-slate-800">
                                    Unable to load laboratory order
                                </h3>
                                <p className="mt-2 text-sm text-slate-500">
                                    {error?.data?.message ||
                                        "Something went wrong while fetching the order."}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => refetch()}
                                    className="mt-5 rounded-xl bg-[#174D49] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A6A56]"
                                >
                                    Try again
                                </button>
                            </div>
                        )}

                        {/* Items table */}
                        {!isLoading && !isError && (
                            <>

                                {orderItems.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-[#C9DCD7] bg-[#F8FAF9] px-5 py-12 text-center">
                                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9E6] text-[#174D49]">
                                            <LuFlaskConical size={26} />
                                        </div>
                                        <h3 className="mt-4 font-semibold text-slate-800">
                                            No laboratory tests yet
                                        </h3>
                                        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                                            Your doctor has not reommended any tests for this appointment.
                                        </p>

                                    </div>
                                ) : (
                                    <div className="overflow-hidden rounded-xl border border-[#DCE9E6] bg-white shadow-sm">
                                        <div className="overflow-x-auto">
                                            <table className="w-full min-w-[620px] table-auto text-left">
                                                <thead className="bg-[#F5F8F7]">
                                                    <tr className="border-b border-[#DCE9E6]">
                                                        <th scope="col" className="w-12 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                            #
                                                        </th>
                                                        <th scope="col" className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                            Laboratory Test
                                                        </th>
                                                        <th scope="col" className="w-60 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                            Status
                                                        </th>
                                                        <th scope="col" className="w-60 px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                            Actions
                                                        </th>
                                                    </tr>
                                                </thead>

                                                <tbody className="divide-y divide-[#E8F0EE]">
                                                    {currentItems.length === 0 ? (
                                                        <tr>
                                                            <td colSpan={4} className="px-5 py-12 text-center">
                                                                <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                                                                    <LuFlaskConical size={32} className="stroke-[1.5] text-[#174D49]/60" />
                                                                    <p className="text-sm font-medium text-slate-600">No laboratory tests added</p>
                                                                    <p className="text-xs text-slate-400">Items assigned to this order will display here.</p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        currentItems.map((item, index) => {
                                                            const itemId = item.itemId ?? item.id;
                                                            const status = item.status ?? item.itemStatus ?? "Pending";
                                                            const normalizedStatus = String(status).toLowerCase();

                                                            const isCancelled = ["cancelled", "canceled"].includes(normalizedStatus);
                                                            const isCompleted = normalizedStatus === "completed";
                                                            const isCancelling = cancellingItemId === itemId;

                                                            return (
                                                                <tr
                                                                    key={itemId ?? `${item.labTestName || 'test'}-${index}`}
                                                                    className="group transition-colors duration-150 hover:bg-[#F8FAF9]/80"
                                                                >
                                                                    {/* Index Column */}
                                                                    <td className="px-5 py-4 text-sm font-mono text-slate-600/80">
                                                                        {String((currentPage - 1) * RECORDS_PER_PAGE + index + 1).padStart(2, '0')}
                                                                    </td>

                                                                    {/* Test Metadata Column */}
                                                                    <td className="px-5 py-4">
                                                                        <div className="flex items-center gap-3.5">
                                                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2F0] text-[#174D49] transition-transform group-hover:scale-105">
                                                                                <LuFlaskConical size={18} />
                                                                            </div>
                                                                            <div className="min-w-0">
                                                                                <p className="truncate text-md font-semibold text-slate-800">
                                                                                    {item.labTestName || "Unnamed test"}
                                                                                </p>
                                                                                {item.labStaffEmail && (
                                                                                    <p className="mt-0.5 truncate text-sm text-slate-600">
                                                                                        Handled by: <span className="text-slate-800 font-medium">{item.labStaffEmail}</span>
                                                                                    </p>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </td>

                                                                    {/* Status Badge Column */}
                                                                    <td className="px-5 py-4 vertical-middle">
                                                                        <StatusBadge status={status} />
                                                                    </td>

                                                                    {/* Dynamic Action Column */}
                                                                    <td className="px-5 py-4 text-right">
                                                                        {isCancelled || isCompleted ? (
                                                                            <span className={`inline-flex items-center text-sm font-medium px-2.5 py-1 rounded-2xl border shadow-xs ${isCancelled
                                                                                ? 'text-slate-500 bg-slate-50 border-slate-200/60'
                                                                                : 'text-emerald-800 bg-emerald-50/50 border-emerald-200'
                                                                                }`}>
                                                                                {isCancelled ? "Cancelled" :
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => handleOpenReport(item.itemId)}
                                                                                        disabled={isOpeningReport}
                                                                                        className="inline-flex items-center gap-1 text-md font-semibold text-[#1A6A56] hover:underline"
                                                                                    >
                                                                                        <FiFileText size={14} /> View Report <FiExternalLink size={10} />
                                                                                    </button>
                                                                                }
                                                                            </span>
                                                                        ) : (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleCancel(item)}
                                                                                disabled={
                                                                                    !itemId ||
                                                                                    isCancelling ||
                                                                                    cancellingItemId !== null ||
                                                                                    (order?.status != 'DRAFT')
                                                                                }
                                                                                title={
                                                                                    isCancelled
                                                                                        ? "Test already cancelled"
                                                                                        : isCompleted
                                                                                            ? "Confirmed tests cannot be cancelled"
                                                                                            : "Cancel lab test"
                                                                                }
                                                                                aria-label={`Cancel ${item.labTestName || "lab test"}`}
                                                                                className="cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-sm rounded-full border border-gray-100 px-2 py-1 text-sm font-medium text-gray-800 transition hover:bg-gray-50 hover:border-gray-200 hover:text-red-900 disabled:cursor-not-allowed disabled:opacity-40"
                                                                            >
                                                                                <span className="hidden sm:inline">
                                                                                    {isCancelling ? "Cancelling..." : <RxCross2 size={20} />}
                                                                                </span>
                                                                            </button>
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>

                                        {totalPages > 1 && (
                                            <div className="border-t border-[#E8F0EE] bg-[#F5F8F7]/30 px-5 py-3.5">
                                                <PaginationButtons
                                                    currentPage={currentPage}
                                                    setCurrentPage={setCurrentPage}
                                                    totalPages={totalPages}
                                                />
                                            </div>
                                        )}
                                    </div>

                                )}
                            </>
                        )}
                        {!(order?.status != 'DRAFT') && <div className="sticky bottom-0 z-10 flex flex-col-reverse justify-end backdrop-blur sm:flex-row sm:items-center">
                            <button
                                type="button"
                                onClick={() => handleConfirm(order.labOrderId)}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <FaCircleCheck size={17} />
                                Confirm Lab Order
                            </button>
                        </div>}
                    </section>

                    <Prescription
                        prescriptionId={appointment?.prescriptionId}
                        patientMode={true}
                    />
                </div>
            </main>
        </>
    )
}

export default HealthRecordView
