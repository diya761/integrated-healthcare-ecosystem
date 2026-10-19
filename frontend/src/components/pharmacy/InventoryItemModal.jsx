import React, { useMemo, useState } from 'react'
import {
    IoMdAdd,
    IoMdClose,
} from "react-icons/io";
import { useViewAllMedicinesQuery } from '../../services/medicineApi';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addInventoryItem } from '../../schemas/requestSchema';
import Select from '../ui/Select';
import InputBox from '../ui/InputBox';
import { data } from 'react-router-dom';


function InventoryItemModal({
    mode,
    item,
    pharmacyName,
    onClose,
    onSubmit,
}) {
    const isAdd = mode === "add";
    const isDelete = mode === "delete";

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(addInventoryItem),
        defaultValues: ({
            medicineId: item?.medicineId || "",
            stockQuantity: item?.stockQuantity ?? "",
            restockIndicatorLevel: item?.restockIndicatorLevel ?? "",
            unitPrice: item?.unitPrice ?? "",
            shelfLocation: item?.shelfLocation || "",
            lastRestockedDate: item?.lastRestockedDate
                ? String(item.lastRestockedDate).slice(0, 10)
                : new Date().toISOString().slice(0, 10),
        })
    });

    const {
        data: medicines,
        isLoading: medicineLoading,
        isError: isMedicineFetchError,
        refetch,
    } = useViewAllMedicinesQuery();


    const medicineOptions = useMemo(() => {
        if (!medicines) return [];

        return medicines.map(medicine => ({
            value: medicine.id,
            label: `${medicine.genericName} ${medicine.strength} ${medicine.dosageForm} (${medicine.brandName}) - ${medicine.manufacturer}`
        }));
    }, [medicines]);

    const handleItemSubmit = (formData) => {
        event.preventDefault();
        
        const data = {
            ...formData,
            stockQuantity: Number(formData.stockQuantity),
            restockIndicatorLevel: Number(formData.restockIndicatorLevel),
            unitPrice: Number(formData.unitPrice),
            pharmacyName,
        };

        onSubmit(data);
    };

    const onInvalid = (error) => {
        console.log(error);
        
    }

    const fieldClass =
        "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-md text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#36615b] focus:ring-4 focus:ring-[#36615b]/10";

    const labelClass = "mb-1.5 block text-md font-medium text-slate-700";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-6 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="inventory-modal-title"
                className="my-auto flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex items-start justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
                    <div>
                        <h2
                            id="inventory-modal-title"
                            className="text-2xl font-bold text-slate-900"
                        >
                            {isDelete
                                ? "Delete inventory item"
                                : isAdd
                                    ? "Add Inventory Item"
                                    : "Edit Inventory Item"}
                        </h2>

                        <p className="mt-2 text-md text-slate-500">
                            {isDelete
                                ? "This action may permanently remove this item."
                                : `${isAdd ? "Add a new item to" : "Update stock details for"} ${pharmacyName}.`}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                    >
                        <IoMdClose size={21} />
                    </button>
                </div>

                {isDelete ? (
                    <div className="space-y-5 p-5 sm:p-6">
                        <div className="rounded-xl border border-rose-100 bg-rose-50 p-4">
                            <p className="font-semibold text-rose-800">
                                {item?.medicineName}
                            </p>
                            <p className="mt-1 text-md text-rose-700">
                                Please confirm that you want to delete this inventory item.
                            </p>
                        </div>

                        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-md font-semibold text-slate-700 transition hover:bg-gray-100"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={() => onSubmit(item)}
                                className="rounded-xl bg-rose-600 px-4 py-2.5 text-md font-semibold text-white transition hover:bg-rose-700"
                            >
                                Delete item
                            </button>
                        </div>
                    </div>
                ) : (
                    <form
                        onSubmit={handleSubmit(handleItemSubmit, onInvalid)}
                        className="space-y-5 overflow-y-auto p-5 sm:p-6"
                    >
                        <div>
                            <Select
                                label='Medicine name'
                                placeholder='Select medicine'
                                required={true}
                                options={medicineOptions}
                                error={errors.medicineId?.message}
                                {...register("medicineId")}
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <InputBox
                                    label="Stock Quantity"
                                    type="number"
                                    min="0"
                                    step="1"
                                    className={fieldClass}
                                    placeholder="e.g. 150"
                                    required={true}
                                    error={errors.stockQuantity?.message}
                                    {...register('stockQuantity')}
                                />
                            </div>

                            <div>
                                <InputBox
                                    label='Low-stock threshold'
                                    type="number"
                                    min="0"
                                    step="1"
                                    className={fieldClass}
                                    placeholder="e.g. 20"
                                    error={errors.restockIndicatorLevel?.message}
                                    {...register('restockIndicatorLevel')}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <InputBox
                                    label='Unit price (₹)'
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    className={fieldClass}
                                    placeholder="0.00"
                                    required={true}
                                    error={errors.unitPrice?.message}
                                    {...register('unitPrice')}
                                />
                                <label className={labelClass} htmlFor="unitPrice">
                                    Unit price (₹) <span className="text-rose-600">*</span>
                                </label>
                            </div>

                            <div>
                                <InputBox
                                    label='Shelf Location'
                                    className={fieldClass}
                                    placeholder="e.g. Aisle 2, Shelf B"
                                    error={errors.shelfLocation?.message}
                                    {...register('shelfLocation')}
                                />
                            </div>
                        </div>

                        <div>
                            <InputBox
                                label='Initial / Last restocked date'
                                type="date"
                                className={fieldClass}
                                max={new Date().toISOString().split('T')[0]}
                                error={errors.lastRestockedDate?.message}
                                {...register('lastRestockedDate')}
                            />
                        </div>

                        <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-md font-semibold text-slate-700 transition hover:bg-gray-100"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174d49] px-5 py-2.5 text-md font-semibold text-white shadow-sm transition hover:bg-[#123d39]"
                            >
                                <IoMdAdd size={18} />
                                {isAdd ? "Add to inventory" : "Save changes"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
export default InventoryItemModal
