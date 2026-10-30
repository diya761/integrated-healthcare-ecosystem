import React, { useMemo, useState } from 'react';
import {
    FiSearch,
    FiX,
    FiShoppingCart,
    FiPackage,
    FiChevronRight,
    FiAlertCircle,
    FiRefreshCw
} from 'react-icons/fi';
import { useSelector } from 'react-redux';
import { useViewAllMedicinesQuery } from '../../services/medicineApi';
import { useCreatePatientPharmacyOrderMutation } from '../../services/pharmacyOrder';
import { useLazyGetMedicineOptionsQuery } from '../../services/prescriptionApi';
import MedicinePharmacyComparison from '../appointment/MedicinePharmacyComparison';

function MedicineOrderModal({ onClose, onOrderUpdated }) {
    const { user } = useSelector((state) => state.auth);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMedicine, setSelectedMedicine] = useState(null);
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const {
        data: medicinesData,
        isLoading: medicineLoading,
        isError: isMedicineFetchError,
        refetch: refetchMedicines
    } = useViewAllMedicinesQuery();

    const [
        getOptions,
        {
            data: optionsData,
            isFetching: gettingOptions,
            isError: isOptionsError
        }
    ] = useLazyGetMedicineOptionsQuery();

    const [
        createPatientPharmacyOrder,
        { isLoading: addingToCart }
    ] = useCreatePatientPharmacyOrderMutation();

    const medicines = Array.isArray(medicinesData)
        ? medicinesData
        : [];

    const filteredMedicines = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        if (!search) return medicines;

        return medicines.filter((medicine) => {
            const searchableFields = [
                medicine.brandName,
                medicine.genericName,
                medicine.strength,
                medicine.dosageForm,
                medicine.manufacturer
            ];

            return searchableFields.some((value) =>
                String(value || '').toLowerCase().includes(search)
            );
        });
    }, [medicines, searchTerm]);

    const handleSelectMedicine = async (medicine) => {
        setSelectedMedicine(medicine);
        setMessage('');
        setErrorMessage('');
        setShowOrderModal(false);

        try {
            const options = await getOptions(medicine.id).unwrap();

            if (!options) {
                setErrorMessage('No pharmacy options were returned for this medicine.');
                return;
            }

            setShowOrderModal(true);
        } catch (error) {
            console.error('Failed to fetch pharmacy options:', error);

            setErrorMessage(
                error?.data?.message ||
                'Unable to fetch pharmacy options. Please try again.'
            );
        }
    };

    const handleAddToCart = async (data) => {
        setMessage('');
        setErrorMessage('');

        if (!user?.userId) {
            setErrorMessage('Please log in to order medicines.');
            return;
        }

        const payload = {
            prescriptionId: null,
            patientId: user.userId,
            items: [
                {
                    pharmacyId: data.pharmacyId,
                    prescriptionItemId: null,
                    dispensedMedicineId: data.inventoryItemId,
                    requestedQuantity: data.quantity,
                    unitPrice: data.unitPrice,
                    hasPrescription: data.hasPrescription
                }
            ]
        };

        try {
            await createPatientPharmacyOrder(payload).unwrap();

            setMessage(
                `${data.dispensedMedicineName ||
                selectedMedicine?.brandName ||
                selectedMedicine?.genericName ||
                'Medicine'} added to your cart from ${data.pharmacyName}.`
            );

            onOrderUpdated?.();
        } catch (error) {
            console.error('Failed to add medicine to cart:', error);

            setErrorMessage(
                error?.data?.message ||
                'Unable to add this medicine to your cart. Please try again.'
            );
        }
    };

    const closeComparison = () => {
        setShowOrderModal(false);
        setSelectedMedicine(null);
        setMessage('');
        setErrorMessage('');
    };

    return (
        <>
        <div className="fixed inset-0 z-90 flex items-center justify-center p-3 sm:p-6">
            <button
                type="button"
                aria-label="Close pharmacy comparison"
                onClick={onClose}
                className="absolute inset-0 h-full w-full cursor-default bg-slate-950/50 backdrop-blur-sm"
            />

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="pharmacy-modal-title"
                className="relative flex max-h-[85vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-2xl"
            >
                    <div className="flex items-center justify-between border-b border-[#DCE9E6] px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                                <FiShoppingCart size={21} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-[#174D49] sm:text-xl">
                                    Order Medicines
                                </h2>

                                <p className="mt-0.5 text-sm text-gray-500">
                                    Find medicines and compare pharmacy prices.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close medicine selection"
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                        >
                            <FiX size={21} />
                        </button>
                    </div>

                    <div className="border-b border-[#E8EFED] bg-[#FBFDFC] px-5 py-4 sm:px-6">
                        <div className="relative">
                            <FiSearch
                                size={19}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                placeholder="Search by medicine, brand, strength or manufacturer..."
                                className="w-full rounded-xl border border-[#DCE9E6] bg-white py-3 pl-11 pr-10 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                            />

                            {searchTerm && (
                                <button
                                    type="button"
                                    onClick={() => setSearchTerm('')}
                                    aria-label="Clear search"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                                >
                                    <FiX size={17} />
                                </button>
                            )}
                        </div>

                        <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                            <span>
                                {filteredMedicines.length} medicines found
                            </span>

                            <span className="hidden sm:inline">
                                Select a medicine to compare available pharmacies.
                            </span>
                        </div>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                        {message && (
                            <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                                <FiShoppingCart className="mt-0.5 shrink-0" size={17} />
                                <p>{message}</p>
                            </div>
                        )}

                        {errorMessage && (
                            <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                <div className="flex items-start gap-2">
                                    <FiAlertCircle className="mt-0.5 shrink-0" size={17} />
                                    <p>{errorMessage}</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setErrorMessage('')}
                                    aria-label="Dismiss error"
                                    className="shrink-0 rounded p-1 hover:bg-red-100"
                                >
                                    <FiX size={16} />
                                </button>
                            </div>
                        )}

                        {medicineLoading ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#DCE9E6] border-t-[#174D49]" />

                                <p className="mt-4 text-sm text-gray-500">
                                    Loading medicines...
                                </p>
                            </div>
                        ) : isMedicineFetchError ? (
                            <div className="flex flex-col items-center py-14 text-center">
                                <FiAlertCircle size={34} className="text-red-500" />

                                <h3 className="mt-3 font-semibold text-gray-800">
                                    Unable to load medicines
                                </h3>

                                <p className="mt-1 text-sm text-gray-500">
                                    Please try again.
                                </p>

                                <button
                                    type="button"
                                    onClick={refetchMedicines}
                                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1A6A56]"
                                >
                                    <FiRefreshCw size={15} />
                                    Retry
                                </button>
                            </div>
                        ) : filteredMedicines.length === 0 ? (
                            <div className="flex flex-col items-center py-14 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F8F7] text-[#174D49]">
                                    <FiSearch size={25} />
                                </div>

                                <h3 className="mt-4 font-semibold text-gray-800">
                                    No medicines found
                                </h3>

                                <p className="mt-1 text-sm text-gray-500">
                                    Try searching with a different medicine or brand name.
                                </p>

                                {searchTerm && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchTerm('')}
                                        className="mt-4 text-sm font-semibold text-[#174D49] hover:underline"
                                    >
                                        Clear search
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                {filteredMedicines.map((medicine) => (
                                    <div
                                        key={medicine.id}
                                        className="flex flex-col justify-between rounded-xl border border-[#DCE9E6] bg-white p-4 transition hover:border-[#A9CEC0] hover:shadow-sm"
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                                                <FiPackage size={21} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <h3 className="break-words font-semibold text-gray-800">
                                                    {medicine.brandName ||
                                                        medicine.genericName ||
                                                        'Unnamed Medicine'}
                                                </h3>

                                                {medicine.genericName &&
                                                    medicine.brandName && (
                                                        <p className="mt-1 text-sm text-gray-500">
                                                            {medicine.genericName}
                                                        </p>
                                                    )}

                                                <div className="mt-2 flex flex-wrap gap-1.5">
                                                    {medicine.strength && (
                                                        <span className="rounded-md bg-[#F5F8F7] px-2 py-1 text-xs font-medium text-gray-600">
                                                            {medicine.strength}
                                                        </span>
                                                    )}

                                                    {medicine.dosageForm && (
                                                        <span className="rounded-md bg-[#F5F8F7] px-2 py-1 text-xs font-medium text-gray-600">
                                                            {medicine.dosageForm}
                                                        </span>
                                                    )}
                                                </div>

                                                {medicine.manufacturer && (
                                                    <p className="mt-2 text-xs text-gray-400">
                                                        By {medicine.manufacturer}
                                                    </p>
                                                )}

                                                {medicine.requiresPrescription && (
                                                    <p className="mt-2 text-xs font-medium text-amber-700">
                                                        Prescription required
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={gettingOptions || addingToCart}
                                            onClick={() => handleSelectMedicine(medicine)}
                                            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#174D49] px-4 py-2.5 text-sm font-semibold text-[#174D49] transition hover:bg-[#174D49] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {gettingOptions &&
                                                selectedMedicine?.id === medicine.id ? (
                                                <>
                                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                                    Finding Pharmacies...
                                                </>
                                            ) : (
                                                <>
                                                    Order Medicine
                                                    <FiChevronRight size={17} />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-[#DCE9E6] bg-[#FBFDFC] px-5 py-3.5 sm:px-6">
                        <p className="hidden text-xs text-gray-500 sm:block">
                            Compare prices and availability before adding medicines to your cart.
                        </p>

                        <button
                            type="button"
                            onClick={onClose}
                            className="ml-auto rounded-lg border border-[#DCE9E6] px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>

            {showOrderModal && optionsData && (
                <MedicinePharmacyComparison
                    onClose={closeComparison}
                    recommendedQuantity={1}
                    optionData={optionsData}
                    onSelectPharmacy={handleAddToCart}
                    message={message}
                    setMessage={setMessage}
                />
            )}

            {gettingOptions && selectedMedicine && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/20 p-4">
                    <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-4 shadow-xl">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#DCE9E6] border-t-[#174D49]" />
                        <p className="text-sm font-medium text-gray-700">
                            Finding available pharmacies...
                        </p>
                    </div>
                </div>
            )}

            {isOptionsError && !gettingOptions && !showOrderModal && (
                <div className="sr-only" role="status">
                    Unable to load pharmacy options.
                </div>
            )}
        </>
    );
}

export default MedicineOrderModal;