
import React, { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
} from "react-icons/fi";
import { GiMedicines } from "react-icons/gi";
import { PiNotePencilBold } from "react-icons/pi";
import { useAddPrescriptionItemMutation, useLazyGetMedicineOptionsPrescriptionQuery, useRemovePrescriptionItemMutation, useViewPrescriptionQuery } from "../../services/prescriptionApi";
import { createPrescriptionItemSchema } from "../../schemas/requestSchema";
import { useViewAllMedicinesQuery } from "../../services/medicineApi";
import InputBox from "../ui/InputBox";
import MedicinePharmacyComparison from "./MedicinePharmacyComparison";
import { useCreatePrescriptionOrderMutation, useViewDraftOrderQuery } from "../../services/pharmacyOrder";
import { useSelector } from "react-redux";
import DraftPharmacyOrder from "./DraftPharmacyOrder";

const RECORDS_PER_PAGE = 5;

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

function Prescription({
    prescriptionId,
    appointmentStatus = "",
    patientMode = false
}) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionError, setActionError] = useState("");
    const [successMedicineMessage, setSuccessMedicineMessage] = useState("");
    const [cancellingItemId, setCancellingItemId] = useState(null);
    const [selectedPrescriptionId, setSelectedPrescriptionId] = useState(null);
    const [selectedMedicine, setSelectedMedicine] = useState(null);
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [viewDraftOrder, setViewDraftOrder] = useState(false);
    const [message, setMessage] = useState("");
    const [selectedPrescriptionItem, setSelectedPrescriptionItem] = useState(null);

    const { user } = useSelector(state => state.auth);
    const {
        data: prescription,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useViewPrescriptionQuery(prescriptionId, {
        skip: !prescriptionId,
    });


    const {
        data: orders,
        isLoading: orderLoading,
        isError: isOrderError,
        error: orderError,
        refetch: refetchOrder,
    } = useViewDraftOrderQuery(prescriptionId, {
        skip: !prescriptionId,
    });

    const {
        data: medicinesData,
        isLoading: medicineLoading,
        isError: isMedicineFetchError,
    } = useViewAllMedicinesQuery();

    const medicineOptions = (medicinesData && medicinesData.map(medicine => ({
        value: medicine.id,
        label: `${medicine.genericName} ${medicine.strength} ${medicine.dosageForm} (${medicine.brandName}) - ${medicine.manufacturer}`
    }))) || [];

    const [addItem, { isLoading: addingItem }] =
        useAddPrescriptionItemMutation();

    const [cancelItem, { isLoading: isCancelling, isSuccess: isCancelled }] = useRemovePrescriptionItemMutation();

    const [getOptions, { data: optionsData, isLoading: gettingOptions, isSuccess: optionsFetched }] = useLazyGetMedicineOptionsPrescriptionQuery();

    const [createPrescriptionOrder] = useCreatePrescriptionOrderMutation();

    const {
        register,
        handleSubmit,
        reset,
        control,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(createPrescriptionItemSchema),
        defaultValues: {
            medicineId: "",
            consumptionDosage: 1,
            frequency: 0,
            consumptionDuration: 0,
            durationUnit: "days",
            additionalDetails: ""
        },
    });

    const prescriptionItems = useMemo(
        () => prescription?.items ?? [],
        [prescription?.items]
    );

    const medicinesById = useMemo(
        () => new Map(medicinesData?.map((medicine) =>
            [
                medicine.id,
                medicine
            ])),
        [medicinesData]);

    const handlelMedicineChange = (e) => {
        const newMedicineId = e.target.value;

        setValue("medicineId", newMedicineId, {
            shouldDirty: true,
            shouldValidate: true
        });

        const medicine = medicinesById.get(newMedicineId);

        setSelectedMedicine(medicine);
    }

    const totalPages = Math.max(
        1,
        Math.ceil(prescriptionItems.length / RECORDS_PER_PAGE)
    );

    const currentItems = useMemo(() => {
        const startIndex = (currentPage - 1) * RECORDS_PER_PAGE;
        return prescriptionItems.slice(startIndex, startIndex + RECORDS_PER_PAGE);
    }, [prescriptionItems, currentPage]);


    useEffect(() => {
        setCurrentPage((page) => Math.min(page, totalPages));
    }, [totalPages]);

    useEffect(() => {
        if (!showAddForm) {
            reset({
                medicineId: "",
                consumptionDosage: 1,
                frequency: 0,
                consumptionDuration: 0,
                durationUnit: "days",
                additionalDetails: ""
            });
        }
    }, [showAddForm, reset]);

    const openAddForm = () => {
        setActionError("");
        setSuccessMedicineMessage("");
        setShowAddForm(true);
    };

    const closeAddForm = () => {
        setShowAddForm(false);
        setActionError("");
        reset({
            medicineId: "",
            consumptionDosage: 1,
            frequency: 0,
            consumptionDuration: 0,
            durationUnit: "days",
            additionalDetails: ""
        });
    };

    const onSubmit = async (formData) => {
        setActionError("");
        setSuccessMedicineMessage("");

        if (!prescriptionId) {
            setActionError("A valid prescription order is required.");
            return;
        }

        try {
            const payload = {
                ...formData,
                consumptionDosage: formData.consumptionDosage,
                prescriptionId: prescriptionId,
            };

            await addItem(payload).unwrap();

            closeAddForm();


            setCurrentPage(1);
            setSuccessMedicineMessage("Medicine added successfully.");
        } catch (err) {
            setActionError(
                err?.data?.message
            );
        }
    };

    const handleCancel = async (item) => {
        const itemId = item.itemId;

        if (!itemId) {
            setActionError("Unable to identify this prescription item.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to remove "${item.medicineName || "this medcine"}"?`
        );

        if (!confirmed) return;

        setActionError("");
        setSuccessMedicineMessage("");
        setCancellingItemId(itemId);

        try {
            await cancelItem(itemId).unwrap();
            setSuccessMedicineMessage("Prescription item removed successfully.");
        } catch (err) {
            setActionError(
                err?.data?.message
            );
        } finally {
            setCancellingItemId(null);
        }
    };

    const handleOrder = async (item, medicineId) => {
        try {
            setShowOrderModal(true);
            setViewDraftOrder(false);
            setSelectedPrescriptionItem(item);
            const result = await getOptions({ prescriptionItemId: item.itemId, medicineId }).unwrap();
        } catch (err) {
            console.error("Failed to fetch options:", err);
        }
    };

    const onClose = () => {
        setShowOrderModal(false);
        setViewDraftOrder(false);
        setMessage("");
    }

    const onSelectPharmacy = async (data) => {
        const payload = {
            prescriptionId: prescriptionId,
            patientId: user.userId,
            items: [
                {
                    pharmacyId: data.pharmacyId,
                    prescriptionItemId: data.prescriptionItemId,
                    dispensedMedicineId: data.inventoryItemId,
                    requestedQuantity: data.quantity,
                    unitPrice: data.unitPrice,
                    hasPrescription: true
                }
            ]
        }
        console.log(payload);

        try {
            await createPrescriptionOrder(payload).unwrap();

            setMessage(`Medicine added to cart from ${data.pharmacyName}.`)
        } catch (error) {
            console.error(error?.data?.message);

        }

    }

    if (!prescriptionId) {
        return (
            <section className="rounded-2xl border border-[#DCE9E6] bg-white p-6">
                <h2 className="font-semibold text-[#174D49]">
                    Prescription
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                    No prescription order is associated with this appointment.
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
                        <GiMedicines size={23} />
                    </div>

                    <div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <h2 className="text-xl font-bold text-[#174D49] sm:text-2xl">
                                {patientMode ? "Prescribed Medicines" : "Add Prescription Medicines"}
                            </h2>
                            {(patientMode && orders) && (
                                <button
                                    type="button"
                                    onClick={() => setViewDraftOrder(true)}
                                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold uppercase shadow-md tracking-wider transition-all duration-200 cursor-pointer active:scale-95 transform bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 hover:shadow-md"
                                >
                                    <PiNotePencilBold size={20} className="text-green-900" />
                                    <span>View Cart</span>

                                    {orders?.length > 0 && (
                                        <span className="ml-1 inline-flex items-center justify-center rounded-full bg-green-900 px-1.5 py-1 text-[12px] font-bold leading-none text-white">
                                            {orders.reduce((total, order) => total + (order?.items?.length || 0), 0)}
                                        </span>
                                    )}
                                </button>
                            )}
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                            Medicines prescribed by this consultation.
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
                    {(!patientMode && appointmentStatus != 'COMPLETED') &&
                        <button
                            type="button"
                            onClick={showAddForm ? closeAddForm : openAddForm}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56]"
                        >
                            {showAddForm ? <FiX size={17} /> : <FiPlus size={17} />}
                            {showAddForm ? "Close Form" : "Add Medicine"}
                        </button>}
                </div>
            </header>

            {/* Feedback messages */}
            {successMedicineMessage && (
                <div
                    className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
                >
                    <FiCheckCircle className="mt-0.5 shrink-0" size={17} />
                    <span>{successMedicineMessage}</span>
                    <button
                        type="button"
                        onClick={() => setSuccessMedicineMessage("")}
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
                        onClick={() => setActionError("")}
                        className="ml-auto"
                    >
                        <FiX size={16} />
                    </button>
                </div>
            )}

            {/* Add medicine form */}
            {showAddForm && (
                <div className="rounded-2xl border border-[#DCE9E6] bg-[#F8FAF9] p-4 sm:p-6">
                    <div className="mb-5">
                        <h3 className="font-bold text-xl text-[#174D49]">
                            Add Medicine
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                            Select a medicine and enter prescription details.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="space-y-3"
                    >
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div className="min-w-0">
                                <Select
                                    label="Medicine"
                                    placeholder="Select a medicine"
                                    options={medicineOptions}
                                    error={errors.medicineId?.message}
                                    required
                                    disabled={addingItem || medicineOptions.length === 0}
                                    {...register("medicineId", { onChange: handlelMedicineChange })}
                                />
                            </div>

                            <div className="min-w-0">
                                <InputBox
                                    label={selectedMedicine ? `Amount per Dose (${selectedMedicine.dosageForm}s)` : "Dosage Amount"}
                                    type="number"
                                    min={0}
                                    className={`w-full rounded-xl border
                                    bg-white px-4 py-2.5
                                    text-md 
                                    outline-none
                                    transition-all duration-200
                                    placeholder:text-[#a2b7b5]
                                    ${errors.consumptionDosage?.message
                                            ? "border-red-300 focus:border-red-400 focus:ring-4 focus:ring-red-50"
                                            : "border-[#dce9e6] focus:border-[#1a6a56] focus:ring-4 focus:ring-[#e5f6f1]"
                                        }
                                    `}
                                    placeholder="e.g. 1"
                                    required={true}
                                    error={errors.consumptionDosage?.message}
                                    {...register('consumptionDosage')}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {/* Frequency Input Field */}
                            <div className="min-w-0">
                                <InputBox
                                    label="Frequency (Per Day)"
                                    type="number"
                                    min={0}
                                    className={`w-full rounded-xl border bg-white px-4 py-2.5 text-md outline-none transition-all duration-200 placeholder:text-[#a2b7b5] ${errors.frequency?.message
                                        ? "border-red-300 focus:border-red-400 focus:ring-4 focus:ring-red-50"
                                        : "border-[#dce9e6] focus:border-[#1a6a56] focus:ring-4 focus:ring-[#e5f6f1]"
                                        } `}
                                    placeholder="e.g. 2"
                                    required={true}
                                    error={errors.frequency?.message}
                                    {...register('frequency')}
                                />
                            </div>




                            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">

                                <div className="min-w-0">
                                    <InputBox
                                        label="Consumption Duration"
                                        type="number"
                                        min={0}
                                        className={`w-full rounded-xl border
                                    bg-white px-4 py-2.5
                                    text-md 
                                    outline-none
                                    transition-all duration-200
                                    placeholder:text-[#a2b7b5]
                                    ${errors.consumptionDuration?.message
                                                ? "border-red-300 focus:border-red-400 focus:ring-4 focus:ring-red-50"
                                                : "border-[#dce9e6] focus:border-[#1a6a56] focus:ring-4 focus:ring-[#e5f6f1]"
                                            }
                                    `}
                                        placeholder="e.g. 3"
                                        required={true}
                                        error={errors.consumptionDuration?.message}
                                        {...register('consumptionDuration')}
                                    />
                                </div>


                                <div className="min-w-0">
                                    <Select
                                        label="Duration Unit"
                                        placeholder="Select duration"
                                        options={[
                                            { value: "days", label: "Days" },
                                            { value: "weeks", label: "Weeks" },
                                            { value: "months", label: "Months" },
                                            { value: "years", label: "Years" }
                                        ]}
                                        error={errors.durationUnit?.message}
                                        required={true}
                                        {...register("durationUnit")}
                                    />
                                </div>
                            </div>

                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-1">
                            <div className="min-w-0">
                                <InputBox
                                    label="Additional Details"
                                    className={`w-full rounded-xl border
                                    bg-white px-4 py-2.5
                                    text-md 
                                    outline-none
                                    transition-all duration-200
                                    placeholder:text-[#a2b7b5]
                                    ${errors.additionalDetails?.message
                                            ? "border-red-300 focus:border-red-400 focus:ring-4 focus:ring-red-50"
                                            : "border-[#dce9e6] focus:border-[#1a6a56] focus:ring-4 focus:ring-[#e5f6f1]"
                                        }
                                    `}
                                    placeholder="Instructions for patient or pharmacist...."
                                    error={errors.additionalDetails?.message}
                                    {...register('additionalDetails')}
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
                                    medicineOptions.length === 0
                                }
                                className="rounded-xl bg-[#174D49] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {addingItem || isSubmitting
                                    ? "Adding Medicine..."
                                    : "Add Medicine"}
                            </button>
                        </div>
                    </form>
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
                        Loading prescription order...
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
                        Unable to load prescription order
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

                    {prescriptionItems.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[#C9DCD7] bg-[#F8FAF9] px-5 py-12 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9E6] text-[#174D49]">
                                <GiMedicines size={26} />
                            </div>
                            <h3 className="mt-4 font-semibold text-slate-800">
                                No prescription medicines yet
                            </h3>
                            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                                {patientMode ? "Your prescribed medicines will appear here." : "Add an medicine to associate it with this prescription order."}
                            </p>
                            {!patientMode && !showAddForm && (
                                <button
                                    type="button"
                                    onClick={openAddForm}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#174D49] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A6A56]"
                                >
                                    <FiPlus size={16} />
                                    Add first medicine
                                </button>
                            )}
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
                                            <th scope="col" className="w-40 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                Medicine
                                            </th>
                                            <th scope="col" className="w-30 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                Dosage
                                            </th>
                                            <th scope="col" className="w-40 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                Frequency
                                            </th>
                                            <th scope="col" className="w-40 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                Duration
                                            </th>
                                            <th scope="col" className="w-50 px-2 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                Additional Info
                                            </th>
                                            <th scope="col" className="w-36 px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-[#174D49]">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#E8F0EE]">
                                        {currentItems.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="px-5 py-12 text-center">
                                                    <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                                                        <GiMedicines size={32} className="stroke-[1.5] text-[#174D49]/60" />
                                                        <p className="text-sm font-medium text-slate-600">No medicines added</p>
                                                        <p className="text-xs text-slate-400">Items assigned to this order will display here.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            currentItems.map((item, index) => {
                                                const itemId = item.itemId;

                                                return (
                                                    <tr
                                                        key={itemId ?? `${item.medicineName || 'medicine'}-${index}`}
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
                                                                    <GiMedicines size={18} />
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <p className="truncate text-md font-semibold text-slate-800">
                                                                        {item.medicineName || "Unnamed medicine"}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="px-5 py-4 vertical-middle">
                                                            {item.consumptionDosage}
                                                        </td>
                                                        <td className="px-5 py-4 vertical-middle">
                                                            {item.frequency}
                                                        </td>
                                                        <td className="px-5 py-4 vertical-middle">
                                                            {item.consumptionDuration}
                                                        </td>
                                                        <td className="px-2 py-4 vertical-middle">
                                                            {item.additionalDetails}
                                                        </td>
                                                        {/* Dynamic Action Column */}
                                                        <td className="px-5 py-4 text-right">
                                                            {patientMode ?
                                                                <button
                                                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-1.5 text-md font-semibold text-[#174D49] shadow-sm border border-neutral-100 transition-all duration-200 hover:bg-[#174D49] hover:text-white active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                                                                    onClick={() => handleOrder(item, item.medicineId)}
                                                                >
                                                                    Order
                                                                </button>

                                                                :
                                                                <>
                                                                    {appointmentStatus != 'COMPLETED' ? (<button
                                                                        type="button"
                                                                        onClick={() => handleCancel(item)}
                                                                        disabled={
                                                                            !itemId ||
                                                                            isCancelling ||
                                                                            cancellingItemId !== null
                                                                        }
                                                                        title={
                                                                            isCancelled
                                                                                ? "Remove medicine"
                                                                                : "Medicine already removed"
                                                                        }
                                                                        className="inline-flex items-center justify-center gap-1.5 shadow-sm rounded-lg border border-red-100 px-2.5 py-1.5 text-sm font-medium text-red-800 transition hover:bg-red-50 hover:border-red-200 disabled:cursor-not-allowed disabled:opacity-40"
                                                                    >
                                                                        <FiTrash2 size={13} className={isCancelling ? "animate-spin" : ""} />
                                                                    </button>) : (
                                                                        <button
                                                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-1.5 text-sm font-semibold text-[#174D49] shadow-xs border border-neutral-100"
                                                                    >
                                                                        Saved
                                                                    </button>)}
                                                                </>
                                                            }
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
            {((patientMode && optionsData) && showOrderModal) &&
                <MedicinePharmacyComparison
                    onClose={onClose}
                    recommendedQuantity={selectedPrescriptionItem.recommendedQuantity}
                    optionData={optionsData}
                    onSelectPharmacy={onSelectPharmacy}
                    message={message}
                    setMessage={setMessage}
                />}

            {viewDraftOrder &&
                <DraftPharmacyOrder orders={orders} onClose={onClose} />}

        </section>
    );
}

export default Prescription;