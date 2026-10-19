
import React, { useMemo, useState } from "react";
import {
    useViewAllMedicinesQuery,
    useAddMedicineMutation,
    useUpdateMedicineMutation,
    useDeleteMedicineMutation,
} from "../../services/medicineApi";

import { BsCapsulePill } from "react-icons/bs";
import { IoMdAdd, IoMdSearch, IoMdClose } from "react-icons/io";
import { FaPrescriptionBottleMedical } from "react-icons/fa6";
import { FiPackage } from "react-icons/fi";
import { RiPencilFill } from "react-icons/ri";
import { MdDelete } from "react-icons/md";
import { GoAlertFill } from "react-icons/go";
import { FaRegCheckCircle } from "react-icons/fa";
import MedicineModal from "./MedicineModal";


const dosageForms = [
    "Tablet",
    "Capsule",
    "Syrup",
    "Suspension",
    "Injection",
    "Cream",
    "Ointment",
    "Gel",
    "Drops",
    "Inhaler",
    "Powder",
    "Solution",
    "Other",
];

function MedicineSkeleton() {
    return (
        <div className="space-y-6">
            <div className="h-36 animate-pulse rounded-2xl bg-slate-100" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className="h-32 animate-pulse rounded-2xl bg-slate-100"
                    />
                ))}
            </div>

            <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
        </div>
    );
}

function ManageMedicine() {
    const {
        data: medicinesData,
        isLoading: medicineLoading,
        isError: isMedicineFetchError,
        refetch,
    } = useViewAllMedicinesQuery();

    const [addMedicine, { isLoading: isAdding }] = useAddMedicineMutation();
    const [updateMedicine, { isLoading: isUpdating }] =
        useUpdateMedicineMutation();
    const [deleteMedicine, { isLoading: isDeleting }] =
        useDeleteMedicineMutation();

    const [searchTerm, setSearchTerm] = useState("");
    const [dosageFilter, setDosageFilter] = useState("all");
    const [prescriptionFilter, setPrescriptionFilter] = useState("all");
    const [modalMode, setModalMode] = useState(null);
    const [selectedMedicine, setSelectedMedicine] = useState(null);
    const [actionError, setActionError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const medicines = Array.isArray(medicinesData)
        ? medicinesData
        : medicinesData?.medicines || [];

    const dosageFormOptions = useMemo(
        () =>
            [...new Set(medicines.map((medicine) => medicine.dosageForm).filter(Boolean))]
                .sort((a, b) => a.localeCompare(b)),
        [medicines]
    );

    const filteredMedicines = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        return medicines.filter((medicine) => {
            const matchesSearch = [
                medicine.genericName,
                medicine.brandName,
                medicine.manufacturer,
                medicine.strength,
                medicine.dosageForm,
            ].some((value) => value?.toLowerCase().includes(query));

            const matchesDosage =
                dosageFilter === "all" || medicine.dosageForm === dosageFilter;

            const matchesPrescription =
                prescriptionFilter === "all" ||
                (prescriptionFilter === "required" &&
                    medicine.requiresPrescription) ||
                (prescriptionFilter === "notRequired" &&
                    !medicine.requiresPrescription);

            return matchesSearch && matchesDosage && matchesPrescription;
        });
    }, [medicines, searchTerm, dosageFilter, prescriptionFilter]);

    const prescriptionCount = medicines.filter(
        (medicine) => medicine.requiresPrescription
    ).length;

    const openModal = (mode, medicine = null) => {
        setActionError("");
        setSuccessMessage("");
        setSelectedMedicine(medicine);
        setModalMode(mode);
    };

    const closeModal = () => {
        if (isAdding || isUpdating || isDeleting) return;

        setModalMode(null);
        setSelectedMedicine(null);
        setActionError("");
    };

    const handleModalSubmit = async (payload) => {
        setActionError("");
        setSuccessMessage("");

        try {
            if (modalMode === "add") {
                await addMedicine(payload).unwrap();
                setSuccessMessage("Medicine added successfully.");
            } else if (modalMode === "edit") {
                const data = {
                    medicineId: selectedMedicine.id,
                    ...payload,
                }
                console.log(data);

                await updateMedicine(data).unwrap();
                setSuccessMessage("Medicine updated successfully.");
            } else if (modalMode === "delete") {
                await deleteMedicine(selectedMedicine.id).unwrap();
                setSuccessMessage("Medicine deleted successfully.");
            }

            setModalMode(null);
            setSelectedMedicine(null);
        } catch (error) {
            setActionError(
                error?.data?.message ||
                error?.data?.error ||
                "The operation failed. Please try again."
            );
        }
    };

    const isSaving = isAdding || isUpdating || isDeleting;

    if (medicineLoading) {
        return (
            <div className="min-h-screen rounded-2xl bg-slate-50 p-4 sm:p-6 lg:p-6 m-3">
                <div className="mx-auto max-w-7xl">
                    <MedicineSkeleton />
                </div>
            </div>
        );
    }

    if (isMedicineFetchError) {
        return (
            <div className="min-h-screen rounded-2xl text-md p-5 sm:p-8">
                <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                        <GoAlertFill size={24} />
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-slate-900">
                        Unable to load medicines
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                        The medicine catalogue could not be retrieved.
                    </p>

                    <button
                        type="button"
                        onClick={refetch}
                        className="mt-5 rounded-xl bg-[#174d49] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123d39]"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen rounded-2xl bg-white p-4 sm:p-6 lg:p-6 m-3">
            <div className="mx-auto max-w-7xl space-y-6">
                {/* Header */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                Manage Medicines
                            </h1>

                            <p className="mt-1 max-w-2xl text-md text-slate-500">
                                Maintain medicine details, manage prescription requirements,
                                and keep your catalogue organized.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => openModal("add")}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#174d49] px-5 py-3 text-md font-semibold text-white shadow-sm transition hover:bg-[#123d39] focus:outline-none focus:ring-4 focus:ring-[#174d49]/20"
                        >
                            <IoMdAdd size={20} />
                            Add medicine
                        </button>
                    </div>

                    <div className="h-1 bg-gradient-to-r from-[#174d49] via-[#4c8a7d] to-[#dce9e6]" />
                </section>

                {successMessage && (
                    <div
                        role="status"
                        className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                    >
                        <span>{successMessage}</span>
                        <button
                            type="button"
                            onClick={() => setSuccessMessage("")}
                            aria-label="Dismiss success message"
                        >
                            <IoMdClose size={18} />
                        </button>
                    </div>
                )}

                {actionError && !modalMode && (
                    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                        {actionError}
                    </div>
                )}

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6">
                        <div>
                            <p className="text-sm text-slate-500">
                                Showing {filteredMedicines.length} of {medicines.length} medicines
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                            <div className="relative md:col-span-1">
                                <IoMdSearch
                                    size={20}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="search"
                                    value={searchTerm}
                                    onChange={(event) => setSearchTerm(event.target.value)}
                                    placeholder="Search name, brand, strength..."
                                    aria-label="Search medicines"
                                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#36615b] focus:ring-4 focus:ring-[#36615b]/10"
                                />
                            </div>

                            <select
                                value={dosageFilter}
                                onChange={(event) => setDosageFilter(event.target.value)}
                                aria-label="Filter by dosage form"
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-md text-slate-700 outline-none focus:border-[#36615b] focus:ring-4 focus:ring-[#36615b]/10"
                            >
                                <option value="all">All dosage forms</option>
                                {dosageFormOptions.map((form) => (
                                    <option key={form} value={form}>
                                        {form}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={prescriptionFilter}
                                onChange={(event) => setPrescriptionFilter(event.target.value)}
                                aria-label="Filter by prescription requirement"
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-md text-slate-700 outline-none focus:border-[#36615b] focus:ring-4 focus:ring-[#36615b]/10"
                            >
                                <option value="all">All Prescription Statuses</option>
                                <option value="required">Prescription Required</option>
                                <option value="notRequired">Not Required</option>
                            </select>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearchTerm("");
                                    setDosageFilter("all");
                                    setPrescriptionFilter("all");
                                }}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0d4a46] px-2 py-1 text-md font-semibold text-white shadow-sm transition hover:bg-[#123d39] focus:outline-none hover:ring-4 hover:ring-[#174d49]/20"
                            >
                                Clear filters
                            </button>
                        </div>
                    </div>

                    {filteredMedicines.length === 0 ? (
                        <div className="px-5 py-16 text-center sm:px-8">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f2ef] text-[#174d49]">
                                <BsCapsulePill size={24} />
                            </div>

                            <h3 className="mt-4 font-bold text-slate-900">
                                {medicines.length === 0
                                    ? "No medicines added yet"
                                    : "No matching medicines"}
                            </h3>

                            <p className="mx-auto mt-2 max-w-sm text-md text-slate-500">
                                {medicines.length === 0
                                    ? "Add a medicine to start building the catalogue."
                                    : "Try changing your search term or filters."}
                            </p>

                            {medicines.length === 0 ? (
                                <button
                                    type="button"
                                    onClick={() => openModal("add")}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#174d49] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123d39]"
                                >
                                    <IoMdAdd size={18} />
                                    Add first medicine
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchTerm("");
                                        setDosageFilter("all");
                                        setPrescriptionFilter("all");
                                    }}
                                    className="mt-4 text-md font-semibold text-[#174d49] hover:underline"
                                >
                                    Clear filters
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left px-6 mb-4">
                                <thead>
                                    <tr className="bg-slate-50 text-sm font-semibold uppercase tracking-wider text-slate-600">
                                        <th className="px-5 py-4">Medicine</th>
                                        <th className="px-5 py-4">Strength / form</th>
                                        <th className="px-5 py-4">Manufacturer</th>
                                        <th className="px-5 py-4">Prescription</th>
                                        <th className="px-5 py-4 text-center">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredMedicines.map((medicine) => (
                                        <tr
                                            key={medicine.id}
                                            className="transition hover:bg-slate-50/80"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f2ef] text-[#174d49]">
                                                        <BsCapsulePill size={18} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-900">
                                                            {medicine.genericName}
                                                        </p>
                                                        <p className="mt-1 text-md text-slate-500">
                                                            {medicine.brandName || "No brand name"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-md font-semibold text-slate-800">
                                                    {medicine.strength}
                                                </p>
                                                <p className="mt-1 text-md text-slate-500">
                                                    {medicine.dosageForm || "Form not specified"}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-md text-slate-600">
                                                {medicine.manufacturer}
                                            </td>

                                            <td className="px-5 py-4">
                                                {medicine.requiresPrescription ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1.5 text-sm font-semibold text-amber-800">
                                                        Required
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1.5 text-sm font-semibold text-emerald-800">
                                                        Not Required
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openModal("edit", medicine)}
                                                        aria-label={`Edit ${medicine.genericName}`}
                                                        title="Edit medicine"
                                                        className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-[#c8ded7] hover:bg-[#e8f2ef] hover:text-[#174d49]"
                                                    >
                                                        <RiPencilFill size={20} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => openModal("delete", medicine)}
                                                        aria-label={`Delete ${medicine.genericName}`}
                                                        title="Delete medicine"
                                                        className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                                    >
                                                        <MdDelete size={20} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>

            {modalMode && (
                <MedicineModal
                    key={`${modalMode}-${selectedMedicine?.id || "new"}`}
                    mode={modalMode}
                    medicine={selectedMedicine}
                    onClose={closeModal}
                    onSubmit={handleModalSubmit}
                    isSaving={isSaving}
                    errorMessage={actionError}
                    dosageForms={dosageForms}
                />
            )}
        </div>
    );
}

export default ManageMedicine;