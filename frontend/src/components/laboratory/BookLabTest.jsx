import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
    FiActivity,
    FiAlertCircle,
    FiCalendar,
    FiCheckCircle,
    FiChevronRight,
    FiClock,
    FiDownload,
    FiExternalLink,
    FiFileText,
    FiInfo,
    FiLoader,
    FiMail,
    FiMapPin,
    FiPhone,
    FiPlus,
    FiX,
} from 'react-icons/fi';

import {
    useLazyGetLabTestResultQuery,
    useViewPatientLabOrdersQuery,
    useViewPendingLabOrderQuery,
} from '../../services/labOrderApi';

import LabTestBookModal from './LabTestBookModal';
import PendingLabOrder from './PendingLabOrder';
import { FaHospital } from 'react-icons/fa6';

const formatCurrency = (amount) => {
    if (amount == null || Number.isNaN(Number(amount))) return 'Amount unavailable';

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
            return 'border-indigo-200 bg-indigo-50 text-indigo-700';
        case 'RESCHEDULED':
            return 'border-purple-200 bg-purple-50 text-purple-700';
        case 'COMPLETED':
            return 'border-emerald-200 bg-emerald-50 text-emerald-700';
        case 'IN_PROGRESS':
            return 'border-amber-200 bg-amber-50 text-amber-700';
        case 'CANCELLED':
            return 'border-red-200 bg-red-50 text-red-700';
        case 'PENDING':
            return 'border-gray-200 bg-gray-50 text-gray-600';
        default:
            return 'border-[#DCE9E6] bg-[#F5F8F7] text-[#174D49]';
    }
};

const getOrderStatusClasses = (status) => {
    switch (status?.toUpperCase()) {
        case 'COMPLETED':
            return 'border-emerald-200 bg-emerald-50 text-emerald-700';
        case 'IN_PROGRESS':
            return 'border-amber-200 bg-amber-50 text-amber-700';
        case 'CANCELLED':
            return 'border-red-200 bg-red-50 text-red-700';
        case 'PENDING':
            return 'border-indigo-200 bg-indigo-50 text-indigo-700';
        default:
            return 'border-gray-200 bg-gray-50 text-gray-600';
    }
};

const isScheduledItem = (item) => {
    const status = item?.status?.toUpperCase();

    return (
        status === 'SCHEDULED' ||
        status === 'RESCHEDULED');
};

const getOrderItems = (order) => order?.orderItems ?? [];

const getScheduledItems = (order) =>
    getOrderItems(order).filter(isScheduledItem);

const getOrderStatusLabel = (status) =>
    status?.replace(/_/g, ' ') || 'Status unavailable';

function LabOrderDetailsModal({ order, onClose, handleOpenReport, isOpeningReport }) {
    if (!order) return null;

    const items = getOrderItems(order);
    const hospitalNames = [
        ...new Set(
            items
                .map((item) => item.hospitalName)
                .filter(Boolean)
        ),
    ];

    const primaryHospital =
        hospitalNames[0] || order.hospitalName || null;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-3 sm:p-5"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="lab-order-details-title"
                className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                {/* Modal header */}
                <div className="flex items-start justify-between gap-4 border-b border-[#DCE9E6] bg-[#F5F8F7] px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-lg text-[#174D49]">
                                <FiFileText />
                            </div>

                            <h2
                                id="lab-order-details-title"
                                className="text-lg font-bold text-[#174D49]"
                            >
                                Lab Order Details
                            </h2>

                            <span
                                className={`rounded-full border px-2.5 py-1 text-sm font-medium ${getOrderStatusClasses(order.status)}`}
                            >
                                {getOrderStatusLabel(order.status)}
                            </span>
                        </div>

                        <p className="mt-2 text-sm text-gray-500">
                            Review your tests, scheduling details, reports,
                            and hospital information.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close order details"
                        className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-white hover:text-gray-800"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                <div className="overflow-y-auto p-4 sm:p-6">
                    {/* Order summary */}
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-[#DCE9E6] p-4">
                            <p className="text-sm font-medium text-gray-500">
                                Order status
                            </p>
                            <p className="mt-1 font-semibold text-gray-800">
                                {getOrderStatusLabel(order.status)}
                            </p>
                        </div>

                        <div className="rounded-xl border border-[#DCE9E6] p-4">
                            <p className="text-sm font-medium text-gray-500">
                                Tests in order
                            </p>
                            <p className="mt-1 font-semibold text-gray-800">
                                {items.length}{' '}
                                {items.length === 1 ? 'test' : 'tests'}
                            </p>
                        </div>

                        <div className="rounded-xl border border-[#C8DED7] bg-[#F5F8F7] p-4">
                            <p className="text-sm font-medium text-gray-500">
                                Total amount
                            </p>
                            <p className="mt-1 text-lg font-bold text-[#174D49]">
                                {formatCurrency(order.totalAmount)}
                            </p>
                        </div>
                    </div>
                    {/* Test items */}
                    <section className="mt-6">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#174D49]">
                                <FiActivity />
                                Test Details
                            </h3>

                            <span className="text-sm text-gray-500">
                                {items.length}{' '}
                                {items.length === 1 ? 'item' : 'items'}
                            </span>
                        </div>

                        {items.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#DCE9E6] p-5 text-sm text-gray-500">
                                No test items are available for this order.
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-xl border border-[#DCE9E6]">
                                {items.map((item, index) => {
                                    const address = getAddress(
                                        item.hospitalAddress
                                    );

                                    return (
                                        <div
                                            key={item.itemId || index}
                                            className={`p-4 ${index > 0
                                                ? 'border-t border-[#DCE9E6]'
                                                : ''
                                                }`}
                                        >
                                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h4 className="font-semibold text-gray-800">
                                                            {item.labTestName ||
                                                                'Lab test'}
                                                        </h4>

                                                        <span
                                                            className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${getStatusClasses(item.status)}`}
                                                        >
                                                            {getOrderStatusLabel(
                                                                item.status
                                                            )}
                                                        </span>
                                                    </div>

                                                    <div className="mt-2 space-y-1.5 text-sm text-gray-600">
                                                        <p>
                                                            <span className="font-medium text-gray-800">
                                                                Lab:
                                                            </span>{' '}
                                                            {item.labName ||
                                                                'Not available'}
                                                        </p>

                                                        <p>
                                                            <span className="font-medium text-gray-800">
                                                                Hospital:
                                                            </span>{' '}
                                                            {item.hospitalName ||
                                                                order.hospitalName ||
                                                                'Not available'}
                                                        </p>

                                                        {item.labStaffEmail && (
                                                            <p className="flex flex-wrap items-center gap-1.5">
                                                                <FiMail className="shrink-0" />
                                                                <span className="font-medium text-gray-800">
                                                                    Lab contact:
                                                                </span>
                                                                <a
                                                                    href={`mailto:${item.labStaffEmail}`}
                                                                    className="break-all hover:underline"
                                                                >
                                                                    {item.labStaffEmail}
                                                                </a>
                                                            </p>
                                                        )}

                                                        {item.scheduledDate && (
                                                            <p className="flex items-center gap-2 text-indigo-700">
                                                                <FiCalendar className="shrink-0" />
                                                                <span>
                                                                    {formatDate(
                                                                        item.scheduledDate
                                                                    )}
                                                                    {item.scheduledTime &&
                                                                        ` at ${item.scheduledTime}`}
                                                                </span>
                                                            </p>
                                                        )}

                                                        {item.instructions && (
                                                            <p>
                                                                <span className="font-medium text-gray-800">
                                                                    Instructions:
                                                                </span>{' '}
                                                                {item.instructions}
                                                            </p>
                                                        )}

                                                        {address && (
                                                            <p className="flex items-start gap-2 text-sm text-gray-500">
                                                                <FiMapPin className="mt-0.5 shrink-0" />
                                                                <span>
                                                                    {address}
                                                                </span>
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="shrink-0 rounded-lg bg-[#F5F8F7] px-3 py-2 sm:min-w-28 sm:text-center">
                                                    <p className="text-sm text-gray-500">
                                                        Test price
                                                    </p>
                                                    <p className="mt-1 font-bold text-[#174D49]">
                                                        {formatCurrency(
                                                            item.price
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Schedule or report action */}
                                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                                {isScheduledItem(item) && (
                                                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700">
                                                        <FiCalendar />
                                                        {item.scheduledDate
                                                            ? `Scheduled${item.scheduledTime ? ` · ${formatDate(item.scheduledDate)} at ${item.scheduledTime}` : ` · ${formatDate(item.scheduledDate)}`}`
                                                            : 'Scheduled'}
                                                    </span>
                                                )}

                                                {item.resultReportUrl && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenReport(item.itemId)}
                                                        disabled={isOpeningReport}
                                                        className="inline-flex items-center gap-2 rounded-lg border border-[#C8DED7] bg-[#F5F8F7] px-3 py-2 text-sm font-semibold text-[#174D49] transition hover:bg-[#E8F3EF]"
                                                    >
                                                        <FiFileText size={14} /> View Report <FiExternalLink size={10} />
                                                    </button>
                                                )}

                                                {!item.resultReportUrl &&
                                                    item.status?.toUpperCase() ===
                                                    'COMPLETED' && (
                                                        <span className="inline-flex items-center gap-1.5 text-sm text-gray-500">
                                                            <FiInfo />
                                                            Report not available
                                                            yet.
                                                        </span>
                                                    )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* Appointment reference */}
                    {order.appointmentId && (
                        <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#DCE9E6] bg-[#FAFCFB] p-4 text-sm text-gray-600">
                            <FiInfo className="mt-0.5 shrink-0 text-[#174D49]" />
                            <p>
                                This lab order is associated with an
                                appointment.
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex justify-end border-t border-[#DCE9E6] bg-[#FAFCFB] p-4 sm:px-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-[#DCE9E6] bg-white px-5 py-2.5 text-sm font-medium text-[#174D49] transition hover:bg-[#F5F8F7]"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

function BookLabTest() {
    const { user } = useSelector((state) => state.auth);

    const [isBookModalOpen, setIsBookModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const {
        data: pendingOrder,
        isLoading: isPendingLoading,
        isFetching: isPendingFetching,
        isError: isPendingError,
        error: pendingError,
        refetch: refetchPendingOrder,
    } = useViewPendingLabOrderQuery(user?.userId, {
        skip: !user?.userId,
    });

    const {
        data: ordersData,
        isLoading: isOrdersLoading,
        isFetching: isOrdersFetching,
        isError: isOrdersError,
        error: ordersError,
        refetch: refetchOrders,
    } = useViewPatientLabOrdersQuery(user?.userId, {
        skip: !user?.userId,
    });

    const [getLabTestResult, {
        isFetching: isOpeningReport
    }] = useLazyGetLabTestResultQuery();


    // Supports an API returning either an array or a wrapped list.
    const orders = useMemo(() => {
        if (Array.isArray(ordersData)) return ordersData;

        if (Array.isArray(ordersData?.content)) return ordersData.content;

        if (Array.isArray(ordersData?.data)) return ordersData.data;

        if (Array.isArray(ordersData?.orders)) return ordersData.orders;

        return [];
    }, [ordersData]);

    const scheduledOrders = useMemo(
        () =>
            orders
                .map((order) => ({
                    ...order,
                    scheduledItems: getScheduledItems(order),
                }))
                .filter((order) => order.scheduledItems.length > 0),
        [orders]
    );

    const refreshOrders = () => {
        refetchPendingOrder();
        refetchOrders();
    };

    const scheduledTestCount = scheduledOrders.reduce(
        (total, order) => total + order.scheduledItems.length,
        0
    );

    const handleOpenReport = async (itemId) => {
        try {
            const response = await getLabTestResult(itemId).unwrap();

            window.open(response.url, '_blank', 'noopener,noreferrer')
        } catch (error) {
            console.error('Unable to open lab report: ', error);
        }
    }

    return (
        <main className="min-h-screen bg-[#F5F8F7] px-3 py-5 sm:px-5 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-4">
                {/* Page heading */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>

                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#174D49] sm:text-3xl">
                            Book Lab Tests
                        </h1>

                        <p className="mt-2 max-w-2xl text-sm text-gray-600">
                            Book laboratory tests, review your previous orders,
                            and access your reports and scheduled test details.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsBookModalOpen(true)}
                        className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#174D49] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1A6A56] sm:self-center"
                    >
                        <FiPlus size={18} />
                        Book Lab Test
                    </button>
                </div>

                {/* Pending order / cart */}
                <section>
                    <PendingLabOrder
                        order={pendingOrder}
                        isLoading={isPendingLoading}
                        isFetching={isPendingFetching}
                        isError={isPendingError}
                        error={pendingError}
                        onUpdated={refreshOrders}
                    />
                </section>

                {/* Scheduled test reminder */}
                {scheduledOrders.length > 0 && (
                    <section
                        aria-label="Scheduled lab test reminders"
                        className="overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm"
                    >
                        <div className="flex items-start gap-3 border-b border-indigo-100 bg-indigo-50 p-4 sm:p-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-700">
                                <FiCalendar size={20} />
                            </div>

                            <div className="min-w-0">
                                <h2 className="font-semibold text-indigo-900">
                                    Lab Test Schedule Reminder
                                </h2>

                                <p className="mt-1 text-sm text-indigo-800">
                                    {scheduledTestCount}{' '}
                                    {scheduledTestCount === 1
                                        ? 'test is'
                                        : 'tests are'}{' '}
                                    scheduled across{' '}
                                    {scheduledOrders.length}{' '}
                                    {scheduledOrders.length === 1
                                        ? 'order'
                                        : 'orders'}
                                    . Review the details below before visiting
                                    the lab.
                                </p>
                            </div>
                        </div>

                        <div className="divide-y divide-indigo-100">
                            {scheduledOrders.map((order) => (
                                <div
                                    key={order.labOrderId}
                                    className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                                >
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 text-lg">
                                            <span className="font-semibold text-gray-800">
                                                {order.scheduledItems.map((item) => item.labTestName || 'Lab test').join(', ')}
                                            </span>
                                            {order.scheduledItems.map((item, index) => (
                                                <span
                                                    key={item.itemId || `${order.labOrderId}-${index}`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-sm font-medium text-indigo-800"
                                                >
                                                    <FiClock />
                                                    {item.scheduledDate
                                                        ? `${formatDate(item.scheduledDate)}${item.scheduledTime ? ` · ${item.scheduledTime}` : ''}`
                                                        : item.status === 'RESCHEDULED' ? 'Rescheduled' : 'Scheduled'}
                                                </span>
                                            ))}
                                        </div>

                                        <p className="mt-1 text-sm text-gray-600">
                                            {[
                                                ...new Set(
                                                    order.scheduledItems
                                                        .map(
                                                            (item) =>
                                                                item.hospitalName
                                                        )
                                                        .filter(Boolean)
                                                ),
                                            ].join(', ') ||
                                                order.hospitalName ||
                                                'Hospital details unavailable'}
                                        </p>


                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedOrder(order)
                                        }
                                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2.5 text-sm font-medium text-indigo-800 transition hover:bg-indigo-50"
                                    >
                                        View Details
                                        <FiChevronRight />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Past orders */}
                <section>
                    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-[#174D49]">
                                Your Lab Orders
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                View previous orders, test schedules, and
                                available reports.
                            </p>
                        </div>

                        {orders.length > 0 && (
                            <span className="self-start rounded-full border border-[#DCE9E6] bg-white px-3 py-1 text-sm font-medium text-gray-600 sm:self-auto">
                                {orders.length}{' '}
                                {orders.length === 1 ? 'order' : 'orders'}
                            </span>
                        )}
                    </div>

                    {isOrdersLoading ? (
                        <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#DCE9E6] bg-white p-10 text-sm text-[#174D49]">
                            <FiLoader className="animate-spin" />
                            Loading your lab orders...
                        </div>
                    ) : isOrdersError ? (
                        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            <FiAlertCircle className="mt-0.5 shrink-0" />
                            <span>
                                {ordersError?.data?.message ||
                                    ordersError?.message ||
                                    'Unable to load your lab orders. Please try again.'}
                            </span>
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[#C8DED7] bg-white px-5 py-12 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F3EF] text-2xl text-[#174D49]">
                                <FiActivity />
                            </div>

                            <h3 className="mt-4 font-semibold text-[#174D49]">
                                No lab orders yet
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                                Your lab test orders will appear here once you
                                start booking tests.
                            </p>

                            <button
                                type="button"
                                onClick={() => setIsBookModalOpen(true)}
                                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#174D49] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1A6A56]"
                            >
                                <FiPlus />
                                Book Your First Test
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {orders.map((order) => {
                                const items = getOrderItems(order);
                                const scheduledItems =
                                    getScheduledItems(order);
                                const completedCount = items.filter(
                                    (item) =>
                                        item.status?.toUpperCase() ===
                                        'COMPLETED'
                                ).length;
                                const reportCount = items.filter(
                                    (item) => Boolean(item.resultReportUrl)
                                ).length;

                                const hospitalNames = [
                                    ...new Set(
                                        items
                                            .map(
                                                (item) => item.hospitalName
                                            )
                                            .filter(Boolean)
                                    ),
                                ];

                                const hospitalDisplay =
                                    hospitalNames.join(', ') ||
                                    order.hospitalName ||
                                    'Hospital details unavailable';

                                return (
                                    <article
                                        key={order.labOrderId}
                                        className="overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-sm transition hover:border-[#C8DED7]"
                                    >
                                        <div className="p-4 sm:p-5">
                                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="text-base font-semibold text-gray-800">
                                                            {hospitalDisplay}
                                                        </h3>

                                                        <span
                                                            className={`rounded-full border px-2.5 py-1 text-sm font-medium ${getOrderStatusClasses(order.status)}`}
                                                        >
                                                            {getOrderStatusLabel(
                                                                order.status
                                                            )}
                                                        </span>

                                                        {scheduledItems.length >
                                                            0 && (
                                                                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-sm font-medium text-indigo-700">
                                                                    <FiCalendar />
                                                                    {scheduledItems.length}{' '}
                                                                    scheduled
                                                                </span>
                                                            )}
                                                    </div>

                                                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                                                        <span>
                                                            {items.length}{' '}
                                                            {items.length === 1
                                                                ? 'test'
                                                                : 'tests'}
                                                        </span>

                                                        {completedCount > 0 && (
                                                            <span className="inline-flex items-center gap-1.5 text-emerald-700">
                                                                <FiCheckCircle />
                                                                {completedCount}{' '}
                                                                completed
                                                            </span>
                                                        )}

                                                        {reportCount > 0 && (
                                                            <span className="inline-flex items-center gap-1.5 text-[#174D49]">
                                                                <FiFileText />
                                                                {reportCount}{' '}
                                                                {reportCount ===
                                                                    1
                                                                    ? 'report'
                                                                    : 'reports'}{' '}
                                                                available
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Test names and per-test schedule */}
                                                    <div className="mt-4 space-y-2">
                                                        {items.map(
                                                            (item, index) => (
                                                                <div
                                                                    key={
                                                                        item.itemId ||
                                                                        `${order.labOrderId}-${index}`
                                                                    }
                                                                    className="flex flex-col gap-2 rounded-lg bg-[#F8FAF9] px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                                                                >
                                                                    <div className="min-w-0">
                                                                        <p className="text-sm font-medium text-gray-800">
                                                                            {item.labTestName ||
                                                                                'Lab test'}
                                                                        </p>

                                                                        <p className="mt-1 text-sm text-gray-500">
                                                                            {[
                                                                                item.labName,
                                                                                item.hospitalName,
                                                                            ]
                                                                                .filter(
                                                                                    Boolean
                                                                                )
                                                                                .join(
                                                                                    ' · '
                                                                                ) ||
                                                                                'Lab details unavailable'}
                                                                        </p>
                                                                    </div>

                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        {isScheduledItem(
                                                                            item
                                                                        ) && (
                                                                                <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-sm font-medium text-indigo-700">
                                                                                    <FiCalendar />
                                                                                    {item.scheduledDate
                                                                                        ? `${formatDate(item.scheduledDate)}${item.scheduledTime ? ` · ${item.scheduledTime}` : ''}`
                                                                                        : item.status ===
                                                                                            'RESCHEDULED'
                                                                                            ? 'Rescheduled'
                                                                                            : 'Scheduled'}
                                                                                </span>
                                                                            )}

                                                                        {item.resultReportUrl && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleOpenReport(item.itemId)}
                                                                                disabled={isOpeningReport}
                                                                                className="inline-flex items-center gap-2 rounded-lg border border-[#C8DED7] bg-[#F5F8F7] px-3 py-2 text-sm font-semibold text-[#174D49] transition hover:bg-[#E8F3EF]"
                                                                            >
                                                                                <FiFileText size={14} /> View Report <FiExternalLink size={10} />
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Amount and details action */}
                                                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#DCE9E6] pt-4 sm:min-w-44 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                                                    <div className="sm:text-right">
                                                        <p className="text-sm text-gray-500">
                                                            Order total
                                                        </p>
                                                        <p className="mt-1 text-lg font-bold text-[#174D49]">
                                                            {formatCurrency(
                                                                order.totalAmount
                                                            )}
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedOrder(
                                                                order
                                                            )
                                                        }
                                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCE9E6] bg-white px-4 py-2.5 text-sm font-medium text-[#174D49] transition hover:bg-[#F5F8F7]"
                                                    >
                                                        View Details
                                                        <FiChevronRight />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {isOrdersFetching && !isOrdersLoading && (
                        <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                            <FiLoader className="animate-spin" />
                            Refreshing your lab orders...
                        </p>
                    )}
                </section>
            </div>

            {/* Book tests modal: existing component remains unchanged */}
            {isBookModalOpen && (
                <LabTestBookModal
                    onClose={() => setIsBookModalOpen(false)}
                    onOrderUpdated={refreshOrders}
                />
            )}

            {/* Past order details modal */}
            {selectedOrder && (
                <LabOrderDetailsModal
                    order={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                    handleOpenReport={handleOpenReport}
                    isOpeningReport={isOpeningReport}
                />
            )}
        </main>
    );
}

export default BookLabTest;