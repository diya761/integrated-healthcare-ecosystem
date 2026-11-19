
import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import {
    FiSearch,
    FiPlus,
    FiMinus,
    FiTrash2,
    FiShoppingCart,
    FiUser,
    FiMail,
    FiFileText,
    FiCheckCircle,
    FiAlertCircle,
    FiLoader,
    FiRefreshCw,
    FiX,
    FiActivity,
    FiChevronDown,
} from 'react-icons/fi';

import {
    useConfirmLabOrderMutation,
    useCreateLabOrderMutation,
} from '../../services/labOrderApi';

import {
    useGetLabTestsQuery,
    useGetMyLabsQuery,
} from '../../services/laboratoryApi';

function LabStaffCreateLabOrder({ labId = null, onClose }) {
    const { user } = useSelector((state) => state.auth);

    const hasProvidedLabId = labId != null && labId !== '';

    const [selectedLabId, setSelectedLabId] = useState('');
    const [patientEmail, setPatientEmail] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState([]);
    const [feedback, setFeedback] = useState(null);
    const [validationError, setValidationError] = useState('');

    // Fetch assigned laboratories when labId is not provided
    const {
        data: myLabsData,
        isLoading: loadingLabs,
        isError: isLabsError,
        error: labsError,
    } = useGetMyLabsQuery(user?.userId, {
        skip: !user?.userId || hasProvidedLabId,
    });

    const normalizedLabs = useMemo(() => {
        if (!myLabsData) return [];

        return myLabsData
            .flatMap((lab) =>
                Object.entries(lab)?.map(([id, name]) => ({
                    id,
                    name,
                }))
            )
            .filter((lab) => lab.id != null && lab.name != null);
    }, [myLabsData]);

    // Automatically select the laboratory if only one is assigned
    useEffect(() => {
        if (hasProvidedLabId) return;

        setSelectedLabId((currentId) => {
            if (
                currentId &&
                normalizedLabs.some(
                    (lab) => String(lab.id) === String(currentId)
                )
            ) {
                return currentId;
            }

            return normalizedLabs.length === 1
                ? String(normalizedLabs[0].id)
                : '';
        });
    }, [hasProvidedLabId, normalizedLabs]);

    const effectiveLabId = hasProvidedLabId
        ? labId
        : selectedLabId || null;

    // Fetch tests for the selected laboratory
    const {
        data: tests,
        isLoading: loadingTests,
        isFetching: fetchingTests,
        isError: isTestError,
        error: testError,
        refetch: refetchTests,
    } = useGetLabTestsQuery(effectiveLabId, {
        skip: !effectiveLabId,
    });

    // Mutations
    const [createLabOrder, { isLoading: isCreating }] =
        useCreateLabOrderMutation();

    const [confirmLabOrder, { isLoading: isConfirming }] =
        useConfirmLabOrderMutation();

    const normalizedTests = useMemo(
        () =>
            tests?.map((test) => ({
                ...test,
                id: test.labTestId ?? test.id,
                name:
                    test.labTestName ??
                    test.testName ??
                    test.name,
                price: Number(test.price ?? test.testPrice ?? 0),
                description:
                    test.description ??
                    test.testDescription ??
                    'No description available.',
            })),
        [tests]
    );

    // Search tests
    const filteredTests = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        if (!search) return normalizedTests;

        return normalizedTests.filter((test) =>
            [
                test.name,
                test.description,
                test.labName,
                test.hospitalName,
            ]
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(search)
                )
        );
    }, [normalizedTests, searchTerm]);

    const totalAmount = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const isBusy = isCreating || isConfirming;

    const showFeedback = (type, message) => {
        setFeedback({ type, message });
    };

    const getErrorMessage = (error, fallback) =>
        error?.data?.message ||
        error?.data?.error ||
        error?.message ||
        fallback;

    // Reset form when changing laboratory
    const resetOrderForm = () => {
        setPatientEmail('');
        setSearchTerm('');
        setCart([]);
        setValidationError('');
        setFeedback(null);
    };

    const handleLabChange = (event) => {
        const nextLabId = event.target.value;

        if (cart.length > 0) {
            const shouldChange = window.confirm(
                'Changing the laboratory will clear the current cart. Do you want to continue?'
            );

            if (!shouldChange) return;
        }

        setSelectedLabId(nextLabId);
        resetOrderForm();
    };

    // Add test to cart
    const addTest = (test) => {
        setValidationError('');
        setFeedback(null);

        if (!effectiveLabId) {
            setValidationError('Please select a laboratory first.');
            return;
        }

        if (!patientEmail.trim()) {
            setValidationError(
                'Please enter the patient email before adding tests.'
            );
            return;
        }

        const alreadyAdded = cart.some(
            (item) => String(item.id) === String(test.id)
        );

        if (alreadyAdded) {
            showFeedback('info', 'This test is already in your cart.');
            return;
        }

        setCart((currentCart) => [
            ...currentCart,
            {
                ...test,
                quantity: 1,
            },
        ]);

        showFeedback(
            'success',
            `${test.name} added to the order.`
        );
    };

    // Remove test from cart
    const removeTest = (item) => {
        setCart((currentCart) =>
            currentCart.filter(
                (cartItem) => String(cartItem.id) !== String(item.id)
            )
        );

        showFeedback(
            'success',
            `${item.name} removed from the cart.`
        );
    };

    // Update test quantity
    const updateQuantity = (testId, change) => {
        setCart((currentCart) =>
            currentCart?.map((item) => {
                if (String(item.id) !== String(testId)) {
                    return item;
                }

                return {
                    ...item,
                    quantity: Math.max(1, item.quantity + change),
                };
            })
        );
    };

    // Validate order before submission
    const validateOrder = () => {
        setValidationError('');
        setFeedback(null);

        if (!effectiveLabId) {
            setValidationError('Please select a laboratory.');
            return false;
        }

        if (!patientEmail.trim()) {
            setValidationError('Patient email is required.');
            return false;
        }

        if (!cart.length) {
            setValidationError(
                'Please add at least one test to the order.'
            );
            return false;
        }

        return true;
    };

    // Create a new order
    const createNewOrder = async () => {
        const payload = {
            patientEmail: patientEmail.trim(),
            labId: effectiveLabId,
            orderItemsRequest: cart?.map((item) => ({
                labTestId: item.id,
                quantity: item.quantity,
            })),
        };

        const response = await createLabOrder(payload).unwrap();

        const responseData = response?.data ?? response;

        const newOrderId =
            responseData?.labOrderId ??
            responseData?.orderId ??
            responseData?.id;

        if (!newOrderId) {
            throw new Error(
                'Order created, but the order ID was not returned by the server.'
            );
        }

        return newOrderId;
    };

    // Save Draft
    const handleSaveDraft = async () => {
        if (!validateOrder()) return;

        try {
            await createNewOrder();

            showFeedback(
                'success',
                'Lab order saved as draft successfully.'
            );

            setCart([]);
            setPatientEmail('');
            setSearchTerm('');
        } catch (error) {
            showFeedback(
                'error',
                getErrorMessage(error, 'Unable to save the draft.')
            );
        }
    };

    // Confirm Order
    const handleConfirmOrder = async () => {
        if (!validateOrder()) return;

        try {
            const newOrderId = await createNewOrder();

            await confirmLabOrder(newOrderId).unwrap();

            showFeedback(
                'success',
                'Lab order created and confirmed successfully.'
            );

            setCart([]);
            setPatientEmail('');
            setSearchTerm('');
        } catch (error) {
            showFeedback(
                'error',
                getErrorMessage(error, 'Unable to confirm the order.')
            );
        }
    };

    return (
        <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-3 sm:p-5"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !isBusy
                ) {
                    onClose?.();
                }
            }}
        >
            <div className="flex max-h-[94vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl bg-[#F5F8F7] shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#DCE9E6] bg-white px-5 py-4 sm:px-7">
                    <div>
                        <div className="mb-1 flex items-center gap-2 text-sm font-medium text-[#1A6A56]">
                            <FiActivity />
                            Laboratory Management
                        </div>

                        <h2 className="text-xl font-bold text-[#174D49] sm:text-2xl">
                            Create Lab Order
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Select tests and create an order for a patient.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 rounded-xl bg-[#E8F3EF] px-3 py-2 text-sm font-semibold text-[#174D49]">
                            <FiShoppingCart />
                            {cart.length} {cart.length === 1 ? 'Test' : 'Tests'}
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isBusy}
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 disabled:opacity-50"
                        >
                            <FiX size={21} />
                        </button>
                    </div>
                </div>

                {/* Scrollable content */}
                <div className="overflow-y-auto p-4 sm:p-6">

                    {/* Feedback */}
                    {feedback && (
                        <div
                            role="status"
                            className={`mb-4 flex items-start justify-between gap-3 rounded-xl border p-3 text-sm ${
                                feedback.type === 'success'
                                    ? 'border-green-200 bg-green-50 text-green-800'
                                    : feedback.type === 'error'
                                      ? 'border-red-200 bg-red-50 text-red-700'
                                      : 'border-blue-200 bg-blue-50 text-blue-800'
                            }`}
                        >
                            <div className="flex items-start gap-2">
                                {feedback.type === 'success' ? (
                                    <FiCheckCircle className="mt-0.5 shrink-0" />
                                ) : (
                                    <FiAlertCircle className="mt-0.5 shrink-0" />
                                )}

                                <span>{feedback.message}</span>
                            </div>

                            <button
                                type="button"
                                onClick={() => setFeedback(null)}
                                className="shrink-0"
                            >
                                <FiX />
                            </button>
                        </div>
                    )}

                    {/* Validation error */}
                    {validationError && (
                        <div
                            role="alert"
                            className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                        >
                            <FiAlertCircle className="mt-0.5 shrink-0" />
                            <span>{validationError}</span>
                        </div>
                    )}

                    {/* Order details */}
                    <section className="mb-5 rounded-2xl border border-[#DCE9E6] bg-white p-4 shadow-sm sm:p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8F3EF] text-[#174D49]">
                                <FiUser />
                            </div>

                            <div>
                                <h3 className="font-semibold text-[#174D49]">
                                    Order Details
                                </h3>
                                <p className="text-sm text-gray-500">
                                    Select a laboratory and enter patient information.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">

                            {/* Laboratory selection */}
                            {!hasProvidedLabId && (
                                <div>
                                    <label
                                        htmlFor="labId"
                                        className="mb-2 block text-sm font-medium text-[#174D49]"
                                    >
                                        Laboratory
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    {loadingLabs ? (
                                        <div className="flex items-center gap-2 rounded-xl border border-[#DCE9E6] px-4 py-3 text-sm text-gray-500">
                                            <FiLoader className="animate-spin" />
                                            Loading laboratories...
                                        </div>
                                    ) : isLabsError ? (
                                        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                            {getErrorMessage(
                                                labsError,
                                                'Unable to load your laboratories.'
                                            )}
                                        </div>
                                    ) : normalizedLabs.length === 0 ? (
                                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                                            No laboratories are assigned to your account.
                                        </div>
                                    ) : (
                                        <div className="relative">
                                            <select
                                                id="labId"
                                                value={selectedLabId}
                                                onChange={handleLabChange}
                                                className="w-full appearance-none rounded-xl border border-[#DCE9E6] bg-white px-4 py-3 pr-10 text-sm text-gray-700 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                            >
                                                <option value="">
                                                    Select a laboratory
                                                </option>

                                                {normalizedLabs?.map((lab) => (
                                                    <option
                                                        key={lab.id}
                                                        value={String(lab.id)}
                                                    >
                                                        {lab.name || 'Unnamed Laboratory'}
                                                    </option>
                                                ))}
                                            </select>

                                            <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Patient email */}
                            <div className={!hasProvidedLabId ? '' : 'md:col-span-2'}>
                                <label
                                    htmlFor="patientEmail"
                                    className="mb-2 block text-sm font-medium text-[#174D49]"
                                >
                                    Patient Email
                                    <span className="ml-1 text-red-500">*</span>
                                </label>

                                <div className="relative">
                                    <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                                    <input
                                        id="patientEmail"
                                        type="email"
                                        value={patientEmail}
                                        onChange={(event) => {
                                            setPatientEmail(event.target.value);
                                            setValidationError('');
                                        }}
                                        placeholder="patient@example.com"
                                        className="w-full rounded-xl border border-[#DCE9E6] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Tests and order summary */}
                    {effectiveLabId ? (
                        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">

                            {/* Available tests */}
                            <section className="min-w-0 rounded-2xl border border-[#DCE9E6] bg-white p-4 shadow-sm sm:p-5">
                                <div className="mb-4 flex items-center justify-between gap-3">
                                    <div>
                                        <h3 className="font-semibold text-[#174D49]">
                                            Available Lab Tests
                                        </h3>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Select the tests required by the patient.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={refetchTests}
                                        disabled={fetchingTests}
                                        className="inline-flex items-center gap-2 rounded-lg border border-[#DCE9E6] px-3 py-2 text-sm font-medium text-[#174D49] transition hover:bg-[#F5F8F7] disabled:opacity-50"
                                    >
                                        <FiRefreshCw
                                            className={fetchingTests ? 'animate-spin' : ''}
                                        />
                                        Refresh
                                    </button>
                                </div>

                                {/* Search */}
                                <div className="relative mb-4">
                                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                                    <input
                                        type="search"
                                        value={searchTerm}
                                        onChange={(event) =>
                                            setSearchTerm(event.target.value)
                                        }
                                        placeholder="Search tests by name or description..."
                                        className="w-full rounded-xl border border-[#DCE9E6] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                    />
                                </div>

                                {loadingTests ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-center">
                                        <FiLoader className="mb-3 animate-spin text-2xl text-[#1A6A56]" />
                                        <p className="text-sm text-gray-500">
                                            Loading available tests...
                                        </p>
                                    </div>
                                ) : isTestError ? (
                                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                        {getErrorMessage(
                                            testError,
                                            'Unable to load laboratory tests.'
                                        )}
                                    </div>
                                ) : filteredTests.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-[#DCE9E6] py-12 text-center">
                                        <FiActivity className="mx-auto mb-3 text-3xl text-gray-300" />

                                        <p className="font-medium text-gray-600">
                                            No tests found
                                        </p>

                                        <p className="mt-1 text-sm text-gray-400">
                                            Try another search or check the selected laboratory.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="max-h-[430px] space-y-2.5 overflow-y-auto pr-1">
                                        {filteredTests?.map((test) => {
                                            const alreadyAdded = cart.some(
                                                (item) =>
                                                    String(item.id) === String(test.id)
                                            );

                                            return (
                                                <div
                                                    key={test.id}
                                                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E5EEEB] p-3 transition hover:border-[#B8D8CF] hover:bg-[#F8FBFA]"
                                                >
                                                    <div className="min-w-0">
                                                        <h4 className="text-sm font-semibold text-[#174D49]">
                                                            {test.name}
                                                        </h4>

                                                        <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                                                            {test.description}
                                                        </p>

                                                        <p className="mt-2 text-sm font-semibold text-[#1A6A56]">
                                                            ₹{test.price.toLocaleString('en-IN')}
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => addTest(test)}
                                                        disabled={isBusy || alreadyAdded}
                                                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed ${
                                                            alreadyAdded
                                                                ? 'bg-[#E8F3EF] text-[#1A6A56]'
                                                                : 'bg-[#174D49] text-white hover:bg-[#1A6A56]'
                                                        }`}
                                                    >
                                                        {alreadyAdded ? (
                                                            <>
                                                                <FiCheckCircle />
                                                                Added
                                                            </>
                                                        ) : (
                                                            <>
                                                                <FiPlus />
                                                                Add
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>

                            {/* Order summary */}
                            <aside className="overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-sm lg:sticky lg:top-2">
                                <div className="border-b border-[#DCE9E6] bg-[#E8F3EF] p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl text-[#174D49]">
                                            <FiShoppingCart />
                                        </div>

                                        <div>
                                            <h3 className="font-semibold text-[#174D49]">
                                                Order Summary
                                            </h3>

                                            <p className="text-sm text-[#52736C]">
                                                {cart.length}{' '}
                                                {cart.length === 1
                                                    ? 'test selected'
                                                    : 'tests selected'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4">
                                    {cart.length === 0 ? (
                                        <div className="py-8 text-center">
                                            <FiShoppingCart className="mx-auto mb-3 text-3xl text-gray-300" />

                                            <p className="font-medium text-gray-600">
                                                Your cart is empty
                                            </p>

                                            <p className="mt-1 text-sm text-gray-400">
                                                Add tests to create the order.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="max-h-[350px] space-y-3 overflow-y-auto pr-1">
                                            {cart?.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="rounded-xl border border-[#E5EEEB] p-3"
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <p className="break-words text-sm font-semibold text-[#174D49]">
                                                                {item.name}
                                                            </p>

                                                            <p className="mt-1 text-sm text-gray-500">
                                                                ₹{item.price.toLocaleString('en-IN')} each
                                                            </p>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() => removeTest(item)}
                                                            disabled={isBusy}
                                                            className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                                        >
                                                            <FiTrash2 />
                                                        </button>
                                                    </div>

                                                    <div className="mt-3 flex items-center justify-between gap-3">
                                                        <div className="inline-flex items-center rounded-lg border border-[#DCE9E6]">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    updateQuantity(item.id, -1)
                                                                }
                                                                disabled={
                                                                    isBusy ||
                                                                    item.quantity <= 1
                                                                }
                                                                className="rounded-l-lg p-2 text-[#174D49] hover:bg-[#F5F8F7] disabled:opacity-30"
                                                            >
                                                                <FiMinus size={14} />
                                                            </button>

                                                            <span className="min-w-9 text-center text-sm font-medium text-[#174D49]">
                                                                {item.quantity}
                                                            </span>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    updateQuantity(item.id, 1)
                                                                }
                                                                disabled={isBusy}
                                                                className="rounded-r-lg p-2 text-[#174D49] hover:bg-[#F5F8F7] disabled:opacity-30"
                                                            >
                                                                <FiPlus size={14} />
                                                            </button>
                                                        </div>

                                                        <p className="text-sm font-semibold text-[#174D49]">
                                                            ₹{(
                                                                item.price * item.quantity
                                                            ).toLocaleString('en-IN')}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Total */}
                                    <div className="mt-4 space-y-3 border-t border-[#DCE9E6] pt-4">
                                        <div className="flex items-center justify-between text-sm text-gray-500">
                                            <span>Total tests</span>
                                            <span>{cart.length}</span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-[#174D49]">
                                                Total Amount
                                            </span>

                                            <span className="text-xl font-bold text-[#174D49]">
                                                ₹{totalAmount.toLocaleString('en-IN')}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="mt-5 grid grid-cols-1 gap-2.5">
                                        <button
                                            type="button"
                                            onClick={handleSaveDraft}
                                            disabled={
                                                isBusy ||
                                                cart.length === 0 ||
                                                !patientEmail.trim()
                                            }
                                            className="flex items-center justify-center gap-2 rounded-xl border border-[#174D49] bg-white px-4 py-3 text-sm font-semibold text-[#174D49] transition hover:bg-[#F5F8F7] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {isCreating ? (
                                                <>
                                                    <FiLoader className="animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <FiFileText />
                                                    Save Draft
                                                </>
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleConfirmOrder}
                                            disabled={
                                                isBusy ||
                                                cart.length === 0 ||
                                                !patientEmail.trim()
                                            }
                                            className="flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {isConfirming ? (
                                                <>
                                                    <FiLoader className="animate-spin" />
                                                    Confirming...
                                                </>
                                            ) : (
                                                <>
                                                    <FiCheckCircle />
                                                    Confirm Order
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    <p className="mt-3 text-center text-sm text-gray-400">
                                        Save the order as a draft or confirm it directly.
                                    </p>
                                </div>
                            </aside>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-[#DCE9E6] bg-white py-12 text-center">
                            <FiActivity className="mx-auto mb-3 text-3xl text-[#8BB9AC]" />

                            <h3 className="font-semibold text-[#174D49]">
                                Select a laboratory to continue
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Available tests will appear once you select a laboratory.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default LabStaffCreateLabOrder;
