import React, { useMemo, useState } from 'react';
import {
    FiShoppingBag,
    FiShoppingCart,
    FiClock,
    FiPackage,
    FiChevronRight,
    FiCalendar,
    FiMapPin,
    FiRefreshCw,
    FiX,
    FiEye,
    FiPlus,
    FiAlertCircle
} from 'react-icons/fi';
import { useSelector } from 'react-redux';
import { useViewAllOrdersPatientQuery } from '../../services/pharmacyOrder';
import DraftPharmacyOrder from '../appointment/DraftPharmacyOrder';
import MedicineOrderModal from './MedicineOrderModal';


const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return 'Date unavailable';

    return parsedDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
};

const formatAmount = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);

const getStatusStyle = (status) => {
    const styles = {
        COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
        NOT_AVAILABLE: 'bg-blue-50 text-blue-700 border-blue-200',
        PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
        CANCELLED: 'bg-red-50 text-red-700 border-red-200',
        REJECTED: 'bg-red-50 text-red-700 border-red-200',
        DRAFT: 'bg-teal-50 text-teal-700 border-teal-200'
    };

    return styles[status] ||
        'bg-gray-50 text-gray-600 border-gray-200';
};

const formatStatus = (status) => {
    if (!status) return 'Unknown';

    return status
        .toLowerCase()
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

function OrderMedicines() {
    const { user } = useSelector((state) => state.auth);

    const [viewDraftOrder, setViewDraftOrder] = useState(false);
    const [showMedicineModal, setShowMedicineModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const {
        data: orders,
        isLoading: orderLoading,
        isError: isOrderError,
        error: orderError,
        refetch: refetchOrder
    } = useViewAllOrdersPatientQuery(user?.userId, {
        skip: !user?.userId
    });

    const allOrders = Array.isArray(orders) ? orders : [];

    const { draftOrders, pastOrders } = useMemo(() => {
        const drafts = [];
        const history = [];

        allOrders.forEach((order) => {
            const status = String(order?.status || '').toUpperCase();

            if (status === 'DRAFT' || order?.isDraft === true) {
                drafts.push(order);
            } else {
                history.push(order);
            }
        });

        drafts.sort((a, b) => {
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });

        history.sort((a, b) => {
            return new Date(b.submittedAt || b.createdAt || 0) -
                new Date(a.submittedAt || a.createdAt || 0);
        });

        return {
            draftOrders: drafts,
            pastOrders: history
        };
    }, [allOrders]);

    const onCloseDraft = () => {
        setViewDraftOrder(false);
        refetchOrder();
    };

    const onCloseMedicineModal = () => {
        setShowMedicineModal(false);
        refetchOrder();
    };

    const totalDraftItems = draftOrders.reduce((total, order) => {
        return total + (Array.isArray(order.items) ? order.items.length : 0);
    }, 0);

    const totalDraftAmount = draftOrders.reduce((total, order) => {
        return total + (Number(order.totalAmount) || 0);
    }, 0);

    return (
        <div className="min-h-screen bg-[#F5F8F7] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-6">

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F3EF] text-[#174D49]">
                                <FiShoppingBag size={23} />
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold text-[#174D49] sm:text-3xl">
                                    My Medicine Orders
                                </h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    Manage your cart and track your pharmacy orders.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowMedicineModal(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1A6A56] focus:outline-none focus:ring-2 focus:ring-[#1A6A56] focus:ring-offset-2"
                    >
                        <FiPlus size={18} />
                        Order Medicines
                    </button>
                </div>

                {draftOrders.length > 0 && (
                    <section className="overflow-hidden rounded-2xl border border-[#C8E3D9] bg-white shadow-sm">
                        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                                    <FiShoppingCart size={22} />
                                </div>

                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-lg font-bold text-[#174D49]">
                                            Your Cart
                                        </h2>

                                        <span className="rounded-full bg-[#E8F3EF] px-2.5 py-1 text-xs font-semibold text-[#174D49]">
                                            {totalDraftItems} {totalDraftItems === 1 ? 'item' : 'items'}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Your medicine order hasn't been placed yet.
                                        Review your items and quantities before checkout.
                                    </p>

                                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                                        <span className="text-gray-500">
                                            {draftOrders.length} {draftOrders.length === 1 ? 'pharmacy' : 'pharmacy orders'}
                                        </span>

                                        <span className="font-semibold text-[#174D49]">
                                            Current total: {formatAmount(totalDraftAmount)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setViewDraftOrder(true)}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#174D49] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1A6A56]"
                            >
                                View Cart
                                <FiChevronRight size={18} />
                            </button>
                        </div>
                    </section>
                )}

                <section className="overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-[#E8EFED] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div>
                            <h2 className="text-lg font-bold text-[#174D49]">
                                Order History
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                View your previous medicine orders and their details.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="rounded-full bg-[#F5F8F7] px-3 py-1.5 text-sm font-medium text-gray-600">
                                {pastOrders.length} {pastOrders.length === 1 ? 'order' : 'orders'}
                            </span>

                            <button
                                type="button"
                                onClick={refetchOrder}
                                disabled={orderLoading}
                                aria-label="Refresh orders"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE9E6] text-[#174D49] transition hover:bg-[#F5F8F7] disabled:opacity-50"
                            >
                                <FiRefreshCw
                                    size={16}
                                    className={orderLoading ? 'animate-spin' : ''}
                                />
                            </button>
                        </div>
                    </div>

                    {orderLoading ? (
                        <div className="flex flex-col items-center justify-center px-6 py-16">
                            <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#DCE9E6] border-t-[#174D49]" />
                            <p className="mt-4 text-sm text-gray-500">
                                Loading your orders...
                            </p>
                        </div>
                    ) : isOrderError ? (
                        <div className="flex flex-col items-center px-6 py-14 text-center">
                            <FiAlertCircle size={34} className="text-red-500" />

                            <h3 className="mt-3 font-semibold text-gray-800">
                                Unable to load your orders
                            </h3>

                            <p className="mt-1 max-w-md text-sm text-gray-500">
                                {orderError?.data?.message ||
                                    'Something went wrong while fetching your pharmacy orders.'}
                            </p>

                            <button
                                type="button"
                                onClick={refetchOrder}
                                className="mt-4 rounded-lg bg-[#174D49] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1A6A56]"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : pastOrders.length === 0 ? (
                        <div className="flex flex-col items-center px-6 py-14 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F8F7] text-[#174D49]">
                                <FiPackage size={29} />
                            </div>

                            <h3 className="mt-4 text-base font-semibold text-gray-800">
                                No previous orders
                            </h3>

                            <p className="mt-1 max-w-sm text-sm text-gray-500">
                                Your placed medicine orders will appear here.
                            </p>

                            <button
                                type="button"
                                onClick={() => setShowMedicineModal(true)}
                                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1A6A56]"
                            >
                                <FiPlus size={16} />
                                Order Medicines
                            </button>
                        </div>
                    ) : (
                        <div className="divide-y divide-[#E8EFED]">
                            {pastOrders.map((order) => (
                                <div
                                    key={order.orderId}
                                    className="flex flex-col gap-4 px-5 py-5 transition hover:bg-[#FBFDFC] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                >
                                    <div className="flex min-w-0 items-start gap-4">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5F8F7] text-[#174D49]">
                                            <FiPackage size={21} />
                                        </div>

                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-gray-800">
                                                    {order.pharmacyName || 'Pharmacy Order'}
                                                </h3>

                                                <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(String(order.status || '').toUpperCase())}`}>
                                                    {formatStatus(order.status)}
                                                </span>
                                            </div>

                                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-500">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <FiCalendar size={14} />
                                                    {formatDate(order.submittedAt || order.createdAt)}
                                                </span>

                                                <span className="inline-flex items-center gap-1.5">
                                                    <FiPackage size={14} />
                                                    {(order.items || []).length} {(order.items || []).length === 1 ? 'item' : 'items'}
                                                </span>
                                            </div>

                                            {order.hospitalName && (
                                                <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
                                                    <FiMapPin size={13} />
                                                    {order.hospitalName}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                                        <div className="sm:text-right">
                                            <p className="text-xs text-gray-500">
                                                Order total
                                            </p>
                                            <p className="mt-1 font-bold text-[#174D49]">
                                                {formatAmount(order.totalAmount)}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedOrder(order)}
                                            className="inline-flex items-center gap-2 rounded-lg border border-[#DCE9E6] px-3.5 py-2.5 text-sm font-semibold text-[#174D49] transition hover:border-[#174D49] hover:bg-[#F5F8F7]"
                                        >
                                            <FiEye size={16} />
                                            Details
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {viewDraftOrder && (
                <DraftPharmacyOrder
                    orders={draftOrders}
                    onClose={onCloseDraft}
                />
            )}

            {showMedicineModal && (
                <MedicineOrderModal
                    onClose={onCloseMedicineModal}
                    onOrderUpdated={refetchOrder}
                />
            )}

            {selectedOrder && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedOrder(null);
                        }
                    }}
                >
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#E8EFED] px-5 py-4 sm:px-6">
                            <div>
                                <h2 className="text-lg font-bold text-[#174D49]">
                                    Order Details
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    {selectedOrder.pharmacyName || 'Pharmacy Order'}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedOrder(null)}
                                aria-label="Close order details"
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        <div className="max-h-[calc(90vh-150px)] space-y-5 overflow-y-auto p-5 sm:p-6">
                            <div className="grid grid-cols-2 gap-4 rounded-xl bg-[#F5F8F7] p-4">
                                <div>
                                    <p className="text-xs text-gray-500">Order Date</p>
                                    <p className="mt-1 text-sm font-semibold text-gray-800">
                                        {formatDate(selectedOrder.submittedAt || selectedOrder.createdAt)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">Status</p>
                                    <span className={`mt-1 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(String(selectedOrder.status || '').toUpperCase())}`}>
                                        {formatStatus(selectedOrder.status)}
                                    </span>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">Hospital</p>
                                    <p className="mt-1 text-sm font-semibold text-gray-800">
                                        {selectedOrder.hospitalName || 'Not specified'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">Pharmacy</p>
                                    <p className="mt-1 text-sm font-semibold text-gray-800">
                                        {selectedOrder.pharmacyName || 'Not specified'}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h3 className="mb-3 font-semibold text-gray-800">
                                    Ordered Medicines
                                </h3>

                                {!selectedOrder.items?.length ? (
                                    <p className="rounded-lg border border-dashed border-[#DCE9E6] p-5 text-center text-sm text-gray-500">
                                        No item details are available for this order.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {selectedOrder.items.map((item, index) => (
                                            <div
                                                key={item.orderItemId || index}
                                                className="rounded-xl border border-[#E8EFED] p-4"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <p className="font-semibold text-gray-800">
                                                                {item.dispensedMedicineName || item.medicineName || item.medicine?.brandName || 'Medicine'}
                                                            </p>
                                                            {selectedOrder.status !== "IN_PROGRESS" && <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusStyle(String(item.status || '').toUpperCase())}`}>
                                                                {formatStatus(item.status)}
                                                            </span>}
                                                        </div>


                                                        {item.pharmacyName && (
                                                            <p className="mt-1 text-xs text-gray-500">
                                                                {item.pharmacyName}
                                                            </p>
                                                        )}

                                                        <p className="mt-2 text-sm text-gray-500">
                                                            Quantity: {item.dispensedQuantity ??
                                                                item.requestedQuantity ??
                                                                item.quantity ??
                                                                'N/A'}
                                                        </p>
                                                    </div>

                                                    <p className="shrink-0 font-semibold text-[#174D49]">
                                                        {formatAmount(
                                                            item.totalPrice ??
                                                            item.subtotal ??
                                                            (Number(item.unitPrice) *
                                                                Number(item.dispensedQuantity ??
                                                                    item.requestedQuantity ??
                                                                    item.quantity ?? 0))
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-between border-t border-[#E8EFED] pt-4">
                                <span className="font-semibold text-gray-700">
                                    Total Amount
                                </span>
                                <span className="text-xl font-bold text-[#174D49]">
                                    {formatAmount(selectedOrder.totalAmount)}
                                </span>
                            </div>
                        </div>

                        <div className="flex justify-end border-t border-[#E8EFED] px-5 py-4 sm:px-6">
                            <button
                                type="button"
                                onClick={() => setSelectedOrder(null)}
                                className="rounded-lg bg-[#174D49] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A6A56]"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default OrderMedicines;