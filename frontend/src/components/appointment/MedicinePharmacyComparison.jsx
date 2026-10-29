import React from 'react';
import { AiFillMedicineBox } from "react-icons/ai";
import { FiCheckCircle, FiX } from 'react-icons/fi';

const MedicinePharmacyComparison = ({ onClose, recommendedQuantity, optionData = [], onSelectPharmacy, message = "", setMessage }) => {
    const [quantities, setQuantities] = React.useState({});

    const handleQuantityChange = (pharmacyId, value) => {
        const numValue = Math.max(1, parseInt(value, 10) || 1);
        setQuantities(prev => ({
            ...prev,
            [pharmacyId]: numValue
        }));
    };

    const getDetails = (item) => {
        if (typeof item.additionalDetails === 'string') {
            try {
                return JSON.parse(item.additionalDetails);
            } catch {
                return {
                    services: item.services,
                    accreditations: item.accreditations,
                    is24by7: item.is24by7,
                    licenceExpiryDate: item.licenceExpiryDate,
                };
            }
        }
        return item.additionalDetails || {};
    };

    const formatPrice = (price) => {
        const value = Number(price);
        return Number.isFinite(value)
            ? value.toLocaleString('en-IN', {
                style: 'currency',
                currency: 'INR',
                minimumFractionDigits: 2,
            })
            : 'Price unavailable';
    };

    const isInStock = (status) => String(status || '').toLowerCase() !== 'out of stock';

    // Extract the medicine name from the first pharmacy item if available
    const displayMedicineName = optionData[0]?.medicineName || 'Requested Medicine';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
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
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-[#DCE9E6] bg-white px-5 py-5 sm:px-7">
                    <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#073834]">
                            <AiFillMedicineBox size={26} />
                        </div>
                        <div>
                            <h2
                                id="pharmacy-modal-title"
                                className="text-xl font-bold tracking-tight text-[#174D49] sm:text-2xl"
                            >
                                {displayMedicineName}
                            </h2>
                            <p className="mt-1 max-w-xl text-sm leading-5 text-slate-500">
                                Compare pharmacy prices, stock availability, and service details before placing your order.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded-xl p-2 text-slate-400 transition hover:bg-[#EAF4F1] hover:text-[#174D49] focus:outline-none focus:ring-2 focus:ring-[#1A6A56]"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
                        </svg>
                    </button>
                </div>

                {/* Summary */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE9E6] bg-[#F5F9F8] px-5 py-3 sm:px-7">
                    <div className="flex items-center gap-2 text-sm text-[#174D49]">
                        <svg className="h-4 w-4 text-[#1A6A56]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
                        </svg>
                        <span className="font-semibold">
                            {optionData.length}{' '}
                            {optionData.length === 1 ? 'pharmacy' : 'pharmacies'} found
                        </span>
                    </div>
                    <span className="text-sm text-slate-500">Prices shown are per unit</span>
                </div>

                {/* Pharmacy list */}
                <div className="flex-1 space-y-4 overflow-y-auto bg-[#F8FAF9] p-4 sm:p-6">
                    {optionData.length > 0 ? (
                        optionData.map((item, index) => {
                            const details = getDetails(item);
                            const inStock = isInStock(item.stockStatus);

                            // Get current quantity (fallback to 1)
                            const selectedQty = quantities[item.pharmacyId] || 1;
                            // Calculate dynamic total price
                            const totalPrice = (Number(item.unitPrice) || 0) * selectedQty;

                            return (
                                <article
                                    key={item.pharmacyId || index}
                                    className="overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white transition duration-200 hover:border-[#8AB9AC] hover:shadow-md"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-[1fr_320px]">
                                        {/* Pharmacy information */}
                                        <div className="min-w-0 p-5 sm:p-6">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#174D49]">
                                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V7l7-4 7 4v14M9 10h1m4 0h1m-6 4h1m4 0h1m-5 7v-4h4v4" />
                                                    </svg>
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="break-words text-base font-bold text-[#174D49] sm:text-lg">
                                                            {item.pharmacyName || 'Unnamed Pharmacy'}
                                                        </h3>
                                                        {item.active && (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5EE] px-2.5 py-1 text-sm font-semibold text-[#176542]">
                                                                <span className="h-1.5 w-1.5 rounded-full bg-[#23935F]" /> Active
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="mt-1 text-sm text-slate-700">
                                                        {item.hospitalName || 'Independent pharmacy'}
                                                    </p>
                                                    <div className="mt-3 flex flex-wrap gap-2">
                                                        {details.is24by7 && (
                                                            <span className="rounded-lg border border-[#DCE9E6] bg-[#F5F9F8] px-2.5 py-1 text-sm font-medium text-[#174D49]">
                                                                Open 24/7
                                                            </span>
                                                        )}
                                                        {details.services && (
                                                            <span className="rounded-lg border border-[#DCE9E6] bg-[#F5F9F8] px-2.5 py-1 text-sm font-medium text-[#174D49]">
                                                                {details.services}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Contact details */}
                                            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                                                <div className="flex items-start gap-3">

                                                    <div className="flex items-start gap-3">
                                                        <svg className="mt-0.5 h-4 w-4 shrink-0 text-[#1A6A56]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" d="M12 21s8-5.5 8-12a8 8 0 1 0-16 0c0 6.5 8 12 8 12Zm0-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
                                                        </svg>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                                Address
                                                            </p>
                                                            <p className="mt-1 break-words text-sm leading-5 text-slate-700">
                                                                {[
                                                                    item.address?.addressLine,
                                                                    item.address?.city,
                                                                    item.address?.state,
                                                                    item.address?.pinCode,
                                                                ]
                                                                    .filter(Boolean)
                                                                    .join(', ') || 'Address unavailable'}
                                                            </p>

                                                            {/* Additional Pharmacy Details Container */}
                                                            <div className="mt-2 space-y-2 border-t border-slate-100 pt-3">
                                                                <div className="flex items-center gap-2 text-sm">
                                                                    <span className="font-semibold text-slate-500">License expiry:</span>
                                                                    <span className="font-medium text-slate-700">
                                                                        {details.licenceExpiryDate || item.licenceExpiryDate || 'N/A'}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-2 text-sm">
                                                                    <span className="font-semibold text-slate-500">Accreditations:</span>
                                                                    <span className="font-medium text-slate-700">
                                                                        {details.accreditations || 'N/A'}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>


                                                </div>

                                                <div className="space-y-3">
                                                    <div className="flex items-start gap-3">
                                                        <svg
                                                            className="mt-0.5 h-4 w-4 shrink-0 text-[#1A6A56]"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeWidth={1.8}
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M3 5a2 2 0 0 1 2-2h2l2 5-2 1a11 11 0 0 0 5 5l1-2 5 2v2a2 2 0 0 1-2 2C8 18 3 12 3 5Z"
                                                            />
                                                        </svg>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                                                                Phone
                                                            </p>
                                                            <p className="mt-0.5 break-words text-sm text-slate-700">
                                                                {item.phoneNumber || 'Not provided'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-start gap-3">
                                                        <svg
                                                            className="mt-0.5 h-4 w-4 shrink-0 text-[#1A6A56]"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeWidth={1.8}
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Zm0 0 9 8 9-8"
                                                            />
                                                        </svg>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                                                                Email
                                                            </p>
                                                            <p className="mt-0.5 break-all text-sm text-slate-700">
                                                                {item.email || 'Not provided'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-start gap-3">
                                                        <svg
                                                            className="mt-0.5 h-4 w-4 shrink-0 text-[#1A6A56]"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeWidth={1.8}
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                                            />
                                                        </svg>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                                                                Operating hours
                                                            </p>
                                                            <p className="mt-0.5 text-sm text-slate-700">
                                                                {item.operatingHours || 'Not provided'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Price and action */}
                                        <div className="flex flex-col border-t border-[#DCE9E6] bg-[#F5F9F8] p-5 md:border-l md:border-t-0 md:p-5">
                                            {(() => {
                                                const isStockAvailable = isInStock(item.stockStatus);
                                                const matchDigits = String(item.stockStatus || '').match(/\d+/);
                                                const maxLimit = matchDigits ? parseInt(matchDigits[0], 10) : Infinity;
                                                const isLimitedStock = maxLimit !== Infinity;

                                                const isOrderable = (isStockAvailable || isLimitedStock) && item.active;

                                                let badgeStyles = 'bg-amber-50 text-amber-700';
                                                let indicatorStyles = 'bg-amber-500';

                                                if (isStockAvailable) {
                                                    badgeStyles = 'bg-[#E5F5EB] text-[#176542]';
                                                    indicatorStyles = 'bg-[#23935F]';
                                                } else if (isLimitedStock) {
                                                    badgeStyles = 'bg-orange-50 text-orange-700 border border-orange-200';
                                                    indicatorStyles = 'bg-orange-500';
                                                }

                                                const currentQuantity = quantities[item.pharmacyId] || recommendedQuantity;

                                                return (
                                                    <>
                                                        <div className="flex items-start justify-between gap-3 md:block">
                                                            <div>
                                                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                                                    Price per unit
                                                                </p>
                                                                <p className="mt-1 text-2xl font-extrabold tracking-tight text-[#174D49]">
                                                                    {formatPrice(item.unitPrice)}
                                                                </p>
                                                            </div>
                                                            <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold mt-2 ${badgeStyles}`}>
                                                                <span className={`h-1.5 w-1.5 rounded-full ${indicatorStyles}`} />
                                                                {item.stockStatus || 'Stock unknown'}
                                                            </span>
                                                        </div>

                                                        <div className="my-4 space-y-1 border-t border-[#DCE9E6] pt-4">


                                                            {isOrderable && (
                                                                <div className="mt-5 flex items-start justify-between gap-2 border-t border-dashed border-[#DCE9E6] pt-3 text-sm">
                                                                    <span className="font-semibold text-slate-800">Estimated Total:</span>
                                                                    <span className="text-right font-bold text-[#174D49]">
                                                                        {formatPrice(Number(item.unitPrice || 0) * currentQuantity)}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="mt-auto">
                                                            {/* Quantity Selector Bar with validation limits */}
                                                            {isOrderable && (
                                                                <div className="mb-3 flex flex-col gap-1">
                                                                    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE9E6] bg-white p-1.5 shadow-sm">
                                                                        <span className="text-sm font-semibold text-slate-600 pl-1.5">Quantity</span>
                                                                        <div className="flex items-center gap-1 border border-[#C9DDD6] rounded-lg bg-white overflow-hidden">
                                                                            <button
                                                                                type="button"
                                                                                disabled={currentQuantity <= 1}
                                                                                onClick={() => handleQuantityChange(item.pharmacyId, currentQuantity - 1)}
                                                                                className="px-2.5 py-1 text-slate-900 hover:bg-[#F1F7F5] hover:text-[#174D49] transition font-medium text-sm select-none disabled:opacity-40 disabled:hover:bg-transparent"
                                                                            >
                                                                                -
                                                                            </button>
                                                                            <input
                                                                                type="number"
                                                                                min="1"
                                                                                max={maxLimit}
                                                                                value={currentQuantity}
                                                                                onChange={(e) => {
                                                                                    let val = parseInt(e.target.value, 10) || 1;
                                                                                    if (val > maxLimit) val = maxLimit;
                                                                                    handleQuantityChange(item.pharmacyId, val);
                                                                                }}
                                                                                className="w-9 text-center text-sm font-semibold text-[#174D49] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                                            />
                                                                            <button
                                                                                type="button"
                                                                                disabled={currentQuantity >= maxLimit}
                                                                                onClick={() => handleQuantityChange(item.pharmacyId, currentQuantity + 1)}
                                                                                className="px-2.5 py-1 text-slate-900 hover:bg-[#F1F7F5] hover:text-[#174D49] transition font-medium text-sm select-none disabled:opacity-40 disabled:hover:bg-transparent"
                                                                            >
                                                                                +
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    {isLimitedStock && (
                                                                        <p className="text-[12px] text-right text-orange-700 font-medium tracking-tight pr-1">
                                                                            Max {maxLimit} units available
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            )}

                                                            <button
                                                                type="button"
                                                                disabled={!isOrderable}
                                                                onClick={() => {
                                                                    if (onSelectPharmacy) {
                                                                        onSelectPharmacy({
                                                                            ...item,
                                                                            quantity: currentQuantity,
                                                                            estimatedTotal: Number(item.unitPrice || 0) * currentQuantity
                                                                        });
                                                                    } else {
                                                                        console.warn('Pass an onSelectPharmacy callback to handle pharmacy selection.');
                                                                    }
                                                                }}
                                                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#174D49] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1A6A56] focus:outline-none focus:ring-2 focus:ring-[#1A6A56] focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
                                                            >
                                                                Select pharmacy
                                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                                                                </svg>
                                                            </button>

                                                            {!isOrderable && (
                                                                <p className="mt-2 text-center text-sm text-slate-500">
                                                                    {!item.active ? 'This pharmacy is inactive' : 'Currently unavailable'}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                </article>
                            );
                        })

                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#B8D5CC] bg-white px-5 py-14 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#174D49]">
                                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" d="M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM12 8v8m-4-4h8" />
                                </svg>
                            </div>
                            <h3 className="mt-4 text-base font-bold text-[#174D49]">No pharmacies found</h3>
                            <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
                                There are no pharmacy options available for this medicine right now. Please check again later.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse justify-between gap-3 border-t border-[#DCE9E6] bg-white px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                    {message ? (
                        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 sm:max-w-md">
                            <FiCheckCircle className="mt-0.5 shrink-0" size={17} />
                            <span>{message}</span>
                            <button
                                type="button"
                                onClick={() => setMessage("")}
                                className="ml-auto pl-2"
                            >
                                <FiX size={16} />
                            </button>
                        </div>
                    ) : (
                        <div className="hidden sm:block" />
                    )}

                    <button
                        type="button"
                        onClick={onClose}
                        className="ml-auto rounded-xl border border-[#C9DDD6] bg-white px-5 py-2.5 text-sm font-semibold text-[#174D49] transition hover:bg-[#F1F7F5] focus:outline-none focus:ring-2 focus:ring-[#1A6A56] sm:ml-0"
                    >
                        Close
                    </button>
                </div>

            </div>
        </div>

    );
};

export default MedicinePharmacyComparison;