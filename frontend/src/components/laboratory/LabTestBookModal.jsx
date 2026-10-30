import React, { useMemo, useState } from 'react';
import {
    FiSearch,
    FiX,
    FiActivity,
    FiMapPin,
    FiPhone,
    FiMail,
    FiShoppingCart,
    FiPlus,
    FiAlertCircle,
    FiRefreshCw
} from 'react-icons/fi';
import { useSelector } from 'react-redux';
import { useGetAllTestsQuery } from '../../services/laboratoryApi';
import { useCreateLabOrderMutation } from '../../services/labOrderApi';

const formatAmount = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);

function LabTestBookModal({ onClose, onOrderUpdated }) {
    const { user } = useSelector((state) => state.auth);

    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [addingTestId, setAddingTestId] = useState(null);

    const {
        data: tests,
        isLoading: isTestsLoading,
        isFetching: isTestsFetching,
        isError: isTestsError,
        error: testsError,
        refetch: refetchTests
    } = useGetAllTestsQuery();

    const [
        createLabOrder,
        { isLoading: addingToCart }
    ] = useCreateLabOrderMutation();

    const availableTests = Array.isArray(tests) ? tests : [];

    const filteredTests = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        if (!search) return availableTests;

        return availableTests.filter((test) => {
            const address = test.hospitalAddress || {};

            const searchableValues = [
                test.name,
                test.description,
                test.labName,
                test.hospitalName,
                test.hospitalContact,
                test.hospitalEmail,
                address.addressLine,
                address.city,
                address.state,
                address.country,
                address.pinCode
            ];

            return searchableValues.some((value) =>
                String(value || '').toLowerCase().includes(search)
            );
        });
    }, [availableTests, searchTerm]);

    const handleAddToCart = async (test) => {
        setMessage('');
        setErrorMessage('');

        if (!user?.userId || !user?.userEmail) {
            setErrorMessage(
                'Your account details are unavailable. Please log in again.'
            );
            return;
        }

        setAddingTestId(test.labTestId);

        const payload = {
            patientEmail: user.userEmail,
            additionalDetails: {},
            orderItemsRequest: [
                {
                    labTestId: test.labTestId
                }
            ]
        };

        try {
            await createLabOrder(payload).unwrap();

            setMessage(
                `${test.name} has been added to your pending lab order.`
            );

            onOrderUpdated?.();
        } catch (error) {
            console.error('Failed to add lab test:', error);

            setErrorMessage(
                error?.data?.message ||
                'Unable to add this test to your cart. Please try again.'
            );
        } finally {
            setAddingTestId(null);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-3 sm:p-5"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose?.();
                }
            }}
        >
            <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

                <div className="flex items-center justify-between border-b border-[#DCE9E6] px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                            <FiActivity size={22} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-[#174D49] sm:text-xl">
                                Book a Lab Test
                            </h2>

                            <p className="mt-0.5 text-sm text-gray-500">
                                Find tests offered by hospitals and laboratories.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close lab test selection"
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
                            placeholder="Search tests, hospitals, labs or locations..."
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

                    <p className="mt-3 text-xs text-gray-500">
                        {filteredTests.length} {filteredTests.length === 1 ? 'test' : 'tests'} available
                    </p>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                    {message && (
                        <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                            <FiShoppingCart size={17} className="mt-0.5 shrink-0" />
                            <p>{message}</p>
                        </div>
                    )}

                    {errorMessage && (
                        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            <FiAlertCircle size={17} className="mt-0.5 shrink-0" />
                            <p>{errorMessage}</p>
                        </div>
                    )}

                    {isTestsLoading ? (
                        <div className="flex flex-col items-center justify-center py-16">
                            <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#DCE9E6] border-t-[#174D49]" />
                            <p className="mt-4 text-sm text-gray-500">
                                Loading available lab tests...
                            </p>
                        </div>
                    ) : isTestsError ? (
                        <div className="flex flex-col items-center py-14 text-center">
                            <FiAlertCircle size={34} className="text-red-500" />

                            <h3 className="mt-3 font-semibold text-gray-800">
                                Unable to load lab tests
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                {testsError?.data?.message ||
                                    'Please try again.'}
                            </p>

                            <button
                                type="button"
                                onClick={refetchTests}
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1A6A56]"
                            >
                                <FiRefreshCw size={15} />
                                Retry
                            </button>
                        </div>
                    ) : filteredTests.length === 0 ? (
                        <div className="flex flex-col items-center py-14 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F8F7] text-[#174D49]">
                                <FiSearch size={25} />
                            </div>

                            <h3 className="mt-4 font-semibold text-gray-800">
                                No lab tests found
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Try searching with a different name or location.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                            {filteredTests.map((test) => {
                                const address = test.hospitalAddress || {};

                                const fullAddress = [
                                    address.addressLine,
                                    address.city,
                                    address.state,
                                    address.pinCode,
                                    address.country
                                ].filter(Boolean).join(', ');

                                const isAdding =
                                    addingToCart &&
                                    addingTestId === test.labTestId;

                                return (
                                    <article
                                        key={test.labTestId}
                                        className="flex flex-col rounded-xl border border-[#DCE9E6] bg-white p-4 transition hover:border-[#A9CEC0] hover:shadow-sm"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-start gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                                                    <FiActivity size={21} />
                                                </div>

                                                <div className="min-w-0">
                                                    <h3 className="font-semibold text-gray-800">
                                                        {test.name || 'Lab Test'}
                                                    </h3>

                                                    <p className="mt-1 text-sm text-gray-500">
                                                        {test.labName || 'Laboratory'}
                                                    </p>
                                                </div>
                                            </div>

                                            <p className="shrink-0 text-base font-bold text-[#174D49]">
                                                {formatAmount(test.price)}
                                            </p>
                                        </div>

                                        {test.description && (
                                            <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600">
                                                {test.description}
                                            </p>
                                        )}

                                        <div className="mt-4 space-y-2 border-t border-[#E8EFED] pt-3">
                                            <p className="flex items-start gap-2 text-sm font-medium text-gray-700">
                                                <FiMapPin
                                                    size={16}
                                                    className="mt-0.5 shrink-0 text-[#174D49]"
                                                />
                                                <span>
                                                    {test.hospitalName || 'Hospital not specified'}
                                                    {fullAddress && (
                                                        <span className="mt-1 block text-xs font-normal leading-5 text-gray-500">
                                                            {fullAddress}
                                                        </span>
                                                    )}
                                                </span>
                                            </p>

                                            {test.hospitalContact && (
                                                <p className="flex items-center gap-2 text-xs text-gray-500">
                                                    <FiPhone
                                                        size={14}
                                                        className="shrink-0 text-[#174D49]"
                                                    />
                                                    {test.hospitalContact}
                                                </p>
                                            )}

                                            {test.hospitalEmail && (
                                                <p className="flex items-center gap-2 break-all text-xs text-gray-500">
                                                    <FiMail
                                                        size={14}
                                                        className="shrink-0 text-[#174D49]"
                                                    />
                                                    {test.hospitalEmail}
                                                </p>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            disabled={addingToCart || isTestsFetching}
                                            onClick={() => handleAddToCart(test)}
                                            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {isAdding ? (
                                                <>
                                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                    Adding to Cart...
                                                </>
                                            ) : (
                                                <>
                                                    <FiPlus size={17} />
                                                    Add to Cart
                                                </>
                                            )}
                                        </button>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[#DCE9E6] bg-[#FBFDFC] px-5 py-3.5 sm:px-6">
                    <p className="hidden text-xs text-gray-500 sm:block">
                        Review your selected tests before confirming your order.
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
    );
}

export default LabTestBookModal;