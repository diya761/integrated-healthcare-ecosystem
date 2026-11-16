import React, { useState, useMemo } from "react";
import { RxCross2 } from "react-icons/rx";
import { BsCheckCircleFill } from "react-icons/bs";
import { FaCheck, FaHospital, FaEnvelope, FaCalendarAlt, FaPlus, FaTrash } from "react-icons/fa";
import { TbClipboardList } from "react-icons/tb";
import { IoMdSearch } from "react-icons/io";
import {
    usePlacePharmacyOrderMutation,
    useAddPharmacyOrderItemMutation,
    useRemoveOrderItemMutation
} from "../../services/pharmacyOrder";
import { useViewInventoryQuery } from "../../services/pharmacyApi";

const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

function AddItemModal({ isOpen, onClose, orderId, pharmacyId, onItemAdded, existingOrderItems = [] }) {
    const { data: inventoryData, isLoading: isInventoryLoading } = useViewInventoryQuery(pharmacyId, { skip: !isOpen || !pharmacyId });
    const [addPharmacyOrderItem, { isLoading: isAdding }] = useAddPharmacyOrderItemMutation();

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedInventoryItem, setSelectedInventoryItem] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [unitPrice, setUnitPrice] = useState(0);
    const [error, setError] = useState("");

    const inventoryItems = useMemo(() => {
        if (!inventoryData) return [];
        return inventoryData.items || [];
    }, [inventoryData]);

    const filteredInventory = useMemo(() => {
        const query = searchTerm.toLowerCase();
        return inventoryItems.filter(item =>
            item.medicineName?.toLowerCase().includes(query) ||
            item.shelfLocation?.toLowerCase().includes(query)
        );
    }, [inventoryItems, searchTerm]);

    const handleSelectInventory = (item) => {
        setSelectedInventoryItem(item);
        setUnitPrice(item.unitPrice || 0);
        setQuantity(1);
    };

    const handleSaveNewItem = async (e) => {
        e.preventDefault();
        if (!selectedInventoryItem) {
            setError("Please select a medicine from inventory.");
            return;
        }

        const currentItemId = selectedInventoryItem.itemId || selectedInventoryItem.pharmacyInventoryItemId;

        const payload = {
            pharmacyId,
            dispensedMedicineId: currentItemId,
            dispensedQuantity: Number(quantity),
            requestedQuantity: Number(quantity),
            unitPrice: Number(unitPrice),
            hasPrescription: true,
        };

        try {
            setError("");
            const response = await addPharmacyOrderItem({ orderId, ...payload }).unwrap();
            onItemAdded(response);
            onClose();
            setSelectedInventoryItem(null);
        } catch (err) {
            setError(err?.data?.message || err?.data?.error || "Failed to add item.");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
            <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <h3 className="text-lg font-bold text-[#174D49]">Add Medicine to Order</h3>
                    <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                        <RxCross2 size={18} />
                    </button>
                </div>

                {error && (
                    <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-700">
                        {error}
                    </div>
                )}

                {!selectedInventoryItem ? (
                    <div className="space-y-3 flex-1 overflow-hidden flex flex-col">
                        <div className="relative">
                            <IoMdSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search inventory..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#174D49]"
                            />
                        </div>
                        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[300px]">
                            {isInventoryLoading ? (
                                <p className="py-4 text-center text-xs text-slate-500">Loading inventory...</p>
                            ) : filteredInventory.length === 0 ? (
                                <p className="py-4 text-center text-xs text-slate-500">No items found.</p>
                            ) : (
                                filteredInventory.map(item => {
                                    const id = item.itemId || item.pharmacyInventoryItemId;
                                    
                                    // Check if item already exists in the current order
                                    const isAlreadyAdded = existingOrderItems.some(
                                        (orderItem) => 
                                            orderItem.dispensedMedicineName?.toLowerCase() === item.medicineName?.toLowerCase()
                                    );

                                    return (
                                        <div key={id} className="flex items-center justify-between py-2.5 px-2 hover:bg-slate-50 rounded-lg">
                                            <div>
                                                <p className="font-semibold text-slate-800 text-sm">{item.medicineName}</p>
                                                <p className="text-[11px] text-slate-500">Stock: {item.stockQuantity} | Shelf: {item.shelfLocation || 'N/A'}</p>
                                            </div>
                                            <button
                                                type="button"
                                                disabled={item.stockQuantity === 0 || isAlreadyAdded}
                                                onClick={() => handleSelectInventory(item)}
                                                className={`rounded-lg px-3 py-1 text-xs font-semibold text-white ${
                                                    isAlreadyAdded 
                                                        ? "bg-emerald-600 cursor-not-allowed opacity-90" 
                                                        : item.stockQuantity === 0 
                                                        ? "bg-[#578582] cursor-not-allowed" 
                                                        : "bg-[#174D49] hover:bg-[#123d39]"
                                                }`}
                                            >
                                                {isAlreadyAdded ? "Added" : "Select"}
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSaveNewItem} className="space-y-4">
                        <div className="p-3 bg-slate-50 rounded-xl flex justify-between items-center">
                            <div>
                                <p className="text-xs text-slate-500">Selected Medicine</p>
                                <p className="font-bold text-slate-800 text-sm">{selectedInventoryItem.medicineName}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedInventoryItem(null)}
                                className="text-xs text-[#174D49] font-semibold underline"
                            >
                                Change
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Quantity</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#174D49]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Unit Price (₹)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={unitPrice}
                                    onChange={(e) => setUnitPrice(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#174D49]"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setSelectedInventoryItem(null)}
                                className="rounded-xl border px-4 py-2 text-xs font-semibold text-slate-600"
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                disabled={isAdding}
                                className="rounded-xl bg-[#174D49] px-5 py-2 text-xs font-semibold text-white hover:bg-[#123d39] disabled:opacity-50"
                            >
                                {isAdding ? "Adding..." : "Confirm & Add Item"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

function ResumeDraftModal({
    order,
    isOpen,
    onClose,
    onSubmit,
    isSubmitting,
    setDraft,
    pharmacyId
}) {
    const [placeOrder, { isLoading: isPlacing }] = usePlacePharmacyOrderMutation();
    const [removeOrderItem, { isLoading: isRemoving }] = useRemoveOrderItemMutation();

    const [itemsState, setItemsState] = React.useState(() => {
        return (order?.items || []).map((item) => ({
            orderItemId: item.orderItemId,
            prescriptionItemId: item.prescriptionItemId,
            dispensedMedicineName: item.dispensedMedicineName,
            requestedQuantity: Number(item.requestedQuantity) || 1,
            dispensedQuantity:
                item.dispensedQuantity !== null && item.dispensedQuantity !== undefined
                    ? Number(item.dispensedQuantity)
                    : Number(item.requestedQuantity) || 1,
            unitPrice: Number(item.unitPrice) || 0,
            isCompleted: true,
        }));
    });

    const [formError, setFormError] = React.useState("");
    const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);

    if (!isOpen || !order) return null;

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

    const handleItemAddedSuccessfully = (newItem) => {
        setItemsState(prev => [
            ...prev,
            {
                orderItemId: newItem.orderItemId,
                prescriptionItemId: newItem.prescriptionItemId,
                dispensedMedicineName: newItem.dispensedMedicineName || newItem.medicineName,
                requestedQuantity: Number(newItem.requestedQuantity) || 1,
                dispensedQuantity: Number(newItem.dispensedQuantity) || 1,
                unitPrice: Number(newItem.unitPrice) || 0,
                isCompleted: true,
            }
        ]);
    };

    const handleRemoveItem = async (orderItemId) => {
        try {
            await removeOrderItem({ itemId: orderItemId }).unwrap();
            setItemsState(prev => {
                const updated = prev.filter(item => item.orderItemId !== orderItemId);
                // If no items are left, close the modal automatically
                if (updated.length === 0) {
                    onClose();
                }
                return updated;
            });
        } catch (err) {
            setFormError(err?.data?.message || "Failed to remove item.");
        }
    };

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

    const handleSubmit = async (e, isPlaceAction = false) => {
        e.preventDefault();
        setFormError("");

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

        const payload = {
            orderId: order.orderId,
            status: itemsState.some((i) => i.isCompleted) ? (isPlaceAction ? "PLACED" : "COMPLETED") : "CANCELLED",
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

        if (isPlaceAction) {
            try {
                await placeOrder([payload.orderId]).unwrap();
                onClose();
            } catch (err) {
                setFormError(err?.data?.message || "Failed to place order.");
            }
        } else {
            onSubmit(payload);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-2 sm:p-5 backdrop-blur-sm animate-fadeIn">
            <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">

                {/* Main Header Row */}
                <header className="flex shrink-0 items-center justify-between px-5 py-5 md:px-6 border-b border-slate-100">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#174D49] shadow-sm">
                            <TbClipboardList size={24} />
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-xl font-bold tracking-tight text-[#174D49] sm:text-2xl">
                                    Resume Draft Order
                                </h2>
                                {order.orderId && (
                                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600 border border-slate-200">
                                        #{order.orderId.slice(0, 8)}
                                    </span>
                                )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500 md:text-sm">
                                Modify items, manage pricing, and place order
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setIsAddModalOpen(true)}
                            className="flex items-center gap-1.5 rounded-xl bg-[#EAF4F1] px-3.5 py-2 text-xs font-semibold text-[#174D49] hover:bg-[#d8ece7] transition"
                        >
                            <FaPlus size={12} /> Add Item
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting || isPlacing}
                            aria-label="Close panel"
                            className="rounded-xl p-2 text-slate-400 hover:bg-[#EAF4F1] hover:text-[#174D49] focus:outline-none transition disabled:opacity-40"
                        >
                            <RxCross2 size={20} />
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 bg-[#F8FAFC] px-5 py-2 text-xs sm:grid-cols-3 sm:px-6 md:text-sm text-slate-600 border-b border-slate-100">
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
                <form onSubmit={(e) => handleSubmit(e, false)} className="flex min-h-0 flex-1 flex-col">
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
                                        <div className="flex items-start gap-3.5">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <h4 className={`font-semibold text-slate-900 ${!item.isCompleted && "line-through text-slate-500"}`}>
                                                        {item.dispensedMedicineName}
                                                    </h4>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveItem(item.orderItemId)}
                                                        disabled={isRemoving}
                                                        className="text-rose-900 hover:text-rose-700 ml-1 mb-1"
                                                        title="Delete Item"
                                                    >
                                                        <FaTrash size={15} />
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-slate-700">
                                                    Requested Qty: <span className="font-semibold">{item.requestedQuantity}</span>
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4 sm:gap-6 border-t border-slate-100 pt-3 lg:border-t-0 lg:pt-0">
                                            <div className="space-y-1">
                                                <label className="block text-[12px] font-semibold uppercase text-slate-600">Dispensed Qty</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    disabled={!item.isCompleted || isSubmitting}
                                                    value={item.dispensedQuantity}
                                                    onChange={(e) => handleQuantityChange(item.orderItemId, e.target.value)}
                                                    className="w-16 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#174D49]"
                                                />
                                            </div>

                                            <div className="space-y-1">
                                                <label className="block text-[12px] font-semibold uppercase text-slate-600">Unit Price (₹)</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    disabled={!item.isCompleted || isSubmitting}
                                                    value={item.unitPrice}
                                                    onChange={(e) => handlePriceChange(item.orderItemId, e.target.value)}
                                                    className="w-18 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#174D49]"
                                                />
                                            </div>

                                            <div className="min-w-[90px] text-right space-y-2">
                                                <span className="block text-[12px] font-semibold uppercase text-slate-600">Item Total</span>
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
                                    Total Items Fulfilling: <span className="font-bold text-slate-800">{totalUnits} units</span>
                                </p>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-xs font-semibold uppercase text-slate-600">Grand Total:</span>
                                    <span className="text-2xl font-extrabold text-[#174D49]">{formatPrice(totalAmount)}</span>
                                </div>
                            </div>

                            <div className="flex gap-2.5">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={isSubmitting || isPlacing}
                                    className="rounded-xl border border-[#DCE9E6] bg-white px-5 py-2.5 text-sm font-semibold text-[#174D49] hover:bg-[#F7FAF9] transition"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    onClick={() => setDraft(true)}
                                    disabled={isSubmitting || isPlacing}
                                    className="rounded-xl border border-[#DCE9E6] bg-white px-5 py-2.5 text-sm font-semibold text-[#174D49] hover:bg-[#F7FAF9] transition"
                                >
                                    Save Draft
                                </button>

                                <button
                                    type="button"
                                    disabled={isSubmitting || isPlacing}
                                    onClick={(e) => handleSubmit(e, true)}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#174D49] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123d39] disabled:opacity-50"
                                >
                                    {isPlacing ? (
                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    ) : (
                                        <BsCheckCircleFill size={16} />
                                    )}
                                    Place Order
                                </button>
                            </div>
                        </div>
                    </footer>
                </form>
            </div>

            {/* Add Item Modal */}
            <AddItemModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                orderId={order.orderId}
                pharmacyId={pharmacyId}
                onItemAdded={handleItemAddedSuccessfully}
                existingOrderItems={itemsState}
            />
        </div>
    );
}

export default ResumeDraftModal;