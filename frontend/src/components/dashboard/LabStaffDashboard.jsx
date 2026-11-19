import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
    FiArrowRight,
    FiCalendar,
    FiClock,
    FiAlertCircle,
    FiActivity,
} from 'react-icons/fi';
import { useGetMyLabsQuery } from '../../services/laboratoryApi';
import { useGetLabTestRequestsQuery } from '../../services/labOrderApi';

function getTodayLocal() {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function isOrderScheduled(order) {
    return (
        Boolean(order.scheduledDate && order.scheduledTime) &&
        order.status === 'SCHEDULED'
    );
}

function isOrderPending(order) {
    if (order.resultReportUrl && order.status === 'COMPLETED') return false;
    if (
        ['IN_PROGRESS', 'NO_SHOW', 'RESCHEDULED', 'SCHEDULED'].includes(order.status)
    ) {
        return false;
    }
    return !isOrderScheduled(order);
}

function formatTimeSlot(time) {
    if (!time) return 'Time TBD';
    const [hours, minutes] = time.split(':');
    if (hours === undefined || minutes === undefined) return time;
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatRequestedAt(dateStr) {
    if (!dateStr) return 'Recently';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return 'Recently';
    return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function LabStaffDashboard() {
    const { user } = useSelector((state) => state.auth);
    const navigate = useNavigate();
    const today = getTodayLocal();

    const {
        data: labs,
        isLoading: isLabsLoading,
        isError: isLabsError,
    } = useGetMyLabsQuery(user?.userId, {
        skip: !user?.userId,
    });

    const labList = useMemo(
        () =>
            (labs || []).flatMap((lab) =>
                Object.entries(lab).map(([id, name]) => ({ id, name }))
            ),
        [labs]
    );

    const labIds = useMemo(() => labList.map((lab) => lab.id), [labList]);

    const {
        data: ordersData,
        isLoading: isOrdersLoading,
        isError: isOrdersError,
        refetch,
    } = useGetLabTestRequestsQuery(labIds, {
        skip: labIds.length === 0,
    });

    const orders = useMemo(
        () => (Array.isArray(ordersData) ? ordersData : []),
        [ordersData]
    );

    const getLabName = (labId) =>
        labList.find((lab) => String(lab.id) === String(labId))?.name ||
        'Laboratory';

    const scheduledTodayOrders = useMemo(() => {
        return orders
            .filter((order) => order.scheduledDate?.slice(0, 10) === today)
            .sort((a, b) => (a.scheduledTime || '').localeCompare(b.scheduledTime || ''));
    }, [orders, today]);

    const { pendingCount, recentPendingOrders } = useMemo(() => {
        const pending = orders
            .filter(isOrderPending)
            .sort(
                (a, b) => new Date(b.requestedAt || 0) - new Date(a.requestedAt || 0)
            );

        return {
            pendingCount: pending.length,
            recentPendingOrders: pending.slice(0, 3),
        };
    }, [orders]);

    const isLoading = isLabsLoading || isOrdersLoading;
    const isError = isLabsError || isOrdersError;

    if (isLoading) {
        return (
            <div className="px-6 ">
                <div className="flex items-center justify-center rounded-xl border border-[#DCE9E6] bg-white py-10">
                    <div className="h-7 w-7 animate-spin rounded-full border-4 border-[#DCE9E6] border-t-[#1A6A56]" />
                    <span className="ml-3 text-sm text-gray-500">
                        Loading lab overview...
                    </span>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="px-6 ">
                <div className="rounded-xl border border-red-100 bg-white p-6 text-center">
                    <FiAlertCircle className="mx-auto text-2xl text-red-500" />
                    <p className="mt-2 text-sm font-semibold text-gray-800">
                        Couldn&apos;t load lab orders
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-3 rounded-lg bg-[#174D49] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#1A6A56]"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5 px-6">
            {/* Top Bar: Header + Navigation to /manage-lab */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-bold text-[#174D49]">Lab Overview</h2>
                    <p className="text-md mt-1 text-gray-500">
                        Today&apos;s scheduled tests and pending lab requests
                    </p>
                </div>

                <Link
                    to="/manage-lab"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#174D49] px-4 py-2 text-md font-semibold text-white transition hover:bg-[#1A6A56]"
                >
                    Manage Orders
                    <FiArrowRight size={16} />
                </Link>
            </div>

            {/* 1. Scheduled Today (Rendered on Top) */}
            <section className="rounded-xl border border-[#DCE9E6] bg-white p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <FiCalendar className="text-[#1A6A56]" size={18} />
                        <h3 className="text-xl font-bold text-[#174D49]">
                            Scheduled Today
                        </h3>
                        <span className="rounded-full bg-[#E8F3EF] px-2.5 py-0.5 text-xs font-bold text-[#174D49]">
                            {scheduledTodayOrders.length}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate('/manage-lab')}
                        className="text-md font-semibold text-[#1A6A56] hover:underline"
                    >
                        View all
                    </button>
                </div>

                {scheduledTodayOrders.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#DCE9E6] bg-[#F5F8F7]/60 py-8 text-center text-md text-gray-500">
                        No lab tests scheduled for today.
                    </div>
                ) : (
                    <div className="divide-y divide-[#DCE9E6]">
                        {scheduledTodayOrders.map((order) => (
                            <div
                                key={order.itemId}
                                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                            >
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="rounded bg-[#E8F3EF] px-2 py-0.5 text-sm font-semibold text-[#1A6A56]">
                                            #{order.itemId?.slice(0, 6)}
                                        </span>
                                        <p className="truncate text-md font-semibold text-[#174D49]">
                                            {order.testName || 'Unnamed Test'}
                                        </p>
                                    </div>
                                    <p className="mt-1.5 text-sm text-gray-600">
                                        Created By: {order.requestedByName || 'Patient'} ·{'     Lab:'}
                                        {getLabName(order.labId)}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-sm font-semibold text-indigo-700">
                                        <FiClock size={12} />
                                        {formatTimeSlot(order.scheduledTime)}
                                    </span>
                                    <span className="rounded-full border border-[#DCE9E6] bg-[#F5F8F7] px-2.5 py-0.5 text-sm font-medium text-gray-700">
                                        {order.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* 2. Pending Orders: Total Count + Recent 3 Pending Orders */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* Total Pending Count Card */}
                <section className="flex flex-col justify-between rounded-xl border border-[#DCE9E6] bg-white p-5">
                    <div>
                        <div className="flex items-center justify-between">
                            <span className="text-md font-semibold text-gray-600">
                                Total Pending Orders
                            </span>
                            <span className="rounded-lg bg-amber-50 p-2 text-amber-600">
                                <FiClock size={18} />
                            </span>
                        </div>
                        <p className="mt-3 text-4xl font-bold text-[#174D49]">
                            {pendingCount}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Awaiting scheduling or processing across {labList.length}{' '}
                            {labList.length === 1 ? 'lab' : 'labs'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate('/manage-lab')}
                        className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#174D49] px-3 py-2 text-sm font-semibold text-[#174D49] transition hover:bg-[#EFF6F4]"
                    >
                        Open Pending Queue
                        <FiArrowRight size={15} />
                    </button>
                </section>

                {/* Recent 3 Pending Orders Card */}
                <section className="rounded-xl border border-[#DCE9E6] bg-white p-5 lg:col-span-2">
                    <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FiActivity className="text-[#1A6A56]" size={18} />
                            <h3 className="text-base font-bold text-[#174D49]">
                                Recent Pending Orders
                            </h3>
                        </div>
                        <Link
                            to="/manage-lab"
                            className="inline-flex items-center gap-1 text-md font-semibold text-[#1A6A56] hover:underline"
                        >
                            Manage all
                            <FiArrowRight size={14} />
                        </Link>
                    </div>

                    {recentPendingOrders.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-[#DCE9E6] bg-[#F5F8F7]/60 py-8 text-center text-sm text-gray-500">
                            No pending lab orders right now.
                        </div>
                    ) : (
                        <div className="divide-y divide-[#DCE9E6]">
                            {recentPendingOrders.map((order) => (
                                <div
                                    key={order.itemId}
                                    className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-1"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-[#174D49]">
                                            {order.testName || 'Unnamed Test'}
                                        </p>
                                        <p className="text-xs text-gray-600">
                                            {order.requestedByName || 'Patient'} ·{' '}
                                            {getLabName(order.labId)}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span className="text-xs text-gray-500">
                                            {formatRequestedAt(order.requestedAt)}
                                        </span>
                                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                                            Pending
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default LabStaffDashboard;