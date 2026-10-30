import React, { useState } from 'react';
import {
    FiShoppingCart,
    FiTrash2,
    FiCheckCircle,
    FiCalendar,
    FiClock,
    FiMapPin,
    FiPhone,
    FiMail,
    FiChevronDown,
    FiChevronUp,
    FiAlertCircle,
    FiLoader,
    FiX,
} from 'react-icons/fi';

import {
    useConfirmLabOrderMutation,
    useRemoveLabOrderItemMutation,
} from '../../services/labOrderApi';

const formatCurrency = (amount) => {
    if (amount == null || Number.isNaN(Number(amount))) return '—';

    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(amount);
};

const formatDate = (date) => {
    if (!date) return null;

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

const getAddress = (address) => {
    if (!address) return null;

    return [
        address.addressLine,
        address.city,
        address.state,
        address.pinCode,
        address.country,
    ]
        .filter(Boolean)
        .join(', ');
};

const getStatusClasses = (status) => {
    switch (status?.toUpperCase()) {
        case 'SCHEDULED':
            return 'bg-blue-50 text-blue-700 border-blue-200';
        case 'RESCHEDULED':
            return 'bg-purple-50 text-purple-700 border-purple-200';
        case 'COMPLETED':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        case 'IN_PROGRESS':
            return 'bg-amber-50 text-amber-700 border-amber-200';
        case 'CANCELLED':
            return 'bg-red-50 text-red-700 border-red-200';
        default:
            return 'bg-gray-50 text-gray-600 border-gray-200';
    }
};

function PendingLabOrder({
    order,
    isLoading = false,
    isFetching = false,
    isError = false,
    error,
    onUpdated,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [expandedItemId, setExpandedItemId] = useState(null);
    const [actionError, setActionError] = useState('');
    const [actionMessage, setActionMessage] = useState('');

    const [confirmLabOrder, { isLoading: isConfirming }] =
        useConfirmLabOrderMutation();

    const [removeLabOrderItem, { isLoading: isRemoving }] =
        useRemoveLabOrderItemMutation();

    const items = order?.orderItems ?? [];
    const isBusy = isConfirming || isRemoving;
    const totalAmount = order?.totalAmount;

    const handleRemove = async (itemId) => {
        if (!itemId) return;

        setActionError('');
        setActionMessage('');

        try {
            await removeLabOrderItem(itemId).unwrap();
            setActionMessage('Test removed from your cart.');
            setExpandedItemId(null);
            onUpdated?.();
        } catch (err) {
            setActionError(
                err?.data?.message ||
                err?.message ||
                'Unable to remove this test. Please try again.'
            );
        }
    };

    const handleConfirm = async () => {
        if (!order?.labOrderId || items.length === 0) return;

        setActionError('');
        setActionMessage('');

        try {
            await confirmLabOrder(order.labOrderId).unwrap();
            setActionMessage('Your lab order has been confirmed.');
            setIsOpen(false);
            onUpdated?.();
        } catch (err) {
            setActionError(
                err?.data?.message ||
                err?.message ||
                'Unable to confirm your lab order. Please try again.'
            );
        }
    };

    if (isLoading && !order) {
        return (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE9E6] bg-white p-5 text-md text-[#174D49]">
                <FiLoader className="animate-spin" />
                Loading your lab cart...
            </div>
        );
    }

    if (isError && !order) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-md text-red-700">
                {error?.data?.message ||
                    error?.message ||
                    'Unable to load your pending lab order.'}
            </div>
        );
    }

    if (!order) {
        return null;
    }

    return (
        <>
            <section className="overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b border-[#DCE9E6] bg-[#F5F8F7] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-xl text-[#174D49]">
                            <FiShoppingCart />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-xl font-semibold text-[#174D49]">
                                    Your Lab Cart
                                </h2>

                                <span className="rounded-full border border-[#C8DED7] bg-white px-2.5 py-0.5 text-sm font-medium text-[#174D49]">
                                    {items.length}{' '}
                                    {items.length === 1 ? 'test' : 'tests'}
                                </span>
                            </div>

                            <p className="mt-1 text-md text-gray-600">
                                Review your selected tests before confirming
                                your order.
                            </p>

                            {order.hospitalName && (
                                <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                                    <FiMapPin className="shrink-0" />
                                    {order.hospitalName}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="sm:text-right">
                            <p className="text-sm text-gray-500">Cart total</p>
                            <p className="text-lg font-bold text-[#174D49]">
                                {formatCurrency(totalAmount)}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsOpen(true)}
                            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#174D49] px-4 py-2.5 text-md font-medium text-white transition hover:bg-[#1A6A56]"
                        >
                            View Cart
                            <span aria-hidden="true">→</span>
                        </button>
                    </div>
                </div>

            </section>

            {/* Cart modal */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5 sm:p-7"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsOpen(false);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="pending-lab-cart-title"
                        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-[#DCE9E6] bg-[#F5F8F7] px-7 py-6">
                            <div>
                                <h2
                                    id="pending-lab-cart-title"
                                    className="text-xl font-bold text-[#174D49]"
                                >
                                    Review Lab Cart
                                </h2>
                                <p className="mt-1 text-md text-gray-500">
                                    Review test details and confirm your order.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close cart"
                                className="rounded-lg p-2 text-gray-500 hover:bg-white hover:text-gray-800"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        <div className="min-h-0 flex-1 overflow-y-auto">
                            {actionMessage && (
                                <div className="flex items-center gap-2 border-b border-emerald-200 bg-emerald-50 px-4 py-2.5 text-md text-emerald-700">
                                    <FiCheckCircle className="shrink-0" />
                                    {actionMessage}
                                </div>
                            )}

                            {actionError && (
                                <div className="flex items-start gap-2 border-b border-red-200 bg-red-50 px-4 py-2.5 text-md text-red-700">
                                    <FiAlertCircle className="mt-0.5 shrink-0" />
                                    <span>{actionError}</span>
                                </div>
                            )}

                            {isFetching && (
                                <div className="flex items-center gap-2 px-4 py-2 text-sm text-gray-500">
                                    <FiLoader className="animate-spin" />
                                    Updating cart...
                                </div>
                            )}

                            <div className="divide-y divide-[#DCE9E6]">
                                {items.length === 0 ? (
                                    <p className="p-5 text-md text-gray-500">
                                        Your cart is empty. Browse available tests to add
                                        one.
                                    </p>
                                ) : (
                                    items.map((item) => {
                                        const expanded = expandedItemId === item.itemId;
                                        const address = getAddress(item.hospitalAddress);

                                        return (
                                            <div key={item.itemId}>
                                                {/* One compact row for each test */}
                                                <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                                    <div className="flex min-w-0 flex-1 items-start gap-3">
                                                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F8F7] text-[#174D49]">
                                                            <FiCheckCircle />
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h3 className="font-semibold text-gray-800">
                                                                    {item.labTestName ||
                                                                        'Lab test'}
                                                                </h3>

                                                                {item.status && (
                                                                    <span
                                                                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${getStatusClasses(item.status)}`}
                                                                    >
                                                                        {item.status.replace(
                                                                            /_/g,
                                                                            ' '
                                                                        )}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                                                                {item.labName && (
                                                                    <span>
                                                                        Lab:{' '}
                                                                        <span className="font-medium text-gray-700">
                                                                            {item.labName}
                                                                        </span>
                                                                    </span>
                                                                )}

                                                                {item.hospitalName && (
                                                                    <span>
                                                                        Hospital:{' '}
                                                                        <span className="font-medium text-gray-700">
                                                                            {item.hospitalName}
                                                                        </span>
                                                                    </span>
                                                                )}

                                                                {item.scheduledDate && (
                                                                    <span className="flex items-center gap-1 text-blue-700">
                                                                        <FiCalendar />
                                                                        {formatDate(
                                                                            item.scheduledDate
                                                                        )}
                                                                        {item.scheduledTime &&
                                                                            ` · ${item.scheduledTime}`}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                                                        <p className="whitespace-nowrap text-md font-semibold text-[#174D49]">
                                                            {formatCurrency(item.price)}
                                                        </p>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setExpandedItemId(
                                                                    expanded
                                                                        ? null
                                                                        : item.itemId
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1 rounded-lg border border-[#DCE9E6] px-3 py-2 text-sm font-medium text-[#174D49] transition hover:bg-[#F5F8F7]"
                                                            aria-expanded={expanded}
                                                        >
                                                            Details
                                                            {expanded ? (
                                                                <FiChevronUp />
                                                            ) : (
                                                                <FiChevronDown />
                                                            )}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleRemove(item.itemId)
                                                            }
                                                            disabled={isBusy}
                                                            title="Remove test"
                                                            aria-label={`Remove ${item.labTestName || 'test'}`}
                                                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-100 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {isRemoving ? (
                                                                <FiLoader className="animate-spin" />
                                                            ) : (
                                                                <FiTrash2 />
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>

                                                {expanded && (
                                                    <div className="border-t border-dashed border-[#DCE9E6] bg-[#FAFCFB] px-4 py-4 sm:pl-16">
                                                        <div className="grid gap-4 sm:grid-cols-2">
                                                            <div>
                                                                <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#174D49]">
                                                                    Test details
                                                                </h4>

                                                                <div className="space-y-2 text-md text-gray-600">
                                                                    <p>
                                                                        <span className="font-medium text-gray-800">
                                                                            Test:
                                                                        </span>{' '}
                                                                        {item.labTestName ||
                                                                            'Not available'}
                                                                    </p>

                                                                    <p>
                                                                        <span className="font-medium text-gray-800">
                                                                            Lab:
                                                                        </span>{' '}
                                                                        {item.labName ||
                                                                            'Not available'}
                                                                    </p>

                                                                    <p>
                                                                        <span className="font-medium text-gray-800">
                                                                            Price:
                                                                        </span>{' '}
                                                                        {formatCurrency(
                                                                            item.price
                                                                        )}
                                                                    </p>

                                                                    {item.instructions && (
                                                                        <p>
                                                                            <span className="font-medium text-gray-800">
                                                                                Instructions:
                                                                            </span>{' '}
                                                                            {item.instructions}
                                                                        </p>
                                                                    )}

                                                                    {item.scheduledDate && (
                                                                        <p className="flex items-center gap-2">
                                                                            <FiCalendar className="shrink-0 text-[#174D49]" />
                                                                            {formatDate(
                                                                                item.scheduledDate
                                                                            )}
                                                                            {item.scheduledTime &&
                                                                                ` at ${item.scheduledTime}`}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div>
                                                                <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#174D49]">
                                                                    Hospital details
                                                                </h4>

                                                                <div className="space-y-2 text-md text-gray-600">
                                                                    <p className="font-medium text-gray-800">
                                                                        {item.hospitalName ||
                                                                            order.hospitalName ||
                                                                            'Hospital details unavailable'}
                                                                    </p>

                                                                    {address && (
                                                                        <p className="flex items-start gap-2">
                                                                            <FiMapPin className="mt-0.5 shrink-0 text-[#174D49]" />
                                                                            <span>
                                                                                {address}
                                                                            </span>
                                                                        </p>
                                                                    )}

                                                                    {item.hospitalContact && (
                                                                        <p className="flex items-center gap-2">
                                                                            <FiPhone className="shrink-0 text-[#174D49]" />
                                                                            <a
                                                                                href={`tel:${item.hospitalContact}`}
                                                                                className="hover:underline"
                                                                            >
                                                                                {
                                                                                    item.hospitalContact
                                                                                }
                                                                            </a>
                                                                        </p>
                                                                    )}

                                                                    {item.hospitalEmail && (
                                                                        <p className="flex items-center gap-2 break-all">
                                                                            <FiMail className="shrink-0 text-[#174D49]" />
                                                                            <a
                                                                                href={`mailto:${item.hospitalEmail}`}
                                                                                className="hover:underline"
                                                                            >
                                                                                {
                                                                                    item.hospitalEmail
                                                                                }
                                                                            </a>
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        <div className="border-t border-[#DCE9E6] bg-[#FAFCFB] p-5">
                            {actionError && (
                                <p className="mb-3 flex items-start gap-2 text-md text-red-600">
                                    <FiAlertCircle className="mt-0.5 shrink-0" />
                                    {actionError}
                                </p>
                            )}

                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-md text-gray-500">
                                        Total amount
                                    </p>
                                    <p className="text-xl font-bold text-[#174D49]">
                                        {formatCurrency(totalAmount)}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleConfirm}
                                    disabled={isBusy || items.length === 0}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#174D49] px-5 py-3 text-md font-semibold text-white hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isConfirming ? (
                                        <>
                                            <FiLoader className="animate-spin" />
                                            Confirming...
                                        </>
                                    ) : (
                                        <>
                                            <FiCheckCircle />
                                            Confirm Lab Order
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default PendingLabOrder;