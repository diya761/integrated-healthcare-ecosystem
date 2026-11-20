import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
    BsArrowRight,
    BsClock,
    BsShop,
    BsExclamationCircle,
} from 'react-icons/bs';
import { FaHospital } from 'react-icons/fa';
import { useGetMyPharmaciesQuery, useViewInventoryQuery } from '../../services/pharmacyApi';
import { useViewAllOrdersPharmacyQuery } from '../../services/pharmacyOrder';
import PermissionGuard from '../auth/PermissionGuard';
import { TbChecklist, TbUsers } from 'react-icons/tb';
import ViewPharmacyStaffDetails from '../pharmacy/ViewPharmacyStaffDetails';
import { GoAlertFill } from 'react-icons/go';

function PharmacyOverviewCard({ pharmacy }) {
    const [viewStaffDetails, setViewStaffDetails] = useState(false);
    const [selectedPharmacy, setSelectedPharmacy] = useState(null);

    const { data: ordersData, isLoading, isError } = useViewAllOrdersPharmacyQuery(
        pharmacy.pharmacyId,
        { skip: !pharmacy?.pharmacyId }
    );

    const { data: inventory } = useViewInventoryQuery(pharmacy.pharmacyId, {
        skip: !pharmacy?.pharmacyId,
    });

    const lowStockItems = useMemo(() => {
        const items = inventory?.items ?? [];
        return items.filter((item) => {
            const stock = Number(item?.stockQuantity);
            const threshold = Number(item?.restockIndicatorLevel);
            return Number.isFinite(stock) && Number.isFinite(threshold) && stock <= threshold;
        });
    }, [inventory?.items]);

    const orders = useMemo(() => {
        if (!ordersData) return [];
        return Array.isArray(ordersData) ? ordersData : [ordersData];
    }, [ordersData]);

    const { pendingCount, recentPendingOrders } = useMemo(() => {
        const pending = orders
            .filter((order) => order.status?.toUpperCase() === 'PENDING')
            .sort(
                (a, b) =>
                    new Date(b.submittedAt || b.createdAt || 0) -
                    new Date(a.submittedAt || a.createdAt || 0)
            );

        return {
            pendingCount: pending.length,
            recentPendingOrders: pending.slice(0, 3),
        };
    }, [orders]);

    const isActive = pharmacy.active === true;

    const handleStaffDetails = (pharmacy) => {
        setViewStaffDetails(true);
        setSelectedPharmacy(pharmacy);
    };

    return (
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-[#dce9e6]">
            {/* Card Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-[#f3f8f6] to-white p-5">
                <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#dce9e6] bg-white text-[#174d49] shadow-sm">
                        <FaHospital size={20} />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-bold text-slate-900">
                                {pharmacy.pharmacyName || 'Unnamed Pharmacy'}
                            </h3>
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${isActive
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : 'border-rose-200 bg-rose-50 text-rose-700'
                                    }`}
                            >
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-rose-500'
                                        }`}
                                />
                                {isActive ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                        <p className="mt-0.5 text-sm text-slate-600">
                            {[pharmacy.address?.city, pharmacy.address?.state]
                                .filter(Boolean)
                                .join(', ') || 'Location not provided'}
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <PermissionGuard permission="VIEW_ALL_PHARMACY_USERS">
                            <button
                                type="button"
                                disabled={!isActive}
                                onClick={() => handleStaffDetails(pharmacy)}
                                className={`group inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 sm:w-auto ${isActive
                                    ? 'border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-[0.98] focus:ring-[#174d49]'
                                    : 'cursor-not-allowed border-slate-200/80 bg-slate-50 text-slate-400 opacity-75'
                                    }`}
                            >
                                <TbUsers
                                    size={18}
                                    className={
                                        isActive
                                            ? 'text-slate-500 transition-colors group-hover:text-[#123e3b]'
                                            : 'text-slate-400'
                                    }
                                />
                                <span>Staff Details</span>
                            </button>
                        </PermissionGuard>

                        <PermissionGuard permission="MANAGE_PHARMACY_INVENTORY">
                            <Link
                                to={isActive ? `/pharmacy-inventory/${pharmacy.pharmacyId}` : '#'}
                                aria-disabled={!isActive}
                                tabIndex={isActive ? 0 : -1}
                                onClick={(e) => !isActive && e.preventDefault()}
                                className={`group inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 sm:w-auto ${isActive
                                    ? 'border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-[0.98] focus:ring-[#174d49]'
                                    : 'pointer-events-none cursor-not-allowed border-slate-200/80 bg-slate-50 text-slate-400 opacity-75'
                                    }`}
                            >
                                <TbChecklist
                                    size={18}
                                    className={
                                        isActive
                                            ? 'text-slate-500 transition-colors group-hover:text-[#123e3b]'
                                            : 'text-slate-400'
                                    }
                                />
                                <span>Manage Inventory</span>
                            </Link>
                        </PermissionGuard>
                    </div>

                    <Link
                        to={`/pharmacy/orders/${pharmacy.pharmacyId}`}
                        state={{ pharmacyId: pharmacy.pharmacyId }}
                        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#174d49] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#123e3b] hover:shadow active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#174d49] focus:ring-offset-2 sm:w-auto"
                    >
                        <span>Manage {pharmacy.pharmacyName}</span>
                        <BsArrowRight
                            size={15}
                            className="transition-transform group-hover:translate-x-0.5"
                        />
                    </Link>
                </div>
            </div>

            {/* Restock Alert */}
            <PermissionGuard permission="MANAGE_PHARMACY_INVENTORY">
                {lowStockItems.length > 0 && (
                    <div
                        role="alert"
                        className="mx-5 mt-2 flex flex-col justify-between gap-3 rounded-xl border border-rose-200/90 bg-rose-50/80 p-3.5 sm:flex-row sm:items-center"
                    >
                        <div className="flex items-start gap-3 sm:items-center">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-200/80 bg-white text-rose-600 shadow-2xs">
                                <GoAlertFill size={18} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-md font-bold text-rose-950">
                                    {lowStockItems.length}{' '}
                                    {lowStockItems.length === 1 ? 'medicine needs' : 'medicines need'}{' '}
                                    restocking
                                </p>
                                <p className="text-sm text-rose-800">
                                    Stock has reached or fallen below the configured threshold.
                                </p>
                            </div>
                        </div>

                        {isActive && (
                            <Link
                                to={`/pharmacy-inventory/${pharmacy.pharmacyId}`}
                                className="group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-sm font-semibold text-rose-800 shadow-2xs transition hover:border-rose-300 hover:bg-rose-100/50"
                            >
                                <span>Review Inventory</span>
                                <BsArrowRight
                                    size={12}
                                    className="transition-transform group-hover:translate-x-0.5"
                                />
                            </Link>
                        )}
                    </div>
                )}
            </PermissionGuard>

            {/* Pending Orders Summary & Recent List */}
            <div className="p-5">
                {isLoading ? (
                    <div className="py-6 text-center text-sm text-slate-500">
                        Loading orders...
                    </div>
                ) : isError ? (
                    <div className="py-6 text-center text-sm text-rose-600">
                        Unable to load orders for this pharmacy.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {/* Pending Orders Count */}
                        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-[#f8fbfa] p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                    Pending Orders
                                </span>
                                <span className="rounded-lg bg-amber-50 p-1.5 text-amber-700">
                                    <BsClock size={15} />
                                </span>
                            </div>
                            <p className="mt-2 text-3xl font-bold text-[#174d49]">
                                {pendingCount}
                            </p>
                            <Link
                                to={`/pharmacy/orders/${pharmacy.pharmacyId}`}
                                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#174d49] hover:underline"
                            >
                                View all orders <BsArrowRight size={12} />
                            </Link>
                        </div>

                        {/* Recent Pending Orders */}
                        <div className="md:col-span-2">
                            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                                Recent Pending Orders
                            </p>

                            {recentPendingOrders.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-sm text-slate-500">
                                    No pending orders for this pharmacy.
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white px-3.5">
                                    {recentPendingOrders.map((order) => (
                                        <div
                                            key={order.orderId}
                                            className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                                        >
                                            <div className="min-w-0">
                                                <span className="font-mono font-bold text-slate-900">
                                                    #{order.orderId?.slice(0, 8)}
                                                </span>
                                                <span className="mx-2 text-slate-300">·</span>
                                                <span className="text-slate-700">
                                                    {order.patientEmail || 'Patient'}
                                                </span>
                                            </div>

                                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                                                Pending
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {viewStaffDetails && selectedPharmacy && (
                <ViewPharmacyStaffDetails
                    pharmacy={selectedPharmacy}
                    onClose={() => setViewStaffDetails(false)}
                />
            )}
        </article>
    );
}

function PharmacyDashboard() {
    const { user } = useSelector((state) => state.auth);

    const {
        data: myPharmacies,
        isLoading,
        isError,
        refetch,
    } = useGetMyPharmaciesQuery(user?.userId, {
        skip: !user?.userId,
    });

    const pharmacies = Array.isArray(myPharmacies) ? myPharmacies : [];

    if (isLoading) {
        return (
            <div className="px-6 pb-4">
                <div className="h-44 animate-pulse rounded-2xl border border-slate-100 bg-white" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="px-6 pb-4">
                <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center">
                    <BsExclamationCircle className="mx-auto text-2xl text-rose-600" />
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                        Unable to load linked pharmacies
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-3 rounded-xl bg-[#174d49] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123e3b]"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 px-6 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-bold text-[#174d49]">
                        My Pharmacies
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Pending orders and quick management across your linked pharmacies
                    </p>
                </div>

                <Link
                    to="/manage-pharmacy"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#174d49] bg-white px-4 py-2 text-sm font-semibold text-[#174d49] transition hover:bg-[#f4f8f6]"
                >
                    Manage Pharmacies
                    <BsArrowRight size={15} />
                </Link>
            </div>

            {pharmacies.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#cbdcd8] bg-[#f8fbfa] p-8 text-center">
                    <BsShop className="mx-auto text-3xl text-[#174d49]" />
                    <p className="mt-2 text-sm font-semibold text-slate-900">
                        No pharmacies linked yet
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {pharmacies.map((pharmacy) => (
                        <PharmacyOverviewCard
                            key={pharmacy.pharmacyId}
                            pharmacy={pharmacy}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default PharmacyDashboard;