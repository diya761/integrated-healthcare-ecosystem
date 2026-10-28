import React, { useEffect, useMemo, useState } from 'react';
import {
    usePlacePharmacyOrderMutation,
    useEditRequestedQuantityMutation,
    useRemoveOrderItemMutation,
} from '../../services/pharmacyOrder';
import { BsCapsulePill, BsCartPlusFill } from "react-icons/bs";
import { RxCross2 } from "react-icons/rx";
import { FaPlus, FaMinus } from "react-icons/fa6";
import { MdDelete } from 'react-icons/md';

const formatPrice = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

const DraftPharmacyOrder = ({
    orders = [],
    onClose,
    onOrderPlaced,
}) => {
    const [placeOrder, { isLoading: isPlacingOrder }] =
        usePlacePharmacyOrderMutation();

    const [editQuantity] = useEditRequestedQuantityMutation();
    const [removeOrderItem] = useRemoveOrderItemMutation();


    const [cartQuantities, setCartQuantities] = useState({});
    const [errorMessage, setErrorMessage] = useState('');

    const [isSubmitting, setIsSubmitting] = useState(false);

    // Remove invalid orders
    const validOrders = useMemo(
        () => orders.filter((order) => order?.orderId && order?.items?.length),
        [orders]
    );

    // Flatten all pharmacy-specific items into one unified patient-facing cart.
    const allItems = useMemo(
        () =>
            validOrders.flatMap((order) =>
                order.items.map((item) => ({
                    ...item,
                    parentOrderId: order.orderId,
                    parentPrescriptionId: order.prescriptionId,
                    parentHospitalName: order.hospitalName,
                }))
            ),
        [validOrders]
    );

    // Initialize quantities when the incoming cart changes.
    useEffect(() => {
        setCartQuantities((previous) => {
            const next = {};
            console.log(allItems);

            allItems.forEach((item) => {
                next[item.orderItemId] =
                    previous[item.orderItemId] ??
                    Number(item.requestedQuantity ?? 1);
            });

            return next;
        });
    }, [allItems]);

    const totalUnits = allItems.reduce(
        (total, item) =>
            total + (Number(cartQuantities[item.orderItemId]) || 0),
        0
    );

    const totalAmount = useMemo(
        () =>
            allItems.reduce((total, item) => {
                const quantity =
                    Number(cartQuantities[item.orderItemId]) || 0;

                const price = Number(item.unitPrice) || 0;

                return total + quantity * price;
            }, 0),
        [allItems, cartQuantities]
    );

    const handleQuantityChange = async (item, value) => {
        setErrorMessage('');
        if (value === '') {
            setCartQuantities((previous) => ({ ...previous, [item.orderItemId]: '' }));
            return;
        }
        const quantity = Number(value);
        if (!Number.isInteger(quantity) || quantity < 1) {
            return;
        }

        setCartQuantities((previous) => ({ ...previous, [item.orderItemId]: quantity }));

        try {
            await editQuantity({ orderItemId: item.orderItemId, quantity }).unwrap();
        } catch (err) {
            setErrorMessage('Failed to update quantity on server.');
        }
    };

    const changeQuantity = async (item, amount) => {
        const currentQuantity = Number(cartQuantities[item.orderItemId]) || Number(item.requestedQuantity) || 1;
        const nextQuantity = Math.max(1, currentQuantity + amount);

        setCartQuantities((previous) => ({ ...previous, [item.orderItemId]: nextQuantity }));
        setErrorMessage('');

        try {
            await editQuantity({ orderItemId: item.orderItemId, quantity: nextQuantity }).unwrap();
        } catch (err) {
            setErrorMessage('Failed to update quantity on server.');
        }
    };


    const handleRemoveItem = async (item) => {
        try {
            await removeOrderItem({ itemId: item.orderItemId }).unwrap();
        } catch (err) {
            setErrorMessage('Failed to remove order item on server.');
        }
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMessage('');

        if (allItems.length === 0) {
            setErrorMessage('Your medicine cart is empty.');
            return;
        }

        const hasInvalidQuantity = allItems.some((item) => {
            const quantity = Number(cartQuantities[item.orderItemId]);
            return !Number.isInteger(quantity) || quantity < 1;
        });

        if (hasInvalidQuantity) {
            setErrorMessage('Please enter a valid quantity for every medicine.');
            return;
        }

        setIsSubmitting(true);

        try {
            // Persist changed quantities before placing orders.
            for (const item of allItems) {
                const quantity = Number(cartQuantities[item.orderItemId]);
                const originalQuantity = Number(item.requestedQuantity ?? 1);

                if (quantity !== originalQuantity) {
                    await editQuantity({
                        orderItemId: item.orderItemId,
                        quantity,
                    }).unwrap();
                }
            }

            // Prepare and send the array of order IDs
            const ordersToPlace = validOrders.map((order) => order.orderId);
            await placeOrder(ordersToPlace).unwrap();

            if (onClose) {
                onClose();
            }
        } catch (error) {
            setErrorMessage(
                'We couldn’t complete your order. Please try again. Any orders already processed will not be submitted again during this session.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };


    const isBusy = isSubmitting || isPlacingOrder;

    if (!orders.length) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-0 backdrop-blur-sm sm:p-5">
            <div className="flex max-h-[100dvh] w-full max-w-5xl flex-col overflow-hidden bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-2xl">

                {/* Header */}
                <header className="flex shrink-0 items-center justify-between border-b border-[#DCE9E6] px-4 py-4 sm:px-7">
                    <div className="flex items-center gap-3">
                        {/* Icon Wrapper */}
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#174D49]">
                            <BsCartPlusFill size={25} />
                        </div>

                        {/* Text & Badge Info */}
                        <div className="flex flex-col items-start gap-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-lg font-bold text-[#174D49] sm:text-xl">
                                    My Medicine Cart
                                </h2>
                                <span className="inline-flex shrink-0 items-center rounded-full bg-[#EAF4F1] px-2.5 py-0.5 text-sm font-semibold text-[#174D49]">
                                    {allItems.length} {allItems.length === 1 ? 'medicine' : 'medicines'}
                                </span>
                            </div>
                            <p className="text-sm text-slate-500">
                                Review your medicines before ordering
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isBusy}
                        aria-label="Close cart"
                        className="rounded-xl p-2 text-slate-500 transition hover:bg-[#EAF4F1] hover:text-[#174D49] disabled:opacity-50"
                    >
                        <RxCross2 size={20} />
                    </button>
                </header>

                {/* Cart content */}
                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="flex-1 overflow-y-auto bg-[#F7FAF9] p-4 sm:p-7">

                        {/* Unified medicine list */}
                        {allItems.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-[#B8D5CC] bg-white px-5 py-12 text-center">
                                <h3 className="font-bold text-[#174D49]">
                                    Your cart is empty
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    Add medicines to get started.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {allItems.map((item) => {
                                    const quantity =
                                        Number(
                                            cartQuantities[item.orderItemId]
                                        ) || 0;

                                    const unitPrice =
                                        Number(item.unitPrice) || 0;

                                    const lineTotal =
                                        quantity * unitPrice;

                                    return (
                                        <article
                                            key={item.orderItemId}
                                            className="group rounded-2xl border border-[#DCE9E6] bg-white p-4 shadow-sm transition-all duration-200 hover:border-[#B8D5CC] hover:shadow-md sm:p-5"
                                        >
                                            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                                                {/* Medicine Information */}
                                                <div className="flex min-w-0 flex-1 items-start gap-4">
                                                    {/* Visual Icon Anchor */}
                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#1A6A56] transition-colors group-hover:bg-[#D5EAE4]">
                                                        <BsCapsulePill size={22} />
                                                    </div>

                                                    <div className="min-w-0 flex-1 space-y-1">
                                                        <h4 className="break-words text-base font-semibold tracking-tight text-[#174D49]">
                                                            {item.dispensedMedicineName || 'Medicine'}
                                                        </h4>

                                                        <p className="text-sm font-medium text-slate-500">
                                                            {formatPrice(unitPrice)} <span className="text-xs font-normal text-slate-400">/ unit</span>
                                                        </p>

                                                        {/* Clean Metadata Layout */}
                                                        <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                                                            <span className="inline-flex items-center gap-1 font-semibold text-[#1A6A56]">
                                                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5" />
                                                                </svg>
                                                                {item.pharmacyName}
                                                            </span>
                                                            <span className="text-slate-300">•</span>
                                                            <span>{item.pharmacyContact}</span>
                                                            <span className="text-slate-300">•</span>
                                                            <span className="truncate max-w-[180px]" title={item.pharmacyEmail}>{item.pharmacyEmail}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Quantity and Pricing Area */}
                                                <div className={`flex items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:border-t-0 sm:pt-0 sm:justify-end sm:items-end transition-opacity duration-200 ${isBusy ? 'opacity-60' : 'opacity-100'}`}>

                                                    {/* Selector Container */}
                                                    <div className="space-y-1.5">
                                                        <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase sm:text-right">Quantity</p>
                                                        <div className="flex h-7 items-center rounded-xl border border-slate-200 bg-white shadow-sm transition-all focus-within:border-[#174D49] focus-within:ring-1 focus-within:ring-[#174D49]">
                                                            <button
                                                                type="button"
                                                                aria-label={`Decrease ${item.dispensedMedicineName} quantity`}
                                                                disabled={quantity <= 1 || isBusy}
                                                                onClick={() => changeQuantity(item, -1)}
                                                                className="flex h-5 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-50 hover:text-[#174D49] active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:scale-100"
                                                            >
                                                                <FaMinus size={12} />                                                            </button>

                                                            <input
                                                                type="number"
                                                                min="1"
                                                                step="1"
                                                                inputMode="numeric"
                                                                aria-label={`Quantity of ${item.dispensedMedicineName}`}
                                                                value={cartQuantities[item.orderItemId] ?? ''}
                                                                onChange={(event) => handleQuantityChange(item, event.target.value)}
                                                                disabled={isBusy}
                                                                className="h-5 w-10 bg-transparent text-center text-sm font-semibold text-slate-800 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                            />

                                                            <button
                                                                type="button"
                                                                aria-label={`Increase ${item.dispensedMedicineName} quantity`}
                                                                disabled={isBusy}
                                                                onClick={() => changeQuantity(item, 1)}
                                                                className="flex h-5 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-50 hover:text-[#174D49] active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:scale-100"
                                                            >
                                                                <FaPlus size={12} />                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Subtotal Panel */}
                                                    <div className="min-w-[100px] text-right space-y-0.5 sm:space-y-1">
                                                        <p className="text-xs pb-0.5 font-semibold tracking-wide text-slate-400 uppercase">Subtotal</p>
                                                        <p className="text-xl font-bold tracking-tight text-[#174D49]">
                                                            {formatPrice(lineTotal)}
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveItem(item)}
                                                        className="ml-3 rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                                    >
                                                        <MdDelete size={18} />
                                                    </button>
                                                </div>

                                            </div>
                                        </article>

                                    );
                                })}
                            </div>
                        )}
                        {/* Error message */}
                        {errorMessage && (
                            <div
                                role="alert"
                                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {errorMessage}
                            </div>
                        )}
                    </div>

                    {/* Single checkout footer */}
                    <footer className="shrink-0 border-t border-[#DCE9E6] bg-white px-4 py-4 sm:px-7">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                            <div>
                                <p className="text-[16px] text-slate-600">
                                    {totalUnits}{' '}
                                    {totalUnits === 1 ? 'unit' : 'units'} in
                                    your cart.
                                </p>

                                <div className="mt-1 flex flex-wrap items-baseline gap-2">
                                    <span className="text-md font-medium text-slate-700">
                                        Estimated total:
                                    </span>

                                    <span className="text-2xl font-extrabold tracking-tight text-[#174D49]">
                                        {formatPrice(totalAmount)}
                                    </span>
                                </div>

                                <p className="mt-1 text-sm text-slate-500">
                                    Final prices and availability are subject
                                    to pharmacy confirmation.
                                </p>
                            </div>

                            <div className="flex flex-col-reverse gap-2 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={isBusy}
                                    className="rounded-xl border border-[#DCE9E6] bg-white px-5 py-2 text-md font-semibold text-[#174D49] transition hover:bg-[#F7FAF9] disabled:opacity-50"
                                >
                                    Continue browsing
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        isBusy ||
                                        allItems.length === 0 ||
                                        totalUnits === 0
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-5 py-2 text-md font-semibold text-white shadow-sm transition hover:bg-[#1A6A56] focus:outline-none focus:ring-4 focus:ring-[#DCE9E6] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isBusy ? (
                                        <>
                                            <svg
                                                className="h-4 w-4 animate-spin"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                            >
                                                <circle
                                                    className="opacity-25"
                                                    cx="12"
                                                    cy="12"
                                                    r="10"
                                                    stroke="currentColor"
                                                    strokeWidth="4"
                                                />
                                                <path
                                                    className="opacity-75"
                                                    fill="currentColor"
                                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                                />
                                            </svg>
                                            Placing order...
                                        </>
                                    ) : (
                                        <>
                                            Place order
                                            <svg
                                                className="h-4 w-4"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeWidth={2}
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M5 12h14m-6-6 6 6-6 6"
                                                />
                                            </svg>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </footer>
                </form>
            </div>
        </div>
    );
};

export default DraftPharmacyOrder;