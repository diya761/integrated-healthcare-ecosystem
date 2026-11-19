import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import {
    FiEye,
    FiTrash2,
    FiX,
    FiSearch,
    FiCalendar,
    FiPlus,
    FiMinus,
    FiShoppingCart,
    FiUser,
    FiMail,
    FiFileText,
    FiActivity,
    FiRefreshCw,
    FiLoader,
    FiCheckCircle,
    FiAlertCircle,
    FiClock,
} from 'react-icons/fi';

import {
    useViewDraftLabOrdersByStaffQuery,
    useViewLabOrderQuery,
    useDeleteLabOrderMutation,
    useCreateLabOrderMutation,
    useRemoveLabOrderItemMutation,
    useConfirmLabOrderMutation,
} from '../../services/labOrderApi';

import {
    useGetLabTestsQuery,
    useGetMyLabsQuery,
} from '../../services/laboratoryApi';


function MyDraftLabOrders({
    labList: propLabList,
    selectedLabId: propSelectedLabId,
    onOrderSubmitted,
}) {
    const { user } = useSelector((state) => state.auth);

    const {
        data: draftData,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useViewDraftLabOrdersByStaffQuery(user?.userId, {
        skip: !user?.userId,
    });

    // Fetch labs only if not already provided by parent
    const { data: myLabsData } = useGetMyLabsQuery(user?.userId, {
        skip: !user?.userId || Array.isArray(propLabList),
    });

    const [deleteLabOrder, { isLoading: isDeleting }] =
        useDeleteLabOrderMutation();

    const [activeLabId, setActiveLabId] = useState(propSelectedLabId || 'all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDate, setSelectedDate] = useState('');

    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [deletingOrderId, setDeletingOrderId] = useState(null);
    const [pageError, setPageError] = useState('');

    useEffect(() => {
        if (propSelectedLabId !== undefined) {
            setActiveLabId(propSelectedLabId);
        }
    }, [propSelectedLabId]);

    const labList = useMemo(() => {
        if (Array.isArray(propLabList)) return propLabList;
        if (!Array.isArray(myLabsData)) return [];

        return myLabsData.flatMap((lab) =>
            Object.entries(lab)?.map(([id, name]) => ({
                id,
                name,
            }))
        );
    }, [propLabList, myLabsData]);

    const draftOrders = useMemo(() => {
        if (Array.isArray(draftData)) return draftData;
        if (Array.isArray(draftData?.data)) return draftData.data;
        if (Array.isArray(draftData?.content)) return draftData.content;
        if (Array.isArray(draftData?.orders)) return draftData.orders;

        return [];
    }, [draftData]);

    // Resolve laboratory metadata (id & name) for any draft order shape
    const resolveOrderLab = (order) => {
        const rawLabId =
            order.labId ??
            order.orderItems?.[0]?.labId ??
            null;

        const rawLabName =
            order.labName ??
            order.orderItems?.[0]?.labName ??
            '';

        const matchedById =
            rawLabId != null
                ? labList.find((l) => String(l.id) === String(rawLabId))
                : null;

        const matchedByName =
            !matchedById && rawLabName
                ? labList.find(
                    (l) =>
                        String(l.name).trim().toLowerCase() ===
                        String(rawLabName).trim().toLowerCase()
                )
                : null;

        const matched = matchedById || matchedByName;

        return {
            id: matched?.id ?? (rawLabId != null ? String(rawLabId) : null),
            name: matched?.name || rawLabName || 'Laboratory',
        };
    };

    const extractOrderDate = (order) => {
        const rawDate =
            order.createdAt ??
            order.requestedAt ??
            order.orderDate ??
            order.updatedAt ??
            '';
        return rawDate ? String(rawDate).slice(0, 10) : '';
    };

    const formatDate = date => {
        if (!date) return 'Not available';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Not available';
        }

        return parsedDate.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatTime = date => {
        if (!date) return '';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return '';
        }

        return parsedDate.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Per-lab draft counts
    const labCounts = useMemo(() => {
        const counts = { all: draftOrders.length };
        labList.forEach((lab) => {
            counts[String(lab.id)] = 0;
        });

        draftOrders.forEach((order) => {
            const { id } = resolveOrderLab(order);
            if (id && counts[String(id)] !== undefined) {
                counts[String(id)]++;
            }
        });

        return counts;
    }, [draftOrders, labList]);

    // Filtered & sorted draft orders
    const filteredDrafts = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return draftOrders
            .filter((order) => {
                // Lab filter
                if (activeLabId !== 'all') {
                    const { id } = resolveOrderLab(order);
                    if (String(id) !== String(activeLabId)) {
                        return false;
                    }
                }

                // Date filter
                if (selectedDate) {
                    const orderDate = extractOrderDate(order);
                    if (orderDate !== selectedDate) {
                        return false;
                    }
                }

                // Search filter (Order ID, Patient Email, or Test Name)
                if (query) {
                    const orderId = String(
                        order.labOrderId ?? order.orderId ?? order.id ?? ''
                    ).toLowerCase();
                    const email = String(order.patientEmail ?? '').toLowerCase();
                    const testNames = (order.orderItems ?? [])
                        ?.map((item) =>
                            String(item.testName ?? item.labTestName ?? '').toLowerCase()
                        )
                        .join(' ');

                    const matchesSearch =
                        orderId.includes(query) ||
                        email.includes(query) ||
                        testNames.includes(query);

                    if (!matchesSearch) return false;
                }

                return true;
            })
            .sort((a, b) => {
                const dateA = new Date(a.createdAt ?? a.requestedAt ?? 0);
                const dateB = new Date(b.createdAt ?? b.requestedAt ?? 0);
                return dateB - dateA;
            });
    }, [draftOrders, activeLabId, selectedDate, searchQuery, labList]);

    const hasActiveFilters =
        activeLabId !== 'all' ||
        searchQuery.trim() !== '' ||
        selectedDate !== '';

    const clearFilters = () => {
        setActiveLabId('all');
        setSearchQuery('');
        setSelectedDate('');
    };

    const getErrorMessage = (err, fallback) =>
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        fallback;

    const handleDelete = async (order) => {
        const orderId =
            order.labOrderId ??
            order.orderId ??
            order.id;

        if (!orderId) {
            setPageError('Unable to identify this draft.');
            return;
        }

        const shouldDelete = window.confirm(
            'Are you sure you want to delete this draft order?'
        );

        if (!shouldDelete) return;

        setPageError('');
        setDeletingOrderId(orderId);

        try {
            await deleteLabOrder({ labOrderId: orderId }).unwrap();
            await refetch();
        } catch (err) {
            setPageError(
                getErrorMessage(err, 'Unable to delete the draft.')
            );
        } finally {
            setDeletingOrderId(null);
        }
    };

    return (
        <div className="space-y-4">

            {/* Laboratory Tabs & Refresh Bar */}
            {labList.length > 0 && (
                <section className="rounded-xl border border-[#DCE9E6] bg-white p-3 sm:p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
                            <button
                                type="button"
                                onClick={() => setActiveLabId('all')}
                                className={`min-w-fit rounded-lg border px-4.5 py-2 text-left transition ${activeLabId === 'all'
                                    ? 'border-[#174D49] bg-[#174D49] text-white'
                                    : 'border-[#DCE9E6] bg-white text-gray-900 hover:bg-[#F5FAF8]'
                                    }`}
                            >
                                <span className="block text-md font-semibold">
                                    All Laboratories
                                </span>
                                <span
                                    className={`mt-0.5 block text-sm ${activeLabId === 'all'
                                        ? 'text-emerald-100'
                                        : 'text-gray-600'
                                        }`}
                                >
                                    {labCounts.all || 0}{' '}
                                    {labCounts.all === 1 ? 'draft' : 'drafts'}
                                </span>
                            </button>

                            {labList?.map((lab) => {
                                const isSelected =
                                    String(activeLabId) === String(lab.id);
                                const count = labCounts[String(lab.id)] || 0;

                                return (
                                    <button
                                        key={lab.id}
                                        type="button"
                                        onClick={() => setActiveLabId(lab.id)}
                                        className={`min-w-fit rounded-lg border px-4.5 py-2 text-left transition ${isSelected
                                            ? 'border-[#174D49] bg-[#174D49] text-white'
                                            : 'border-[#DCE9E6] bg-white text-gray-900 hover:bg-[#F5FAF8]'
                                            }`}
                                    >
                                        <span className="block max-w-48 truncate text-md font-semibold">
                                            {lab.name}
                                        </span>
                                        <span
                                            className={`mt-0.5 block text-sm ${isSelected
                                                ? 'text-emerald-100'
                                                : 'text-gray-600'
                                                }`}
                                        >
                                            {count} {count === 1 ? 'draft' : 'drafts'}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={refetch}
                            disabled={isLoading || isFetching}
                            className="inline-flex shrink-0 items-center justify-center gap-2 self-end rounded-lg border border-[#DCE9E6] bg-white px-3.5 py-2 text-sm font-semibold text-[#174D49] transition hover:bg-[#EFF6F4] disabled:cursor-not-allowed disabled:opacity-60 sm:self-start"
                        >
                            <FiRefreshCw
                                className={isLoading || isFetching ? 'animate-spin' : ''}
                            />
                            Refresh
                        </button>
                    </div>
                </section>
            )}

            {/* Search & Date Filter Bar */}
            <section className="rounded-xl border border-[#DCE9E6] bg-white p-3 sm:p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 sm:max-w-md">
                        <FiSearch
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                            size={16}
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by order ID, patient email, or test..."
                            className="w-full rounded-xl border border-[#DCE9E6] bg-white py-2 pl-9 pr-3 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-500 hover:border-[#B5D4CB] focus:border-[#1A6A56] focus:ring-4 focus:ring-[#1A6A56]/10"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative w-full sm:w-44">
                            <FiCalendar
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#1A6A56]"
                                size={16}
                            />
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full rounded-xl border border-[#DCE9E6] bg-white py-2 pl-9 pr-3 text-sm text-gray-700 outline-none transition-all hover:border-[#B5D4CB] focus:border-[#1A6A56] focus:ring-4 focus:ring-[#1A6A56]/10"
                            />
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#DCE9E6] bg-[#F5FAF8] px-3 py-2 text-sm font-semibold text-[#1A6A56] transition hover:bg-[#E8F3EF]"
                            >
                                <FiX size={15} />
                                Clear
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* Error message */}
            {pageError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <FiAlertCircle className="mt-0.5 shrink-0" />
                    {pageError}
                </div>
            )}

            {/* Results Counter */}
            {!isLoading && !isError && draftOrders.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 pl-2">
                    <p className="text-sm text-gray-500">
                        Showing {filteredDrafts.length} of {draftOrders.length} draft{' '}
                        {draftOrders.length === 1 ? 'order' : 'orders'}
                        {activeLabId !== 'all' &&
                            ` · ${labList.find((l) => String(l.id) === String(activeLabId))?.name || 'Laboratory'}`}
                    </p>
                    <span className="rounded-lg border border-[#DCE9E6] bg-white px-3 py-1.5 text-sm font-semibold text-[#174D49]">
                        {filteredDrafts.length} results
                    </span>
                </div>
            )}

            {/* Draft orders table */}
            <div className="overflow-hidden rounded-xl border border-[#DCE9E6] bg-white">

                {isLoading ? (
                    <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#174D49]">
                        <FiLoader className="animate-spin" />
                        Loading draft orders...
                    </div>
                ) : isError ? (
                    <div className="p-8 text-center text-sm text-red-600">
                        {getErrorMessage(
                            error,
                            'Unable to load draft orders.'
                        )}
                    </div>
                ) : filteredDrafts.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F3EF] text-2xl text-[#174D49]">
                            <FiFileText />
                        </div>

                        <h3 className="font-semibold text-[#174D49]">
                            No draft orders found
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            {hasActiveFilters
                                ? 'Try adjusting your laboratory, date, or search filters.'
                                : 'Orders saved as drafts will appear here.'}
                        </p>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-3 text-sm font-semibold text-[#1A6A56] hover:underline"
                            >
                                Clear all filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">

                            <thead className="border-b border-[#DCE9E6] bg-[#E8F3EF]/30 text-xs font-bold uppercase tracking-wider text-[#174D49]">
                                <tr>
                                    <th className="px-5 py-4">Order ID</th>
                                    <th className="px-5 py-4">Patient Email</th>
                                    <th className="px-5 py-4">Laboratory</th>
                                    <th className="px-5 py-4">Created Date</th>
                                    <th className="px-5 py-4">Tests</th>
                                    <th className="px-5 py-4">Total Amount</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4 text-center">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#DCE9E6]">
                                {filteredDrafts?.map((order) => {
                                    const orderId =
                                        order.labOrderId ??
                                        order.orderId ??
                                        order.id;

                                    const items = order.orderItems ?? [];
                                    const { name: labName } = resolveOrderLab(order);
                                    const createdDate =
                                        order.createdAt ??
                                        order.requestedAt ??
                                        order.orderDate;

                                    return (
                                        <tr
                                            key={orderId}
                                            className="transition hover:bg-[#E8F3EF]/10"
                                        >
                                            <td className="px-3 py-4 font-semibold text-md">
                                                <div className="flex p-2 shrink-0 items-center justify-center rounded-lg bg-[#E8F3EF] text-[#1A6A56]">
                                                    #{orderId?.slice(0, 6)}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-gray-700">
                                                {order.patientEmail || '—'}
                                            </td>

                                            <td className="px-5 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center rounded-full border border-[#DCE9E6] bg-[#E8F3EF]/40 px-2.5 py-0.5 text-xs font-medium text-[#174D49]">
                                                    {labName}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="inline-flex items-center gap-1 text-gray-800">
                                                        <FiCalendar size={12} className="text-[#1A6A56]" />
                                                        {formatDate(createdDate)}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 text-[12px] text-gray-600">
                                                        <FiClock size={12} className="text-[#1A6A56]" />
                                                        {formatTime(createdDate) || 'Time unavailable'}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {items.length}{' '}
                                                {items.length === 1 ? 'test' : 'tests'}
                                            </td>

                                            <td className="px-5 py-4 font-semibold text-[#174D49]">
                                                ₹{Number(
                                                    order.totalAmount ?? 0
                                                ).toLocaleString('en-IN', {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                })}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                                    Draft
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedOrderId(orderId)
                                                        }
                                                        title="View & edit draft"
                                                        className="rounded-lg p-2 text-[#1A6A56] transition hover:bg-[#E8F3EF]"
                                                    >
                                                        <FiEye size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(order)}
                                                        disabled={
                                                            isDeleting &&
                                                            String(deletingOrderId) === String(orderId)
                                                        }
                                                        title="Delete draft"
                                                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        {isDeleting &&
                                                            String(deletingOrderId) === String(orderId) ? (
                                                            <FiLoader
                                                                className="animate-spin"
                                                                size={17}
                                                            />
                                                        ) : (
                                                            <FiTrash2 size={17} />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Independent draft edit modal */}
            {selectedOrderId && (
                <DraftLabOrderModal
                    orderId={selectedOrderId}
                    onClose={() => setSelectedOrderId(null)}
                    onUpdated={refetch}
                    onConfirmed={() => {
                        refetch();
                        onOrderSubmitted?.();
                    }}
                />
            )}
        </div>
    );
}


// DRAFT ORDER MODAL

function DraftLabOrderModal({ orderId, onClose, onUpdated, onConfirmed }) {
    const { user } = useSelector((state) => state.auth);

    const [activeOrderId, setActiveOrderId] = useState(orderId);
    const [searchTerm, setSearchTerm] = useState('');
    const [newItems, setNewItems] = useState([]);
    const [removedItemIds, setRemovedItemIds] = useState([]);
    const [feedback, setFeedback] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setActiveOrderId(orderId);
    }, [orderId]);

    // Fetch complete order details.
    const {
        data: orderResponse,
        isLoading: loadingOrder,
        isError: isOrderError,
        error: orderError,
        refetch: refetchOrder,
    } = useViewLabOrderQuery(activeOrderId, {
        skip: !activeOrderId,
    });

    // Fetch staff laboratories.
    const {
        data: myLabsData,
        isLoading: loadingLabs,
    } = useGetMyLabsQuery(user?.userId, {
        skip: !user?.userId,
    });

    const [createLabOrder] = useCreateLabOrderMutation();
    const [removeLabOrderItem] = useRemoveLabOrderItemMutation();
    const [confirmLabOrder, { isLoading: isConfirming }] =
        useConfirmLabOrderMutation();

    const order = orderResponse?.data ?? orderResponse;

    const existingItems = useMemo(
        () => order?.orderItems ?? [],
        [order]
    );

    // Normalize assigned laboratories.
    const normalizedLabs = useMemo(() => {
        if (!Array.isArray(myLabsData)) return [];

        return myLabsData.flatMap((lab) =>
            Object.entries(lab)?.map(([id, name]) => ({
                id,
                name,
            }))
        );
    }, [myLabsData]);

    // Identify the laboratory for this order.
    const orderLabName =
        existingItems[0]?.labName ??
        order?.labName ??
        '';

    const matchedLab = normalizedLabs.find(
        (lab) =>
            String(lab.name).trim().toLowerCase() ===
            String(orderLabName).trim().toLowerCase()
    );

    const effectiveLabId =
        order?.labId ??
        matchedLab?.id ??
        null;

    // Fetch tests for the identified laboratory.
    const {
        data: testsData,
        isLoading: loadingTests,
        isFetching: fetchingTests,
        isError: isTestsError,
        error: testsError,
        refetch: refetchTests,
    } = useGetLabTestsQuery(effectiveLabId, {
        skip: !effectiveLabId,
    });

    // Normalize available tests.
    const availableTests = useMemo(() => {
        let tests = [];

        if (Array.isArray(testsData)) {
            tests = testsData;
        } else if (Array.isArray(testsData?.content)) {
            tests = testsData.content;
        } else if (Array.isArray(testsData?.data)) {
            tests = testsData.data;
        } else if (Array.isArray(testsData?.labTests)) {
            tests = testsData.labTests;
        }

        return tests?.map((test) => ({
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
        }));
    }, [testsData]);

    const filteredTests = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        if (!search) return availableTests;

        return availableTests.filter((test) =>
            [test.name, test.description]
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(search)
                )
        );
    }, [availableTests, searchTerm]);

    const isDuplicateConstraintError = (err) => {
        const raw = String(
            err?.data?.message ||
            err?.data?.error ||
            err?.message ||
            ''
        ).toLowerCase();

        return (
            raw.includes('uq_laborderitem_labtest') ||
            raw.includes('duplicate key value')
        );
    };

    const getErrorMessage = (err, fallback) => {
        if (isDuplicateConstraintError(err)) {
            return 'One or more selected tests are already included in this order. Duplicate tests cannot be added.';
        }

        return (
            err?.data?.message ||
            err?.data?.error ||
            err?.message ||
            fallback
        );
    };

    const getItemId = (item) =>
        item?.labOrderItemId ??
        item?.orderItemId ??
        item?.itemId ??
        item?.id;

    // Extract underlying test ID across all possible backend response shapes
    const getItemTestId = (item) =>
        item?.labTestId ??
        item?.testId ??
        item?.labTest?.id ??
        item?.test?.id ??
        null;

    const getItemTestName = (item) =>
        String(
            item?.testName ??
            item?.labTestName ??
            item?.labTest?.name ??
            item?.test?.name ??
            ''
        )
            .trim()
            .toLowerCase();

    const visibleExistingItems = useMemo(
        () =>
            existingItems.filter(
                (item) =>
                    !removedItemIds.some(
                        (id) => String(id) === String(getItemId(item))
                    )
            ),
        [existingItems, removedItemIds]
    );

    // Unified check for whether a test already exists in saved or pending items
    const isTestAlreadyInOrder = (test) => {
        const targetId = test?.id != null ? String(test.id) : null;
        const targetName = String(test?.name ?? '').trim().toLowerCase();

        const inExisting = visibleExistingItems.some((item) => {
            const existingTestId = getItemTestId(item);
            if (
                targetId &&
                existingTestId != null &&
                String(existingTestId) === targetId
            ) {
                return true;
            }
            const existingName = getItemTestName(item);
            return Boolean(
                targetName && existingName && existingName === targetName
            );
        });

        const inNew = newItems.some(
            (item) => targetId != null && String(item.id) === targetId
        );

        return inExisting || inNew;
    };

    const totalAmount =
        visibleExistingItems.reduce(
            (total, item) =>
                total +
                Number(item.price ?? item.testPrice ?? 0) *
                Number(item.quantity ?? 1),
            0
        ) +
        newItems.reduce(
            (total, item) =>
                total + item.price * item.quantity,
            0
        );

    const totalTests =
        visibleExistingItems.length + newItems.length;

    const isBusy = isSaving || isConfirming;

    const hasUnsavedChanges =
        newItems.length > 0 || removedItemIds.length > 0;

    const showFeedback = (type, message) => {
        setFeedback({ type, message });
    };

    const addTest = (test) => {
        setFeedback(null);

        if (isTestAlreadyInOrder(test)) {
            showFeedback(
                'info',
                `${test.name} is already included in this order.`
            );
            return;
        }

        setNewItems((current) => [
            ...current,
            { ...test, quantity: 1 },
        ]);

        showFeedback(
            'success',
            `${test.name} added to the order.`
        );
    };

    const removeExistingTest = (item) => {
        const itemId = getItemId(item);

        if (!itemId) {
            showFeedback(
                'error',
                'Unable to identify this order item.'
            );
            return;
        }

        setRemovedItemIds((current) =>
            current.includes(itemId)
                ? current
                : [...current, itemId]
        );
    };

    const removeNewTest = (test) => {
        setNewItems((current) =>
            current.filter(
                (item) => String(item.id) !== String(test.id)
            )
        );
    };

    const updateNewItemQuantity = (testId, change) => {
        setNewItems((current) =>
            current?.map((item) =>
                String(item.id) === String(testId)
                    ? {
                        ...item,
                        quantity: Math.max(
                            1,
                            item.quantity + change
                        ),
                    }
                    : item
            )
        );
    };

    // Save changes
    const saveChanges = async () => {
        if (!activeOrderId) {
            throw new Error('Order ID is missing.');
        }

        let currentOrderId = activeOrderId;

        // Remove deleted items first so re-adding a removed test never hits duplicate test error
        for (const itemId of removedItemIds) {
            await removeLabOrderItem(itemId).unwrap();
        }
        setRemovedItemIds([]);

        // Filter out tests already persisted on the order and deduplicate by test ID
        const activeExistingTestIds = new Set(
            visibleExistingItems
                ?.map((item) => getItemTestId(item))
                .filter((id) => id != null)
                ?.map(String)
        );

        const uniqueNewItems = Array.from(
            new Map(
                newItems
                    .filter((item) => !activeExistingTestIds.has(String(item.id)))
                    ?.map((item) => [String(item.id), item])
            ).values()
        );

        if (uniqueNewItems.length > 0) {
            if (!effectiveLabId) {
                throw new Error('Laboratory ID is missing for this draft.');
            }

            if (!order?.patientEmail) {
                throw new Error('Patient email is missing for this draft.');
            }

            const payload = {
                patientEmail: order.patientEmail.trim(),
                labId: effectiveLabId,
                orderItemsRequest: uniqueNewItems?.map((item) => ({
                    labTestId: item.id,
                    quantity: item.quantity,
                })),
            };

            const response = await createLabOrder(payload).unwrap();
            const responseData = response?.data ?? response;

            const updatedOrderId =
                responseData?.labOrderId ??
                responseData?.orderId ??
                responseData?.id;

            if (updatedOrderId && String(updatedOrderId) !== String(currentOrderId)) {
                currentOrderId = updatedOrderId;
                setActiveOrderId(updatedOrderId);
            }
        }

        setNewItems([]);
        await refetchOrder();

        return currentOrderId;
    };

    const handleSaveDraft = async () => {
        setFeedback(null);
        setIsSaving(true);

        try {
            await saveChanges();

            showFeedback(
                'success',
                'Draft updated successfully.'
            );

            onUpdated?.();
        } catch (err) {
            showFeedback(
                'error',
                getErrorMessage(err, 'Unable to update the draft.')
            );

            // Re-sync local state with server if a duplicate test was already saved
            if (isDuplicateConstraintError(err)) {
                setNewItems([]);
                await refetchOrder();
            }
        } finally {
            setIsSaving(false);
        }
    };

    const handleConfirmOrder = async () => {
        if (hasUnsavedChanges) {
            showFeedback(
                'info',
                'Please click Save Draft before confirming this order.'
            );
            return;
        }

        if (totalTests === 0) {
            showFeedback(
                'error',
                'Please add at least one test before confirming.'
            );
            return;
        }

        setFeedback(null);
        setIsSaving(true);

        try {
            const latestOrderId = await saveChanges();

            await confirmLabOrder(latestOrderId).unwrap();

            showFeedback(
                'success',
                'Draft confirmed successfully.'
            );

            onUpdated?.();

            setTimeout(() => {
                onClose?.();
                onConfirmed?.();
            }, 700);
        } catch (err) {
            showFeedback(
                'error',
                getErrorMessage(err, 'Unable to confirm the draft.')
            );

            if (isDuplicateConstraintError(err)) {
                setNewItems([]);
                await refetchOrder();
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6"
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

                {/* Modal header */}
                <div className="flex items-center justify-between border-b border-[#DCE9E6] bg-white px-5 py-4 sm:px-7">
                    <div>
                        <div className="mb-1 flex items-center gap-2 text-sm font-medium text-[#1A6A56]">
                            <FiActivity />
                            Laboratory Management
                        </div>

                        <h2 className="text-xl font-bold text-[#174D49] sm:text-2xl">
                            Update Draft Order
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Order #{activeOrderId}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 rounded-xl bg-[#E8F3EF] px-3 py-2 text-sm font-semibold text-[#174D49]">
                            <FiShoppingCart />
                            {totalTests} Tests
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isBusy}
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 disabled:opacity-50"
                        >
                            <FiX size={22} />
                        </button>
                    </div>
                </div>

                {/* Scrollable content */}
                <div className="overflow-y-auto p-4 sm:p-6">

                    {loadingOrder ? (
                        <div className="flex items-center justify-center gap-2 py-20 text-sm text-[#174D49]">
                            <FiLoader className="animate-spin" />
                            Loading draft details...
                        </div>
                    ) : isOrderError || !order ? (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                            {getErrorMessage(
                                orderError,
                                'Unable to load this draft.'
                            )}
                        </div>
                    ) : (
                        <div className="space-y-5">

                            {/* Feedback */}
                            {feedback && (
                                <div
                                    role="status"
                                    className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-sm ${feedback.type === 'success'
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

                            {/* Patient information */}
                            <section className="rounded-2xl border border-[#DCE9E6] bg-white p-5 sm:p-6">
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F3EF] text-xl text-[#174D49]">
                                        <FiUser />
                                    </div>

                                    <div>
                                        <h3 className="font-semibold text-[#174D49]">
                                            Patient Information
                                        </h3>

                                        <p className="text-sm text-gray-500">
                                            Patient associated with this draft.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[#174D49]">
                                        Patient Email
                                    </label>

                                    <div className="flex items-center gap-3 rounded-xl border border-[#DCE9E6] bg-[#F8FBFA] px-4 py-3 text-sm text-gray-700">
                                        <FiMail className="shrink-0 text-gray-400" />
                                        {order.patientEmail || '—'}
                                    </div>
                                </div>
                            </section>

                            {/* Available tests and order summary */}
                            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">

                                {/* Available tests */}
                                <section className="rounded-2xl border border-[#DCE9E6] bg-white p-5 sm:p-6">
                                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <h3 className="font-semibold text-[#174D49]">
                                                Available Lab Tests
                                            </h3>

                                            <p className="mt-1 text-sm text-gray-500">
                                                Add more tests to this draft.
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={refetchTests}
                                            disabled={!effectiveLabId || fetchingTests}
                                            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#DCE9E6] px-3 py-2 text-sm font-medium text-[#174D49] transition hover:bg-[#F5F8F7] disabled:opacity-50"
                                        >
                                            <FiRefreshCw
                                                className={fetchingTests ? 'animate-spin' : ''}
                                            />
                                            Refresh
                                        </button>
                                    </div>

                                    <div className="relative mb-4">
                                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                                        <input
                                            type="search"
                                            value={searchTerm}
                                            onChange={(event) =>
                                                setSearchTerm(event.target.value)
                                            }
                                            placeholder="Search lab tests..."
                                            className="w-full rounded-xl border border-[#DCE9E6] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                        />
                                    </div>

                                    {loadingLabs || loadingTests ? (
                                        <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#174D49]">
                                            <FiLoader className="animate-spin" />
                                            Loading available tests...
                                        </div>
                                    ) : !effectiveLabId ? (
                                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                                            Unable to identify the laboratory for this draft. Please ensure the order response contains a lab ID or a matching lab name.
                                        </div>
                                    ) : isTestsError ? (
                                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                            {getErrorMessage(
                                                testsError,
                                                'Unable to load available tests.'
                                            )}
                                        </div>
                                    ) : filteredTests.length === 0 ? (
                                        <div className="py-10 text-center text-sm text-gray-500">
                                            No matching lab tests found.
                                        </div>
                                    ) : (
                                        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                                            {filteredTests?.map((test) => {
                                                const alreadyAdded =
                                                    isTestAlreadyInOrder(test);

                                                return (
                                                    <div
                                                        key={test.id}
                                                        className="flex items-center justify-between gap-3 rounded-xl border border-[#E5EEEB] p-3 transition hover:border-[#B9D4CC] hover:bg-[#F8FBFA]"
                                                    >
                                                        <div className="min-w-0">
                                                            <h4 className="truncate text-sm font-semibold text-[#174D49]">
                                                                {test.name}
                                                            </h4>

                                                            <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                                                                {test.description}
                                                            </p>

                                                            <p className="mt-2 text-sm font-semibold text-[#1A6A56]">
                                                                ₹{test.price.toFixed(2)}
                                                            </p>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() => addTest(test)}
                                                            disabled={isBusy || alreadyAdded}
                                                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${alreadyAdded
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
                                <section className="rounded-2xl border border-[#DCE9E6] bg-white p-5 sm:p-6">
                                    <div className="mb-5 flex items-center justify-between">
                                        <div>
                                            <h3 className="font-semibold text-[#174D49]">
                                                Order Summary
                                            </h3>

                                            <p className="mt-1 text-sm text-gray-500">
                                                Review selected tests.
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 rounded-xl bg-[#E8F3EF] px-3 py-2 text-sm font-medium text-[#174D49]">
                                            <FiShoppingCart />
                                            {totalTests}
                                        </div>
                                    </div>

                                    <div className="space-y-3">

                                        {/* Existing tests */}
                                        {visibleExistingItems?.map((item) => (
                                            <div
                                                key={getItemId(item)}
                                                className="rounded-xl border border-[#E5EEEB] p-3"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-[#174D49]">
                                                            {item.testName ||
                                                                item.labTestName ||
                                                                'Lab Test'}
                                                        </p>

                                                        <p className="mt-1 text-xs text-gray-500">
                                                            Quantity: {item.quantity ?? 1}
                                                        </p>

                                                        <p className="mt-1 text-sm font-medium text-[#1A6A56]">
                                                            ₹{(
                                                                Number(item.price ?? item.testPrice ?? 0) *
                                                                Number(item.quantity ?? 1)
                                                            ).toFixed(2)}
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeExistingTest(item)
                                                        }
                                                        disabled={isBusy}
                                                        title="Remove test"
                                                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                                                    >
                                                        <FiTrash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Newly added tests */}
                                        {newItems?.map((item) => (
                                            <div
                                                key={item.id}
                                                className="rounded-xl border border-[#B9D4CC] bg-[#F8FBFA] p-3"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-[#174D49]">
                                                            {item.name}
                                                        </p>

                                                        <p className="mt-1 text-sm font-medium text-[#1A6A56]">
                                                            ₹{(
                                                                item.price * item.quantity
                                                            ).toFixed(2)}
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeNewTest(item)
                                                        }
                                                        disabled={isBusy}
                                                        title="Remove test"
                                                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                                                    >
                                                        <FiTrash2 size={16} />
                                                    </button>
                                                </div>

                                                <div className="mt-3 flex items-center justify-between">
                                                    <span className="text-xs text-gray-500">
                                                        Quantity
                                                    </span>

                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateNewItemQuantity(item.id, -1)
                                                            }
                                                            disabled={isBusy || item.quantity <= 1}
                                                            className="rounded-md border border-[#DCE9E6] p-1.5 text-[#174D49] disabled:opacity-40"
                                                        >
                                                            <FiMinus size={13} />
                                                        </button>

                                                        <span className="min-w-4 text-center text-sm font-medium text-[#174D49]">
                                                            {item.quantity}
                                                        </span>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateNewItemQuantity(item.id, 1)
                                                            }
                                                            disabled={isBusy}
                                                            className="rounded-md border border-[#DCE9E6] p-1.5 text-[#174D49] disabled:opacity-40"
                                                        >
                                                            <FiPlus size={13} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {totalTests === 0 && (
                                            <div className="rounded-xl border border-dashed border-[#DCE9E6] py-10 text-center text-sm text-gray-500">
                                                No tests in this draft.
                                            </div>
                                        )}
                                    </div>

                                    {/* Total */}
                                    <div className="mt-5 border-t border-[#E5EEEB] pt-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-600">
                                                Total Amount
                                            </span>

                                            <span className="text-xl font-bold text-[#174D49]">
                                                ₹{totalAmount.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {!loadingOrder && !isOrderError && order && (
                    <div className="flex flex-col-reverse gap-3 border-t border-[#DCE9E6] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                        <p className="text-xs text-gray-500">
                            {removedItemIds.length + newItems.length > 0
                                ? `${removedItemIds.length + newItems.length} unsaved change(s)`
                                : 'No unsaved changes'}
                        </p>

                        <div className="flex flex-col-reverse gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isBusy}
                                className="rounded-xl border border-[#DCE9E6] px-5 py-3 text-sm font-semibold text-[#174D49] transition hover:bg-[#F5F8F7] disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleSaveDraft}
                                disabled={isBusy}
                                className="rounded-xl border border-[#174D49] px-5 py-3 text-sm font-semibold text-[#174D49] transition hover:bg-[#E8F3EF] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : 'Save Draft'}
                            </button>

                            <button
                                type="button"
                                onClick={handleConfirmOrder}
                                disabled={
                                    isBusy ||
                                    hasUnsavedChanges ||
                                    totalTests === 0
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isBusy ? (
                                    <FiLoader className="animate-spin" />
                                ) : (
                                    <FiCheckCircle />
                                )}
                                Confirm Order
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default MyDraftLabOrders;