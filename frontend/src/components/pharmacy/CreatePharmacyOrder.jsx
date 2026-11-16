import React, { useState, useMemo, useEffect } from "react";
import {
    useCompleteOrderMutation,
    useCreatePharmacyOrderMutation,
} from "../../services/pharmacyOrder";
import { useViewInventoryQuery } from "../../services/pharmacyApi";
import { FiX, FiPlus, FiTrash2 } from "react-icons/fi";
import { IoMdSearch } from "react-icons/io";
import { useSelector } from "react-redux";

function CreatePharmacyOrderModal({ isOpen, onClose, pharmacyId }) {
    const { user } = useSelector((state) => state.auth);
    const { data: inventoryData, isLoading: isInventoryLoading } = useViewInventoryQuery(pharmacyId, { skip: !isOpen || !pharmacyId });
    const [saveDraft, { isLoading: isSaving }] = useCreatePharmacyOrderMutation();
    const [completeOrder, { isLoading: isCompleting }] = useCompleteOrderMutation();

    const [patientEmail, setPatientEmail] = useState("");
    const [selectedItems, setSelectedItems] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    // Reset form states when modal opens or closes
    useEffect(() => {
        if (!isOpen) {
            setPatientEmail("");
            setSelectedItems([]);
            setSearchTerm("");
            setError("");
            setSuccessMsg("");
        }
    }, [isOpen]);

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

    const handleAddItem = (inventoryItem) => {
        const currentItemId = inventoryItem.itemId || inventoryItem.pharmacyInventoryItemId;
        const existing = selectedItems.find(i => i.itemId === currentItemId);

        if (existing) {
            setSelectedItems(selectedItems.map(i =>
                i.itemId === currentItemId
                    ? { ...i, requestedQuantity: i.requestedQuantity + 1 }
                    : i
            ));
        } else {
            setSelectedItems([
                ...selectedItems,
                {
                    itemId: currentItemId,
                    medicineId: inventoryItem.medicineId,
                    dispensedMedicineName: inventoryItem.medicineName,
                    requestedQuantity: 1,
                    unitPrice: inventoryItem.unitPrice || 0,
                    stockQuantity: inventoryItem.stockQuantity,
                    hasPrescription: true
                }
            ]);
        }
    };

    const handleQuantityChange = (itemId, qty) => {
        const val = Math.max(1, parseInt(qty) || 1);
        setSelectedItems(selectedItems.map(item =>
            item.itemId === itemId ? { ...item, requestedQuantity: val } : item
        ));
    };

    const handlePriceChange = (itemId, price) => {
        const val = Math.max(0, parseFloat(price) || 0);
        setSelectedItems(selectedItems.map(item =>
            item.itemId === itemId ? { ...item, unitPrice: val } : item
        ));
    };

    const handleRemoveItem = (itemId) => {
        setSelectedItems(selectedItems.filter(item => item.itemId !== itemId));
    };

    const calculateTotal = () => {
        return selectedItems.reduce((acc, curr) => acc + (curr.requestedQuantity * curr.unitPrice), 0);
    };

    const handleSubmitOrder = async (isDraft) => {
        if (!patientEmail.trim()) {
            setError("Please provide a patient email.");
            return;
        }
        if (selectedItems.length === 0) {
            setError("Please add at least one medicine item to the order.");
            return;
        }

        const payload = {
            pharmacyId,
            prescriptionId: null,
            patientEmail,
            createdByUserId: user?.userId,
            items: selectedItems.map(i => ({
                pharmacyId: pharmacyId,
                dispensedMedicineId: i.itemId,
                dispensedQuantity: i.requestedQuantity,
                requestedQuantity: i.requestedQuantity,
                unitPrice: i.unitPrice,
                hasPrescription: i.hasPrescription
            })),
            total: calculateTotal()
        };

        try {
            setError("");
            if (isDraft) {
                await saveDraft(payload).unwrap();
                setSuccessMsg("Order successfully saved as draft.");
            } else {
                await completeOrder(payload).unwrap();
                setSuccessMsg("Order successfully completed and placed.");
            }
            setTimeout(() => {
                onClose();
            }, 1500);
        } catch (err) {
            setError(err?.data?.message || err?.data?.error || "Failed to process order.");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm overflow-y-auto">
            <div className="relative w-full max-w-5xl rounded-2xl bg-white p-4 sm:p-6 shadow-2xl my-8 max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Create Pharmacy Order</h1>
                        <p className="text-xs sm:text-sm text-slate-500">Pick items from inventory, set custom pricing, and save or complete.</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
                    >
                        <FiX size={18} />
                    </button>
                </div>

                {successMsg && (
                    <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-800">
                        {successMsg}
                    </div>
                )}
                {error && (
                    <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm text-rose-800">
                        {error}
                    </div>
                )}

                {/* Modal Body / Scrollable Content */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto pr-1">
                    {/* Inventory Selection Column */}
                    <div className="lg:col-span-7 space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                            <h2 className="text-md font-bold text-slate-800 mb-3">Pharmacy Inventory</h2>
                            <div className="relative mb-3">
                                <IoMdSearch size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search inventory medicines or location..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#174D49]"
                                />
                            </div>

                            <div className="max-h-[350px] sm:max-h-[420px] overflow-y-auto divide-y divide-slate-100">
                                {isInventoryLoading ? (
                                    <p className="py-6 text-center text-sm text-slate-500">Loading inventory...</p>
                                ) : filteredInventory.length === 0 ? (
                                    <p className="py-6 text-center text-sm text-slate-500">No medicines available.</p>
                                ) : (
                                    filteredInventory.map(item => {
                                        const currentItemId = item.itemId || item.pharmacyInventoryItemId;
                                        return (
                                            <div key={currentItemId} className="flex items-center justify-between py-3 hover:bg-slate-50 px-2 rounded-xl">
                                                <div>
                                                    <p className="font-semibold text-slate-800 text-sm">{item.medicineName}</p>
                                                    <p className="text-xs text-slate-500">Stock: {item.stockQuantity} | Shelf: {item.shelfLocation || 'N/A'}</p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-medium text-slate-700">₹{item.unitPrice || 0}</span>
                                                    <button
                                                        type="button"
                                                        disabled={item.stockQuantity === 0}
                                                        onClick={() => handleAddItem(item)}
                                                        className="flex items-center gap-1 rounded-lg bg-[#174D49] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#123d39] disabled:bg-[#628785]"
                                                    >
                                                        <FiPlus size={14} /> Add
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Order Details & Summary Column */}
                    <div className="lg:col-span-5 space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4">
                            <h2 className="text-md font-bold text-slate-800">Order Summary</h2>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Patient Email</label>
                                <input
                                    type="email"
                                    placeholder="patient@example.com"
                                    value={patientEmail}
                                    onChange={(e) => setPatientEmail(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#174D49]"
                                />
                            </div>

                            <div className="divide-y divide-slate-100 max-h-[220px] overflow-y-auto pr-1">
                                {selectedItems.length === 0 ? (
                                    <p className="py-8 text-center text-xs text-slate-400">No items added to order yet.</p>
                                ) : (
                                    selectedItems.map(item => (
                                        <div key={item.itemId} className="py-3 space-y-2">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm font-semibold text-slate-800">{item.dispensedMedicineName}</span>
                                                <button onClick={() => handleRemoveItem(item.itemId)} className="text-rose-500 hover:text-rose-700">
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <label className="text-[10px] text-slate-500 block">Qty (Stock: {item.stockQuantity})</label>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        value={item.requestedQuantity}
                                                        onChange={(e) => handleQuantityChange(item.itemId, e.target.value)}
                                                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] text-slate-500 block">Unit Price (₹)</label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={item.unitPrice}
                                                        onChange={(e) => handlePriceChange(item.itemId, e.target.value)}
                                                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs outline-none"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="border-t border-slate-200 pt-3 flex justify-between items-center font-bold text-slate-900 text-sm">
                                <span>Total Amount:</span>
                                <span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(calculateTotal())}</span>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    disabled={isSaving || isCompleting}
                                    onClick={() => handleSubmitOrder(true)}
                                    className="flex-1 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                                >
                                    {isSaving ? "Saving..." : "Save as Draft"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CreatePharmacyOrderModal;