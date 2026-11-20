
import React, { useEffect, useMemo, useState } from "react";
import {
    useAddLabOrderItemMutation,
    useCancelLabOrderItemMutation,
    useLazyGetLabTestResultQuery,
    useRemoveLabOrderItemMutation,
    useViewLabOrderQuery,
} from "../../services/labOrderApi";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createOrderItemsSchema } from "../../schemas/requestSchema";
import Button from "../ui/Button";
import Select from "../ui/Select";
import PaginationButtons from "../ui/PaginationButtons";
import {
    FiPlus,
    FiRefreshCw,
    FiTrash2,
    FiClipboard,
    FiAlertCircle,
    FiX,
    FiCheckCircle,
    FiClock,
    FiFileText,
    FiExternalLink,
} from "react-icons/fi";
import { LuFlaskConical } from "react-icons/lu";
import { useGetAllTestsQuery, useGetLabStaffDetailsQuery } from "../../services/laboratoryApi";
import { MdDelete } from "react-icons/md";
import { isPending } from "@reduxjs/toolkit";

const RECORDS_PER_PAGE = 5;

const STATUS_STYLES = {
    completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    pending: "bg-amber-50 text-amber-800 ring-amber-800/20",
    draft: "bg-red-50 text-red-800 ring-red-800/20",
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


function LabOrder({
    appointmentStatus,
    labOrderId
}) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionError, setActionError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [cancellingItemId, setCancellingItemId] = useState(null);
    const [selectedLabId, setSelectedLabId] = useState(null);

    const {
        data: order,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useViewLabOrderQuery(labOrderId, {
        skip: !labOrderId,
    });

    const {
        data: tests,
        isLoading: isTestsLoading,
        isFetching: isTestsFetching,
        isError: isTestsError,
        error: testsError,
        refetch: refetchTests,
    } = useGetAllTestsQuery();

    const {
        data: staff,
        isLoading: isStaffLoading,
        isFetching: isStaffFetching,
        isError: isStaffError,
        error: staffError,
        refetch: refetchStaff,
    } = useGetLabStaffDetailsQuery(selectedLabId, { skip: !selectedLabId });

    const [getLabTestResult, {
        isFetching: isOpeningReport
    }] = useLazyGetLabTestResultQuery();

    const labTestOptions = tests && tests.map(test => ({ value: test.labTestId, label: test.name }));

    const [addItem, { isLoading: addingItem }] =
        useAddLabOrderItemMutation();

    const [cancelItem] = useCancelLabOrderItemMutation();
    const [removeItem] = useRemoveLabOrderItemMutation();

    const {
        register,
        handleSubmit,
        reset,
        control,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(createOrderItemsSchema),
        defaultValues: {
            labTestId: "",
            labStaffId: "",
        },
    });

    const selectedTestId = useWatch({ control, name: "labId" })

    const labTestsById = useMemo(
        () => new Map(tests?.map((test) =>
            [
                test.labTestId,
                test
            ])),
        [tests]);

    const handlelTestChange = (e) => {
        const newTestId = e.target.value;

        setValue("labTestId", newTestId, {
            shouldDirty: true,
            shouldValidate: true
        });

        const labTest = labTestsById.get(newTestId);

        setSelectedLabId(labTest.labId);
    }


    const labStaffOptions = (staff && staff.map(s => ({ value: s.identityId, label: s.name }))) || [];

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

    useEffect(() => {
        setCurrentPage((page) => Math.min(page, totalPages));
    }, [totalPages]);

    useEffect(() => {
        if (!showAddForm) {
            reset({
                labTestId: "",
                labStaffId: "",
            });
        }
    }, [showAddForm, reset]);

    const openAddForm = () => {
        setActionError("");
        setSuccessMessage("");
        setShowAddForm(true);
    };

    const closeAddForm = () => {
        setShowAddForm(false);
        setActionError("");
        reset({
            labTestId: "",
            labStaffId: "",
        });
    };

    const handleOpenReport = async (itemId) => {
        try {
            const response = await getLabTestResult(itemId).unwrap();
            window.open(response.url, '_blank', 'noopener,noreferrer')
        } catch (error) {
            console.error('Unable to open lab report: ', error);
        }
    }

    const onSubmit = async (formData) => {
        setActionError("");
        setSuccessMessage("");

        if (!labOrderId) {
            setActionError("A valid laboratory order is required.");
            return;
        }

        try {
            const payload = {
                ...formData,
                labOrderId: labOrderId,
            };

            await addItem(payload).unwrap();

            closeAddForm();


            setCurrentPage(1);
            setSuccessMessage("Laboratory test added successfully.");
        } catch (err) {
            setActionError(
                err?.data?.message
            );
        }
    };

    const handleCancel = async (item) => {
        const itemId = item.itemId ?? item.id;

        if (!itemId) {
            setActionError("Unable to identify this laboratory order item.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to cancel "${item.labTestName || "this test"}"?`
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

    const handleRemove = async (item) => {
        const itemId = item.itemId ?? item.id;

        if (!itemId) {
            setActionError("Unable to identify this laboratory order item.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to cancel "${item.labTestName || "this test"}"?`
        );

        if (!confirmed) return;

        setActionError("");
        setSuccessMessage("");

        try {
            await removeItem(itemId).unwrap();
            setSuccessMessage("Laboratory test removed successfully.");
        } catch (err) {
            setActionError(
                err?.data?.message
            );
        }
    };

    if (!labOrderId) {
        return (
            <section className="rounded-2xl border border-[#DCE9E6] bg-white p-6">
                <h2 className="font-semibold text-[#174D49]">
                    Laboratory investigations
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                    No laboratory order is associated with this appointment.
                </p>
            </section>
        );
    }

    return (
        <section className="space-y-5 rounded-2xl border border-[#DCE9E6] bg-white p-4 shadow-sm sm:p-6 lg:p-7">
            {/* Header */}
            <header className="flex flex-col justify-between gap-4 border-b border-[#E8F0EE] pb-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#DCE9E6] text-[#174D49]">
                        <LuFlaskConical size={23} />
                    </div>

                    <div>
                        <h2 className="text-xl font-bold text-[#174D49] sm:text-2xl">
                            Add Lab Tests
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

                    {appointmentStatus != 'COMPLETED' && <button
                        type="button"
                        onClick={showAddForm ? closeAddForm : openAddForm}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56]"
                    >
                        {showAddForm ? <FiX size={17} /> : <FiPlus size={17} />}
                        {showAddForm ? "Close Form" : "Add Test"}
                    </button>}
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

            {/* Add test form */}
            {showAddForm && (
                <div className="rounded-2xl border border-[#DCE9E6] bg-[#F8FAF9] p-4 sm:p-6">
                    <div className="mb-5">
                        <h3 className="font-bold text-xl text-[#174D49]">
                            Add Lab Test
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                            Select a test and assign some lab staff.
                        </p>
                    </div>

                    {labTestOptions.length === 0 && (
                        <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                            No laboratory tests available yet.
                        </p>
                    )}

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="space-y-5"
                    >
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div className="min-w-0">
                                <Select
                                    label="Laboratory Test"
                                    placeholder="Select a test"
                                    options={labTestOptions}
                                    error={errors.labTestId?.message}
                                    required
                                    disabled={addingItem || labTestOptions.length === 0}
                                    {...register("labTestId", { onChange: handlelTestChange })}
                                />
                            </div>

                            <div className="min-w-0">
                                <Select
                                    label="Assigned Staff"
                                    placeholder="Select laboratory staff"
                                    options={labStaffOptions}
                                    error={errors.labStaffId?.message}
                                    disabled={addingItem || labStaffOptions.length === 0}
                                    {...register("labStaffId")}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-[#DCE9E6] pt-4 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={closeAddForm}
                                disabled={addingItem}
                                className="rounded-xl border border-[#DCE9E6] bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={
                                    addingItem ||
                                    isSubmitting ||
                                    labTestOptions.length === 0
                                }
                                className="rounded-xl bg-[#174D49] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {addingItem || isSubmitting
                                    ? "Adding test..."
                                    : "Add laboratory test"}
                            </button>
                        </div>
                    </form>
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
                        label="Pending / in progress"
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
                            {appointmentStatus != 'COMPLETED' &&
                                <>
                                    <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                                        Add an investigation to associate it with this laboratory
                                        order.
                                    </p>
                                    {(!showAddForm) && (
                                        <button
                                            type="button"
                                            onClick={openAddForm}
                                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#174D49] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A6A56]"
                                        >
                                            <FiPlus size={16} />
                                            Add first test
                                        </button>

                                    )}
                                </>
                            }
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
                                            <th scope="col" className="w-30 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                Status
                                            </th>
                                            <th scope="col" className="w-46 px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-[#174D49]">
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
                                                const isConfirmed = normalizedStatus === "pending";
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
                                                        <td className="px-4 py-4 text-right">
                                                            <div className="flex flex-wrap gap-3 justify-end">
                                                                {appointmentStatus === 'COMPLETED' ? (
                                                                    <>
                                                                        {isCancelled && (
                                                                            <span className="inline-flex items-center text-sm font-medium px-2.5 py-1 rounded-2xl border shadow-xs text-slate-500 bg-slate-50 border-slate-200/60">
                                                                                Cancelled
                                                                            </span>
                                                                        )}

                                                                        {(isPending && !isCancelled && !isCompleted) && (
                                                                            <span className="inline-flex items-center text-sm font-medium px-2.5 py-1 rounded-2xl border shadow-xs text-amber-800 bg-amber-50/50 border-amber-200">
                                                                                In Progress
                                                                            </span>
                                                                        )}

                                                                        {isCompleted && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleOpenReport(item.itemId)}
                                                                                disabled={isOpeningReport}
                                                                                className="inline-flex items-center gap-1 text-md font-semibold text-[#1A6A56] hover:underline"
                                                                            >
                                                                                <FiFileText size={14} /> View Report <FiExternalLink size={10} />
                                                                            </button>
                                                                        )}
                                                                    </>
                                                                ) : (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleRemove(item)}
                                                                        aria-label="Remove item"
                                                                        className="inline-flex rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-red-900"
                                                                    >
                                                                        <MdDelete size={20} />
                                                                    </button>
                                                                )}
                                                            </div>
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
        </section>
    );
}

export default LabOrder;