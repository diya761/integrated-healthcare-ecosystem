import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState } from 'react'
import { useForm } from 'react-hook-form';
import { IoMdClose } from 'react-icons/io';
import { addMedicineSchema } from '../../schemas/requestSchema';
import InputBox from '../ui/InputBox';
import Select from '../ui/Select';

function MedicineModal({
    mode,
    medicine,
    onClose,
    onSubmit,
    isSaving,
    errorMessage,
    dosageForms
}) {
    const isDelete = mode === "delete";
    const isAdd = mode === "add";

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(addMedicineSchema),
        defaultValues: medicine && {
            genericName: medicine.genericName || "",
            brandName: medicine.brandName || "",
            dosageForm: medicine.dosageForm || "",
            strength: medicine.strength || "",
            manufacturer: medicine.manufacturer || "",
            requiresPrescription: Boolean(medicine.requiresPrescription),
        }
    });

    
    const fieldClass =
        "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-md text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#36615b] focus:ring-4 focus:ring-[#36615b]/10";

    const labelClass = "mb-1.5 block text-md font-medium text-slate-700";


    const onMedicineSubmit = async (formData) => {
        event.preventDefault();

        const payload = {
            genericName: formData.genericName.trim(),
            brandName: formData.brandName.trim(),
            dosageForm: formData.dosageForm,
            strength: formData.strength.trim(),
            manufacturer: formData.manufacturer.trim(),
            requiresPrescription: formData.requiresPrescription,
        };

        if (!payload.genericName || !payload.strength || !payload.manufacturer) {
            console.error(
                "Generic name, strength, and manufacturer are required."
            );
            return;
        }

        await onSubmit(payload);
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isSaving) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="medicine-modal-title"
                className="my-auto flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex items-start justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
                    <div>
                        <h2
                            id="medicine-modal-title"
                            className="text-2xl font-bold text-slate-900"
                        >
                            {isDelete
                                ? "Delete Medicine"
                                : isAdd
                                    ? "Add New Medicine"
                                    : "Edit Medicine"}
                        </h2>
                        <p className="mt-1 text-md text-slate-500">
                            {isDelete
                                ? "Please confirm that you want to remove this medicine."
                                : isAdd
                                    ? "Add medicine details to the master catalogue."
                                    : "Update the details in the medicine catalogue."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        aria-label="Close dialog"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
                    >
                        <IoMdClose size={21} />
                    </button>
                </div>

                {isDelete ? (
                    <div className="space-y-5 p-5 sm:p-6">
                        <div className="rounded-xl border border-rose-100 bg-rose-50 p-4">
                            <p className="font-semibold text-rose-800">
                                {medicine?.genericName}
                                {medicine?.brandName ? ` (${medicine.brandName})` : ""}
                            </p>
                            <p className="mt-1 text-md text-rose-700">
                                {medicine?.strength} · {medicine?.dosageForm || "Form not specified"}
                            </p>
                            <p className="mt-2 text-md text-rose-700">
                                Deleting a medicine from the master catalogue may affect
                                other parts of your application. Confirm that your backend
                                permits this operation.
                            </p>
                        </div>

                        {errorMessage && (
                            <p role="alert" className="text-md text-rose-700">
                                {errorMessage}
                            </p>
                        )}

                        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isSaving}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-md font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => onSubmit()}
                                disabled={isSaving}
                                className="rounded-xl bg-rose-600 px-4 py-2.5 text-md font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSaving ? "Deleting..." : "Delete medicine"}
                            </button>
                        </div>
                    </div>
                ) : (
                    <form
                        onSubmit={handleSubmit(onMedicineSubmit)}
                        className="space-y-3 overflow-y-auto p-5 sm:p-6"
                    >
                        <div>
                            <InputBox
                                label="Generic Name"
                                placeholder="e.g. Amoxicillin"
                                required={true}
                                autoFocus
                                maxLength={150}
                                className={fieldClass}
                                error={errors.genericName?.message}
                                {...register('genericName')}
                            />
                        </div>

                        <div>
                            <InputBox
                                label="Brand Name"
                                placeholder="e.g. Amoxil"
                                maxLength={150}
                                className={fieldClass}
                                error={errors.brandName?.message}
                                {...register('brandName')}
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                            <div>
                                <InputBox
                                    label="Strength"
                                    placeholder="e.g. 500 mg"
                                    maxLength={100}
                                    className={fieldClass}
                                    required={true}
                                    error={errors.strength?.message}
                                    {...register('strength')}
                                />
                            </div>

                            <div>
                                <Select
                                    label='Dosage Form'
                                    placeholder='Select dosage form'
                                    options={dosageForms || []}
                                    error={errors.dosageForm?.message}
                                    {...register("dosageForm")}
                                />
                            </div>
                        </div>

                        <div>
                            <InputBox
                                label="Manufacturer"
                                placeholder="e.g. PharmaCorp Industries"
                                maxLength={200}
                                className={fieldClass}
                                required={true}
                                error={errors.manufacturer?.message}
                                {...register('manufacturer')}
                            />
                        </div>

                        <label className="flex cursor-pointer items-center gap-3 mt-5 rounded-xl border border-slate-200 py-2 px-4 transition hover:border-[#c8ded7] hover:bg-[#f7faf9]">
                            <input
                                type="checkbox"
                                className="mt-0.5 h-4 w-4 accent-[#174d49]"
                                error={errors.requiresPrescription?.message}
                                {...register('requiresPrescription')}
                            />
                            <span>
                                <span className="block text-md font-semibold text-slate-800">
                                    Prescription required
                                </span>
                            </span>
                        </label>

                        <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isSaving}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-md font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="rounded-xl bg-[#174d49] px-5 py-2.5 text-md font-semibold text-white shadow-sm transition hover:bg-[#123d39] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSaving
                                    ? "Saving..."
                                    : isAdd
                                        ? "Add medicine"
                                        : "Save changes"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default MedicineModal
