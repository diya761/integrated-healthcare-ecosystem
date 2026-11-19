import React, { useState } from "react";
import { RxCross2 } from "react-icons/rx";
import { BsCapsulePill, BsCheckCircleFill } from "react-icons/bs";
import { FaCheck, FaTimes, FaHospital, FaEnvelope, FaCalendarAlt } from "react-icons/fa";
import { MdOutlineLocalPharmacy } from "react-icons/md";
import { TbClipboardList } from "react-icons/tb";

const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

function OrderFulfillmentModal({
    order,
    isOpen,
    onClose,
    onSubmit,
    isSubmitting,
    setDraft
}) {
    if (!isOpen || !order) return null;

    // Initialize line items state based on order.items
    // Default dispensedQuantity to requestedQuantity if dispensedQuantity is null
    const [itemsState, setItemsState] = useState(() => {
        return (order.items || []).map((item) => ({
            orderItemId: item.orderItemId,
            prescriptionItemId: item.prescriptionItemId,
            dispensedMedicineName: item.dispensedMedicineName,
            requestedQuantity: Number(item.requestedQuantity) || 1,
            dispensedQuantity:
                item.dispensedQuantity !== null && item.dispensedQuantity !== undefined
                    ? Number(item.dispensedQuantity)
                    : Number(item.requestedQuantity) || 1,
            unitPrice: Number(item.unitPrice) || 0,
            isCompleted: item.status ? (item.status === "ORDER_PLACED" || item.status === "COMPLETED") ? true : false : true, // Default to true (checked = COMPLETED, unchecked = NOT_AVAILABLE)
        }));
    });

    const [formError, setFormError] = useState("");

    const handleQuantityChange = (orderItemId, val) => {
        setFormError("");
        setItemsState((prev) =>
            prev.map((item) =>
                item.orderItemId === orderItemId
                    ? { ...item, dispensedQuantity: val === "" ? "" : Math.max(0, Number(val)) }
                    : item
            )
        );
    };

    const handlePriceChange = (orderItemId, val) => {
        setFormError("");
        setItemsState((prev) =>
            prev.map((item) =>
                item.orderItemId === orderItemId
                    ? { ...item, unitPrice: val === "" ? "" : Math.max(0, Number(val)) }
                    : item
            )
        );
    };

    const handleToggleStatus = (orderItemId) => {
        setItemsState((prev) =>
            prev.map((item) =>
                item.orderItemId === orderItemId
                    ? { ...item, isCompleted: !item.isCompleted }
                    : item
            )
        );
    };

    // Calculate live totals for completed medicines
    const { totalUnits, totalAmount } = itemsState.reduce(
        (acc, item) => {
            if (item.isCompleted) {
                const qty = Number(item.dispensedQuantity) || 0;
                const price = Number(item.unitPrice) || 0;
                acc.totalUnits += qty;
                acc.totalAmount += qty * price;
            }
            return acc;
        },
        { totalUnits: 0, totalAmount: 0 }
    );

    const handleSubmit = (e) => {
        e.preventDefault();
        setFormError("");

        // Validate inputs
        for (const item of itemsState) {
            if (item.isCompleted) {
                if (item.dispensedQuantity === "" || Number(item.dispensedQuantity) < 1) {
                    setFormError(`Please enter a valid quantity for "${item.dispensedMedicineName}".`);
                    return;
                }
                if (item.unitPrice === "" || Number(item.unitPrice) < 0) {
                    setFormError(`Please enter a valid price for "${item.dispensedMedicineName}".`);
                    return;
                }
            }
        }

        // Prepare complete payload
        const payload = {
            orderId: order.orderId,
            status: itemsState.some((i) => i.isCompleted) ? "COMPLETED" : "CANCELLED",
            items: itemsState.map((item) => ({
                orderItemId: item.orderItemId,
                prescriptionItemId: item.prescriptionItemId,
                dispensedMedicineName: item.dispensedMedicineName,
                requestedQuantity: item.requestedQuantity,
                dispensedQuantity: item.isCompleted ? Number(item.dispensedQuantity) : 0,
                unitPrice: Number(item.unitPrice),
                itemStatus: item.isCompleted ? "COMPLETED" : "NOT_AVAILABLE",
                lineTotal: item.isCompleted
                    ? Number(item.dispensedQuantity) * Number(item.unitPrice)
                    : 0,
            })),
            totalAmount,
            totalUnits,
        };
        console.log(payload.items);

        onSubmit(payload);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-2 sm:p-5 backdrop-blur-sm animate-fadeIn">
            <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">

                {/* Main Header Row */}
                <header className="flex shrink-0 items-center justify-between px-5 py-5 md:px-6">
                    <div className="flex items-center gap-3.5">
                        {/* Icon Badge */}
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#174D49] shadow-sm">
                            <TbClipboardList size={24} />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-xl font-bold tracking-tight text-[#174D49] sm:text-2xl">
                                    Process Order
                                </h2>
                                {order.orderId && (
                                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600 border border-slate-200">
                                        #{order.orderId.slice(0, 8)}
                                    </span>
                                )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500 md:text-sm">
                                Adjust dispensed units, unit prices, and confirm item status
                            </p>
                        </div>
                    </div>

                    {/* Close Button */}
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Close panel"
                        className="rounded-xl p-2 text-slate-400 hover:bg-[#EAF4F1] hover:text-[#174D49] focus:outline-none focus:ring-2 focus:ring-[#174D49]/20 transition disabled:opacity-40 disabled:hover:bg-transparent"
                    >
                        <RxCross2 size={20} />
                    </button>
                </header>

                {/* Integrated Context Strip */}
                <div className="grid grid-cols-1 border-t border-slate-100 bg-[#F8FAFC] px-5 py-1.5 text-xs sm:grid-cols-3 sm:px-6 md:text-sm text-slate-600">
                    <div className="flex items-center gap-2 py-1">
                        <FaHospital className="text-[#174D49]/70 shrink-0" size={16} />
                        <span className="font-medium text-slate-600">Hospital:</span>
                        <span className="font-semibold text-slate-800 truncate max-w-[200px]">
                            {order.hospitalName || "N/A"}
                        </span>
                    </div>

                    <div className="flex items-center gap-2 py-1">
                        <FaEnvelope className="text-[#174D49]/70 shrink-0" size={16} />
                        <span className="font-medium text-slate-600">Patient:</span>
                        <span className="font-semibold text-slate-800 truncate max-w-[220px]">
                            {order.patientEmail || "N/A"}
                        </span>
                    </div>

                    <div className="flex items-center gap-2 py-1 sm:justify-end">
                        <FaCalendarAlt className="text-[#174D49]/70 shrink-0" size={15} />
                        <span className="font-medium text-slate-600">Placed At:</span>
                        <span className="font-semibold text-slate-800">
                            {order.submittedAt ? new Date(order.submittedAt).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                            }) : "N/A"}
                        </span>
                    </div>
                </div>


                {/* Form & Items Checklist */}
                <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                    <div className="flex-1 overflow-y-auto p-4 md:px-7 py-5 space-y-4 bg-[#F7FAF9]">
                        {itemsState.map((item) => {
                            const lineTotal =
                                (Number(item.dispensedQuantity) || 0) * (Number(item.unitPrice) || 0);

                            return (
                                <div
                                    key={item.orderItemId}
                                    className={`relative rounded-2xl border p-4 py-3 md:px-5 transition-all ${item.isCompleted
                                        ? "border-[#B8D5CC] bg-white shadow-sm"
                                        : "border-slate-200 bg-slate-100/70 opacity-75"
                                        }`}
                                >
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                                        {/* Item Info & Status Toggle Checkbox */}
                                        <div className="flex items-start gap-3.5">
                                            <button
                                                type="button"
                                                disabled={order.status === "COMPLETED" || order.status === 'CANCELLED'}
                                                onClick={() => handleToggleStatus(item.orderItemId)}
                                                className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all ${item.isCompleted
                                                    ? "border-[#174D49] bg-[#174D49] text-white shadow-sm disabled:bg-[#96b2b2]"
                                                    : "border-slate-300 bg-white text-transparent hover:border-slate-400 disabled:bg-gray-100"
                                                    }`}
                                                title={item.isCompleted ? "Mark as Cancelled" : "Mark as Completed"}
                                            >
                                                <FaCheck size={12} className={item.isCompleted ? "block" : "hidden"} />
                                            </button>

                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <h4
                                                        className={`font-semibold text-slate-900 ${!item.isCompleted && "line-through text-slate-500"
                                                            }`}
                                                    >
                                                        {item.dispensedMedicineName}
                                                    </h4>
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${item.isCompleted
                                                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                            : "bg-rose-50 text-rose-700 border border-rose-200"
                                                            }`}
                                                    >
                                                        {item.isCompleted ? "Fulfilled" : "Cancelled"}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-sm text-slate-700">
                                                    Requested Qty:{" "}
                                                    <span className="font-semibold text-slate-700">
                                                        {item.requestedQuantity}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Inputs: Dispensed Qty, Unit Price, Line Total */}
                                        <div className="flex flex-wrap items-center gap-4 sm:gap-6 border-t border-slate-100 pt-3 lg:border-t-0 lg:pt-0">
                                            {/* Dispensed Quantity Input */}
                                            <div className="space-y-1">
                                                <label className="block text-[12px] font-semibold uppercase tracking-wider text-slate-600">
                                                    Dispensed Qty
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    disabled={!item.isCompleted || isSubmitting}
                                                    value={item.dispensedQuantity}
                                                    onChange={(e) =>
                                                        handleQuantityChange(item.orderItemId, e.target.value)
                                                    }
                                                    className="w-16 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#174D49] focus:ring-2 focus:ring-[#174D49]/20 disabled:bg-slate-100 disabled:text-slate-400"
                                                />
                                            </div>

                                            {/* Unit Price Input */}
                                            <div className="space-y-1">
                                                <label className="block text-[12px] font-semibold uppercase tracking-wider text-slate-600">
                                                    Unit Price (₹)
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    disabled={!item.isCompleted || isSubmitting}
                                                    value={item.unitPrice}
                                                    onChange={(e) =>
                                                        handlePriceChange(item.orderItemId, e.target.value)
                                                    }
                                                    className="w-18 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#174D49] focus:ring-2 focus:ring-[#174D49]/20 disabled:bg-slate-100 disabled:text-slate-400"
                                                />
                                            </div>

                                            {/* Subtotal */}
                                            <div className="min-w-[90px] text-right space-y-2">
                                                <span className="block text-[12px] font-semibold uppercase tracking-wider text-slate-600">
                                                    Item Total
                                                </span>
                                                <span className="text-base font-bold text-[#174D49]">
                                                    {item.isCompleted ? formatPrice(lineTotal) : "₹0.00"}
                                                </span>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            );
                        })}

                        {formError && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                                {formError}
                            </div>
                        )}
                    </div>

                    {/* Footer Summary & Action */}
                    <footer className="shrink-0 border-t border-[#DCE9E6] bg-white px-5 py-4 sm:px-7">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-slate-700">
                                    Total Items Fulfilling:{" "}
                                    <span className="font-bold text-slate-800">{totalUnits} units</span>
                                </p>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-xs font-semibold uppercase text-slate-600">
                                        Grand Total:
                                    </span>
                                    <span className="text-2xl font-extrabold text-[#174D49]">
                                        {formatPrice(totalAmount)}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-2.5">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={isSubmitting}
                                    className="rounded-xl border border-[#DCE9E6] bg-white px-5 py-2.5 text-sm font-semibold text-[#174D49] hover:bg-[#F7FAF9] transition disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                {(order.status != 'COMPLETED' && order.status != 'CANCELLED') &&
                                    <>
                                        <button
                                            type="submit"
                                            onClick={() => setDraft(true)}
                                            disabled={isSubmitting}
                                            className="rounded-xl border border-[#DCE9E6] bg-white px-5 py-2.5 text-sm font-semibold text-[#174D49] hover:bg-[#F7FAF9] transition disabled:opacity-50"
                                        >
                                            Save Draft
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="inline-flex items-center gap-2 rounded-xl bg-[#174D49] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123d39] disabled:opacity-50"
                                        >
                                            {isSubmitting ? (
                                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                            ) : (
                                                <BsCheckCircleFill size={16} />
                                            )}
                                            Complete Order
                                        </button>
                                    </>}
                            </div>
                        </div>
                    </footer>
                </form>

            </div>
        </div >
    );
}

export default OrderFulfillmentModal;