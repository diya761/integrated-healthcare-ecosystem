import React, { useState, useMemo } from "react";
import {
    useCompleteOrderMutation,
    useSaveOrderInProgressMutation,
    useViewAllOrdersPharmacyQuery,
    useViewDraftOrdersPharmacyQuery,
} from "../../services/pharmacyOrder"; // adjust service path

import { IoMdSearch, IoMdClose, IoMdAddCircle } from "react-icons/io";
import { MdOutlineReceiptLong } from "react-icons/md";
import { BsCapsulePill } from "react-icons/bs";
import { FaRegClock, FaCheckCircle, FaTimesCircle, FaStickyNote } from "react-icons/fa";
import { GoAlertFill } from "react-icons/go";
import OrderFulfillmentModal from "./OrderFulfillmentModal";
import { useParams } from "react-router-dom";
import { RiProgress5Line } from "react-icons/ri";
import { FiArrowLeft } from "react-icons/fi";
import { TfiViewListAlt } from "react-icons/tfi";
import CreatePharmacyOrderModal from "./CreatePharmacyOrder";
import ResumeDraftModal from "./ResumeDraftModal";

function ManagePharmacyOrders() {
    const { pharmacyId } = useParams();

    const { data: ordersData, isLoading, isError, refetch } = useViewAllOrdersPharmacyQuery(pharmacyId, { skip: !pharmacyId });

    const { data: draftOrdersData, isLoading: draftOrdersLoading, isError: isDraftOrdersError, refetch: refetchDrafts } = useViewDraftOrdersPharmacyQuery(pharmacyId, { skip: !pharmacyId });

    const [fulfillOrder, { isLoading: isSubmittingOrder }] = useCompleteOrderMutation();
    const [savingOrder, { isLoading: isSavingOrder }] = useSaveOrderInProgressMutation();

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [successMessage, setSuccessMessage] = useState("");
    const [actionError, setActionError] = useState("");
    const [dateFilter, setDateFilter] = useState("")
    const [patientOrderDraft, setPatientOrderDraft] = useState(false);
    const [draft, setDraft] = useState(false);
    const [createOrder, setCreateOrder] = useState(false);
    const [viewDraftOrders, setViewDraftOrders] = useState(false);

    const orders = useMemo(() => {
        if (!ordersData) return [];
        return Array.isArray(ordersData) ? ordersData : [ordersData];
    }, [ordersData]);

    const draftOrders = useMemo(() => {
        if (!draftOrdersData) return [];
        return Array.isArray(draftOrdersData) ? draftOrdersData : [draftOrdersData];
    }, [draftOrdersData]);

    // Choose active list based on viewDraftOrders state
    const currentList = viewDraftOrders ? draftOrders : orders;

    // Search & Filter
    const filteredOrders = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        return currentList.filter((order) => {
            const matchesSearch =
                order.orderId?.toLowerCase().includes(query) ||
                order.patientEmail?.toLowerCase().includes(query) ||
                order.hospitalName?.toLowerCase().includes(query) ||
                order.items?.some((i) =>
                    i.dispensedMedicineName?.toLowerCase().includes(query)
                );

            const matchesStatus =
                viewDraftOrders || statusFilter === "all" || order.status?.toUpperCase() === statusFilter;

            const orderDate = order?.submittedAt?.split("T")[0];
            const matchesDate = !dateFilter || orderDate === dateFilter;

            return matchesSearch && matchesStatus && matchesDate;
        });
    }, [dateFilter, currentList, searchTerm, statusFilter, viewDraftOrders]);

    const handleOpenModal = (order) => {
        setSelectedOrder(order);
        setDraft(viewDraftOrders);
        setActionError("");
    };

    const handleCloseModal = () => {
        setSelectedOrder(null);
        setDraft(false);
    };

    const handleOrderSubmit = async (payload) => {
        try {
            setActionError("");
            if (patientOrderDraft) {
                const data = {
                    ...payload,
                    status: patientOrderDraft ? selectedOrder.status : 'DRAFT'
                }
                await savingOrder(data).unwrap();
                setSuccessMessage(`Order #${payload.orderId.slice(0, 8)} draft saved successfully.`);

            } else {
                await fulfillOrder(payload).unwrap();
                setSuccessMessage(`Order #${payload.orderId.slice(0, 8)} fulfilled successfully.`);
            }
            setDraft(false);
            setPatientOrderDraft(false);
            setSelectedOrder(null);
        } catch (err) {
            setActionError(
                err?.data?.message || err?.data?.error || "Failed to update and complete the order."
            );
        }
    };

    const handleBack = () => {
        window.history.back();
    };

    const getStatusBadge = (status) => {
        switch (status?.toUpperCase()) {
            case "COMPLETED":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-700 border border-emerald-200">
                        <FaCheckCircle size={14} /> Completed
                    </span>
                );
            case "CANCELLED":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-sm font-semibold text-rose-700 border border-rose-200">
                        <FaTimesCircle size={14} /> Cancelled
                    </span>
                );
            case "IN_PROGRESS":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-sm font-semibold text-indigo-700 border border-indigo-200">
                        <RiProgress5Line size={14} /> In Progress
                    </span>
                );
            case "DRAFT":
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-1 text-sm font-semibold text-gray-700 border border-gray-200">
                        <FaStickyNote size={14} /> Draft
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-700 border border-amber-200">
                        <FaRegClock size={14} /> Pending
                    </span>
                );
        }
    };

    if (isLoading || (viewDraftOrders && draftOrdersLoading)) {
        return (
            <div className="m-3 min-h-screen rounded-2xl bg-white p-6">
                <div className="mx-auto max-w-7xl space-y-4">
                    <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
                    <div className="h-80 animate-pulse rounded-2xl bg-slate-100" />
                </div>
            </div>
        );
    }

    if (isError || (viewDraftOrders && isDraftOrdersError)) {
        return (
            <div className="m-3 min-h-screen rounded-2xl bg-white p-8">
                <div className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                        <GoAlertFill size={24} />
                    </div>
                    <h2 className="mt-4 text-lg font-bold text-slate-900">Unable to load orders</h2>
                    <p className="mt-2 text-sm text-slate-500">Failed to fetch pharmacy orders.</p>
                    <button
                        onClick={() => { refetch(); if (viewDraftOrders) refetchDrafts(); }}
                        className="mt-5 rounded-xl bg-[#174D49] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123d39]"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="m-3 min-h-screen rounded-2xl bg-white p-4 sm:p-6 lg:p-6">
            <div className="mx-auto max-w-full space-y-4">

                {/* Banner Section */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                        <div className="w-full">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={handleBack}
                                        aria-label="Go back"
                                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#DCE9E6] bg-white text-[#174D49] transition hover:bg-[#E8F3EF]"
                                    >
                                        <FiArrowLeft className="h-5 w-5" />
                                    </button>
                                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                        {viewDraftOrders ? 'Draft Pharmacy Orders' : 'Pharmacy Orders'}
                                    </h1>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => setCreateOrder(true)}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#174D49] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#1A6A56]"
                                    >
                                        <IoMdAddCircle size={18} /> Create Order
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setViewDraftOrders((prev) => !prev);
                                            setStatusFilter("all"); // reset status filter when switching views
                                        }}
                                        className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition ${viewDraftOrders
                                            ? 'border-[#174D49] bg-white text-[#174D49] hover:bg-[#EFF6F4]'
                                            : 'border-transparent bg-[#174D49] text-white hover:bg-[#1A6A56]'
                                            }`}
                                    >
                                        <TfiViewListAlt size={13} />
                                        {viewDraftOrders ? 'Back to All Requests' : 'Draft Orders'}
                                    </button>
                                </div>
                            </div>

                            <p className="mt-2 text-base text-slate-500">
                                {viewDraftOrders
                                    ? 'Manage and resume saved prescription order drafts.'
                                    : 'Review incoming prescription orders, adjust quantities & prices, and dispense medicines.'}
                            </p>
                        </div>
                    </div>
                    <div className="h-1 bg-gradient-to-r from-[#174d49] via-[#4c8a7d] to-[#dce9e6]" />
                </section>

                {/* Alerts */}
                {successMessage && (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        <span>{successMessage}</span>
                        <button onClick={() => setSuccessMessage("")}><IoMdClose size={18} /></button>
                    </div>
                )}
                {actionError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                        {actionError}
                    </div>
                )}

                {/* Search/Filter Bar */}
                <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-2 border-b border-slate-200 px-4 py-5 lg:flex-row lg:items-center lg:justify-between">
                        {/* Search Input */}
                        <div className="relative flex-1 max-w-full">
                            <IoMdSearch size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
                            <input
                                type="search"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search order ID, patient, medicine..."
                                className="w-full rounded-xl border border-slate-300 py-2.5 placeholder:text-slate-600 pl-10 pr-3 text-sm outline-none transition focus:border-[#174D49] focus:ring-4 focus:ring-[#174D49]/10"
                            />
                        </div>

                        {/* Status Tabs (Hidden or modified when viewing drafts if status filter isn't applicable) */}
                        {!viewDraftOrders && (
                            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/80 p-1 sm:flex-nowrap">
                                {[
                                    { value: 'all', label: 'All Statuses' },
                                    { value: 'PENDING', label: 'Pending' },
                                    { value: 'IN_PROGRESS', label: 'In Progress' },
                                    { value: 'COMPLETED', label: 'Completed' },
                                    { value: 'CANCELLED', label: 'Cancelled' }
                                ].map((tab) => {
                                    const isActive = statusFilter === tab.value;
                                    return (
                                        <button
                                            key={tab.value}
                                            type="button"
                                            onClick={() => setStatusFilter(tab.value)}
                                            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${isActive
                                                ? 'bg-[#174D49] text-white shadow-sm'
                                                : 'text-slate-700 hover:bg-slate-200/60 hover:text-slate-900'
                                                }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                        <input
                            value={dateFilter}
                            type="date"
                            onChange={(event) => setDateFilter(event.target.value)}
                            className="w-full sm:w-44 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-md text-slate-700 outline-none transition focus:border-[#36615b] focus:ring-4 focus:ring-[#36615b]/10"
                        />
                    </div>

                    {/* Orders Table */}
                    {filteredOrders.length === 0 ? (
                        <div className="py-16 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f2ef] text-[#174d49]">
                                <MdOutlineReceiptLong size={26} />
                            </div>
                            <h3 className="mt-4 font-bold text-slate-900">No orders found</h3>
                            <p className="mt-1 text-sm text-slate-500">There are no orders matching your filter criteria.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">
                                <thead>
                                    <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-700">
                                        <th className="px-5 py-4">Order ID & Date</th>
                                        <th className="px-5 py-4">Hospital & Patient</th>
                                        <th className="px-5 py-4">Prescription Items</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Order Amount</th>
                                        <th className="px-5 py-4 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm">
                                    {filteredOrders.map((order) => (
                                        <tr key={order.orderId} className="transition hover:bg-slate-50/70">
                                            <td className="px-5 py-4">
                                                <span className="font-mono font-bold text-slate-900">
                                                    #{order.orderId?.slice(0, 8)}
                                                </span>
                                                <p className="text-sm text-slate-600 mt-0.5">
                                                    {viewDraftOrders
                                                        ? order.createdAt
                                                            ? new Date(order.createdAt).toLocaleString()
                                                            : "N/A"
                                                        : order.submittedAt
                                                            ? new Date(order.submittedAt).toLocaleString()
                                                            : "N/A"}
                                                </p>

                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-800">{order.hospitalName || "N/A"}</p>
                                                <p className="text-sm text-slate-700 mt-0.5">{order.patientEmail || "No Email"}</p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex flex-wrap gap-1.5 items-center">
                                                    {order.items?.slice(0, 4).map((item) => (
                                                        <span
                                                            key={item.orderItemId}
                                                            className="inline-flex items-center gap-1 rounded-lg bg-[#eaf4f1af] px-2.5 py-1 text-sm font-medium text-[#0b2c2a]"
                                                        >
                                                            {item.dispensedMedicineName} ({item.requestedQuantity})
                                                        </span>
                                                    ))}
                                                    {order.items && order.items.length > 4 && (
                                                        <span className="inline-flex items-center rounded-lg bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-600">
                                                            +{order.items.length - 3} more
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                {getStatusBadge(order.status)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-800 text-md">
                                                    {order.totalAmount
                                                        ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(order.totalAmount)
                                                        : 'N/A'}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-center whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenModal(order)}
                                                    className="rounded-lg px-4 py-2 text-sm font-medium tracking-wide shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 active:scale-[0.98] bg-[#174d49] hover:bg-[#0f3431] focus:ring-[#174d49] text-white"
                                                >
                                                    {viewDraftOrders ? 'Resume Draft' : (order.status === 'PENDING' ? "Manage Order" : "View Details")}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>

            {/* Checklist Fulfillment Modal */}
            {(selectedOrder && !draft) && (
                <OrderFulfillmentModal
                    order={selectedOrder}
                    isOpen={Boolean(selectedOrder)}
                    onClose={handleCloseModal}
                    onSubmit={handleOrderSubmit}
                    isSubmitting={isSubmittingOrder || isSavingOrder}
                    setDraft={setPatientOrderDraft}
                />
            )}

            {(selectedOrder && draft) && (
                <ResumeDraftModal
                    order={selectedOrder}
                    isOpen={Boolean(selectedOrder)}
                    onClose={handleCloseModal}
                    onSubmit={handleOrderSubmit}
                    isSubmitting={isSubmittingOrder || isSavingOrder}
                    setDraft={setDraft}
                    pharmacyId={pharmacyId}
                />
            )}

            {createOrder &&
                <CreatePharmacyOrderModal
                    isOpen={createOrder}
                    onClose={() => {setCreateOrder(false); setViewDraftOrders(true)}}
                    pharmacyId={pharmacyId}
                />
            }
        </div>
    );
}

export default ManagePharmacyOrders;