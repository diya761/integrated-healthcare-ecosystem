import React, { useMemo } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useViewAppointmentInvoiceQuery, useViewInvoiceQuery } from '../../services/invoiceApi';
import {
    FiArrowLeft,
    FiDownload,
    FiCreditCard,
    FiCheckCircle,
    FiClock,
    FiFileText,
    FiCalendar,
    FiMapPin,
    FiUser,
    FiActivity,
    FiShoppingBag,
    FiPackage,
    FiArrowUpRight
} from 'react-icons/fi';

function InvoiceDetails() {
    const { appointmentId, invoiceId } = useParams();
    const location = useLocation();

    const isAppointmentPath = location.pathname.includes("appointment");

    // 1. Fetching logic with exclusive skips
    const {
        data: appointmentInvoice,
        isLoading: appointmentLoading,
        isError: appointmentError
    } = useViewAppointmentInvoiceQuery(appointmentId, {
        skip: !appointmentId || !isAppointmentPath
    });

    const {
        data: standardInvoice,
        isLoading: standardLoading,
        isError: standardError,
        refetch
    } = useViewInvoiceQuery(invoiceId, {
        skip: !invoiceId || isAppointmentPath
    });

    // 2. Unify the payload reference so calculations work identically for both hooks
    const invoiceData = isAppointmentPath ? appointmentInvoice : standardInvoice;
    const items = invoiceData?.items || [];

    // 3. Combined status indicators
    const currentLoading = isAppointmentPath ? appointmentLoading : standardLoading;
    const currentError = isAppointmentPath ? appointmentError : standardError;

    const formatCurrency = (amount) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2
        }).format(Number(amount) || 0);

    const parseDate = (date) => {
        if (!date) return null;

        const parsedDate = Array.isArray(date)
            ? new Date(
                date[0],
                date[1] - 1,
                date[2],
                date[3] || 0,
                date[4] || 0,
                date[5] || 0
            )
            : new Date(date);

        return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
    };


    const formatDate = (date) => {
        const parsedDate = parseDate(date);

        if (!parsedDate) return '—';

        return parsedDate.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatDateTime = (date) => {
        const parsedDate = parseDate(date);

        if (!parsedDate) return '—';

        return parsedDate.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const isItemPaid = (item) => {
        if (invoiceData?.status === 'PAID') return true;

        return (
            item.paymentStatus === 'PAID' ||
            item.status === 'PAID' ||
            item.isPaid === true
        );
    };

    // 4. Fixed dynamic dependency trackers targeting the unified source
    const paidItems = useMemo(
        () => items.filter(isItemPaid),
        [items, invoiceData?.status]
    );

    const unpaidItems = useMemo(
        () => items.filter((item) => !isItemPaid(item)),
        [items, invoiceData?.status]
    );

    const paidAmount = paidItems.reduce(
        (total, item) => total + (Number(item.itemTotal) || 0),
        0
    );

    const remainingAmount = unpaidItems.reduce(
        (total, item) => total + (Number(item.itemTotal) || 0),
        0
    );

    const calculatedTotal = items.reduce(
        (total, item) => total + (Number(item.itemTotal) || 0),
        0
    );

    const invoiceTotal =
        invoiceData?.invoiceTotal != null
            ? Number(invoiceData.invoiceTotal)
            : calculatedTotal;

    const paymentProgress =
        invoiceTotal > 0
            ? Math.min(100, Math.round((paidAmount / invoiceTotal) * 100))
            : 0;

    const isFullyPaid =
        invoiceData?.status === 'PAID' ||
        (items.length > 0 && unpaidItems.length === 0);

    const getItemInfo = (item) => {
        const details = item.invoiceDetails || {};

        switch (item.invoiceType) {
            case 'CONSULTATION_FEE': {
                const department = details.departmentName || 'Medical consultation';
                const description = [`${department}: ${formatCurrency(item.itemTotal)}`];

                return {
                    title: 'Doctor Consultation',
                    description,
                    icon: <FiActivity className="h-5 w-5" />,
                    reference: details.doctorEmail ? `Doctor: ${details.doctorEmail}` : null
                };
            }


            case 'LAB_TESTS_FEE': {
                const labTests = details['Lab Tests'] || {};
                const testEntries = Object.entries(labTests);

                const description = testEntries.length > 0
                    ? testEntries.map(([testName, price]) => `${testName}: ${formatCurrency(price)}`)
                    : ['Laboratory services'];

                return {
                    title: 'Laboratory Tests',
                    description,
                    icon: <FiFileText className="h-5 w-5" />,
                    reference: details['Order Date'] ? `Ordered on ${formatDate(details['Order Date'])}` : null
                };
            }

            case 'PHARMACY_ORDER_FEE': {
                const orderItems = details['Order Items'] || {};
                const medicineEntries = Object.entries(orderItems);

                const description = medicineEntries.length > 0
                    ? medicineEntries.map(([medicineName, medicineDetails]) => {
                        console.log(medicineName);
                        console.log(medicineDetails);


                        let quantity = 0;
                        let price = 0;
                        if (typeof medicineDetails === 'string') {
                            const parts = medicineDetails.split('*');
                            quantity = parseFloat(parts[0]) || 0;
                            price = parseFloat(parts[1]) || 0;
                        } else if (medicineDetails && typeof medicineDetails === 'object') {
                            quantity = medicineDetails.Quantity ?? medicineDetails.quantity ?? 0;
                            price = medicineDetails.Price ?? medicineDetails.price ?? 0;
                        }
                        return `${medicineName} (${quantity} × ${formatCurrency(price)} = ${formatCurrency(quantity * price)})`;
                    })
                    : ['Medicines and pharmacy charges'];

                return {
                    title: 'Pharmacy Order',
                    description,
                    icon: <FiShoppingBag className="h-5 w-5" />,
                    reference: details['Order Date'] ? `Ordered on ${formatDate(details['Order Date'])}` : null
                };
            }

            default:
                return {
                    title: item.invoiceType?.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase()) || 'Other Charges',
                    description: ['Additional healthcare services'],
                    icon: <FiPackage className="h-5 w-5" />,
                    reference: null
                };
        }
    };

    const handlePayItem = (item) => {
        console.log('Initiate payment for invoice item:', item);
    };

    const handlePayAllRemaining = () => {
        if (unpaidItems.length === 0) return;

        console.log('Initiate payment for remaining invoice items:', {
            invoiceId: invoiceData?.invoiceId,
            items: unpaidItems,
            amount: remainingAmount
        });
    };

    const handleDownloadInvoice = () => {
        window.print();
    };

    const handleBack = () => {
        window.history.back();
    };

    // 5. Fixed layout checks using merged states
    if (currentLoading) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-[#F5F8F7] px-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DCE9E6] border-t-[#1A6A56]" />
                <p className="text-sm font-medium text-[#174D49]">
                    Loading your invoice...
                </p>
            </div>
        );
    }

    if (currentError || !invoiceData) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-[#F5F8F7] px-4 py-12">
                <p className="text-sm font-medium text-red-600">
                    Failed to load invoice layout or file records.
                </p>
                <button onClick={handleBack} className="flex items-center gap-2 text-sm text-[#1A6A56] hover:underline">
                    <FiArrowLeft /> Go Back
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F5F8F7] px-3 py-4 md:px-6">
            <style>
                {`
                    @page {
                        size: A4;
                        margin: 12mm;
                    }

                    @media print {
                        body * {
                            visibility: hidden !important;
                        }

                        .invoice-print-area,
                        .invoice-print-area * {
                            visibility: visible !important;
                        }

                        .invoice-print-area {
                            position: absolute !important;
                            top: 0 !important;
                            left: 0 !important;
                            width: 100% !important;
                            max-width: 100% !important;
                            margin: 0 !important;
                            padding: 0 !important;
                            background: white !important;
                            display: flex-inline !important;
                            flex-direction: column !important;
                        }

                        .invoice-print-document,
                        .invoice-print-summary {
                            width: 100% !important;
                            max-width: 100% !important;
                            margin: 0 0 18px 0 !important;
                            padding: 20px !important;
                            box-shadow: none !important;
                            border-radius: 0 !important;
                            background: white !important;
                        }

                        .flex-row-print-nowrap {
                        display: flex !important;
                        flex-direction: row !important;
                        flex-wrap: nowrap !important;
                        align-items: center !important;
                        justify-content: space-between !important;
                        }

                        .no-print {
                            display: none !important;
                        }

                        .invoice-print-item,
                        .invoice-print-information {
                            break-inside: avoid !important;
                            page-break-inside: avoid !important;
                        }

                        .invoice-print-area,
                        .invoice-print-area * {
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                        }
                    }
                `}
            </style>

            <div className="mx-auto max-w-full">
                <div className="no-print mb-4 flex flex-col gap-4 md:flex-row items-center md:justify-between">
                    <div className="flex items-start gap-3">
                        <button
                            type="button"
                            onClick={handleBack}
                            aria-label="Go back"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#DCE9E6] bg-white text-[#174D49] transition hover:bg-[#E8F3EF]"
                        >
                            <FiArrowLeft className="h-5 w-5" />
                        </button>

                        <h1 className="text-xl font-bold tracking-tight text-[#174D49] md:text-2xl">
                            Appointment Invoice
                        </h1>
                    </div>

                    <button
                        type="button"
                        onClick={handleDownloadInvoice}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D49] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1A6A56]"
                    >
                        <FiDownload className="h-4 w-4" />
                        Download Invoice PDF
                    </button>
                </div>

                <div className="invoice-print-area grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <main className="min-w-0">
                        <section className="invoice-print-document overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-sm">
                            <div className="flex flex-row-print-nowrap flex-col gap-4 border-b border-[#DCE9E6] p-3 md:flex-row md:items-center md:justify-between md:p-6">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174D49] text-white">
                                        <FiActivity className="h-6 w-6" />
                                    </div>

                                    <div>
                                        <h2 className="text-xl font-bold text-[#174D49]">
                                            MediConnect
                                        </h2>
                                        <p className="text-sm text-gray-800">
                                            Your Health, Our Priority
                                        </p>
                                    </div>
                                </div>

                                <div
                                    className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold ${isFullyPaid
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-amber-50 text-amber-700'
                                        }`}
                                >
                                    {isFullyPaid ? (
                                        <FiCheckCircle className="h-4 w-4" />
                                    ) : (
                                        <FiClock className="h-4 w-4" />
                                    )}

                                    {isFullyPaid
                                        ? 'Fully Paid'
                                        : (invoiceData.status
                                            ?.replace(/_/g, ' ')
                                            .replace(/\b\w/g, (char) =>
                                                char.toUpperCase()
                                            ) || 'Payment Pending')}
                                </div>
                            </div>

                            <div className="flex flex-row-print-nowrap flex-col gap-3 border-b border-[#DCE9E6] py-3 md:flex-row md:items-end md:justify-between px-7">
                                <div>
                                    <h2 className="text-3xl font-bold text-[#174D49]">
                                        Invoice
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-900">
                                        Generated on{' '}
                                        {formatDateTime(invoiceData.generatedAt)}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-[#F5F8F7] px-3 py-2 md:text-right">
                                    <span className="text-sm font-medium text-gray-700">
                                        Invoice Number
                                    </span>
                                    <p className="mt-1 break-all text-sm font-bold text-[#174D49]">
                                        {invoiceData.invoiceId
                                            ? invoiceData.invoiceId
                                                .slice(0, 8)
                                                .toUpperCase()
                                            : '—'}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 my-3 gap-3 p-5 md:grid-cols-2 md:px-6">
                                {[
                                    {
                                        label: 'Healthcare Provider',
                                        value: invoiceData.hospitalName || 'Hospital',
                                        icon: <FiMapPin />
                                    },
                                    {
                                        label: 'Patient',
                                        value: invoiceData.patientEmail || '—',
                                        icon: <FiUser />
                                    },
                                    {
                                        label: 'Invoice Date',
                                        value: formatDate(invoiceData.generatedAt),
                                        icon: <FiCalendar />
                                    },
                                    {
                                        label: 'Appointment Reference',
                                        value: invoiceData.appointmentId
                                            ? "#" + invoiceData.appointmentId
                                                .slice(0, 8)
                                                .toUpperCase()
                                            : '—',
                                        icon: <FiFileText />
                                    }
                                ].map((information) => (
                                    <div
                                        key={information.label}
                                        className="invoice-print-information flex min-w-0 items-start gap-3 rounded-xl border border-[#DCE9E6] p-3"
                                    >
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F3EF] text-[#174D49]">
                                            {information.icon}
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-gray-900">
                                                {information.label}
                                            </p>
                                            <p className="mt-1 break-words text-sm font-semibold text-[#174D49]">
                                                {information.value}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="px-5 pb-3 md:px-7">
                                <div className="flex flex-row-print-nowrap flex-col gap-2 border-b border-[#DCE9E6] pb-4 md:flex-row md:items-end md:justify-between">
                                    <div>
                                        <h3 className="text-lg font-bold text-[#174D49]">
                                            Invoice Breakdown
                                        </h3>
                                        <p className="mt-1 text-sm text-gray-800">
                                            {items.length}{' '}
                                            {items.length === 1
                                                ? 'charge'
                                                : 'charges'}{' '}
                                            associated with this appointment
                                        </p>
                                    </div>

                                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-800">
                                        Amount (INR)
                                    </span>
                                </div>
                            </div>

                            <div className="px-5 pb-5 md:px-7 md:pb-7">
                                {items.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE9E6] px-4 py-10 text-center">
                                        <FiFileText className="h-8 w-8 text-[#1A6A56]" />
                                        <p className="mt-3 text-sm text-gray-800">
                                            No invoice items found.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-[#DCE9E6]">
                                        {items.map((item, index) => {
                                            const info = getItemInfo(item);
                                            const paid = isItemPaid(item);

                                            return (
                                                <article
                                                    key={`${item.invoiceType}-${index}`}
                                                    className="invoice-print-item flex flex-row-print-nowrap flex-col gap-4 py-6 transition-all md:flex-row md:items-start"
                                                >
                                                    {/* Left Side: Icon Container */}
                                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49] shadow-sm">
                                                        {info.icon}
                                                    </div>

                                                    {/* Center: Title, Description Cards & References */}
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <h4 className="text-md font-semibold tracking-tight text-[#174D49]">
                                                                {info.title}
                                                            </h4>
                                                            <span
                                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border ${paid
                                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                                                                    : 'bg-amber-50 text-amber-700 border-amber-200/60'
                                                                    }`}
                                                            >
                                                                {paid ? <FiCheckCircle className="text-emerald-600" /> : <FiClock className="text-amber-600" />}
                                                                {paid ? 'Paid' : 'Unpaid'}
                                                            </span>
                                                        </div>

                                                        {/* Clean Sub-Receipt Grid List */}
                                                        {info.description && info.description.length > 0 && (
                                                            <div className="mt-3 overflow-hidden rounded-xl border border-[#E3ECEB] bg-[#FAFCFB] shadow-xs">
                                                                <table className="w-full text-left text-xs">
                                                                    <tbody className="divide-y divide-[#E3ECEB]/70">
                                                                        {info.description.map((descLine, i) => {
                                                                            const hasPriceDetails = descLine.includes(':') || descLine.includes('=');

                                                                            // FIX: Include CONSULTATION_FEE here
                                                                            const isFeeType =
                                                                                item.invoiceType === 'CONSULTATION_FEE' ||
                                                                                item.invoiceType === 'LAB_TESTS_FEE' ||
                                                                                item.invoiceType === 'PHARMACY_ORDER_FEE';

                                                                            if (hasPriceDetails && isFeeType) {
                                                                                let name = descLine;
                                                                                let mathOrPrice = '';

                                                                                if (descLine.includes('=')) {
                                                                                    const parts = descLine.split(/\s*(?=\([^)]*×[^)]*\))/);

                                                                                    if (parts.length > 1) {
                                                                                        name = parts[0].trim();

                                                                                        mathOrPrice = parts[1].replace(/^\(|\)$/g, '').trim();
                                                                                    }
                                                                                } else if (descLine.includes(':')) {
                                                                                    const parts = descLine.split(/[:(]/);
                                                                                    name = parts[0]?.trim();
                                                                                    mathOrPrice = descLine.substring(descLine.indexOf(':') + 1).replace(/^[:\s(]+|[\s)]+$/g, '').trim();
                                                                                }


                                                                                return (
                                                                                    <tr key={i} className="transition-colors mr-5 hover:bg-[#F4F8F7]/80">
                                                                                        <td className="px-4 py-2 font-semibold text-gray-900">{name}</td>
                                                                                        <td className="px-4 py-2 text-right font-mono font-semibold text-gray-800 whitespace-nowrap">
                                                                                            {mathOrPrice}
                                                                                        </td>
                                                                                    </tr>
                                                                                );
                                                                            }

                                                                            return (
                                                                                <tr key={i} className="transition-colors hover:bg-[#F4F8F7]/80">
                                                                                    <td colSpan={2} className="px-4 py-2 text-gray-800 font-medium leading-relaxed">
                                                                                        {descLine}
                                                                                    </td>
                                                                                </tr>
                                                                            );
                                                                        })}
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        )}


                                                        {/* Reference Meta Tag */}
                                                        {info.reference && (
                                                            <p className="mt-2 flex items-center gap-1.5 px-1 text-xs text-gray-800">
                                                                {info.reference}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Right Side: Price Action Area */}
                                                    <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-dashed border-[#DCE9E6] pt-3 md:flex-col md:items-end md:justify-start md:border-none md:pt-0">
                                                        <div className="flex flex-col md:items-end">
                                                            <span className="text-[10px] uppercase tracking-wider text-gray-800 font-medium md:hidden">
                                                                Total Amount
                                                            </span>
                                                            <strong className="font-mono text-base font-bold tracking-tight text-[#174D49]">
                                                                {formatCurrency(item.itemTotal)}
                                                            </strong>
                                                        </div>

                                                        {!paid && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handlePayItem(item)}
                                                                className="no-print inline-flex items-center gap-2 rounded-lg border border-[#1A6A56] bg-white px-3 py-2 text-xs font-semibold text-[#174D49] shadow-xs transition-all hover:bg-[#E8F3EF] active:scale-[0.98] focus:outline-hidden focus:ring-2 focus:ring-[#1A6A56]/20"
                                                            >
                                                                <FiCreditCard className="text-sm" />
                                                                Pay Now
                                                            </button>
                                                        )}
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>

                                )}
                            </div>

                            <div className="border-t border-[#DCE9E6] bg-[#F5F8F7] px-5 py-5 md:px-7">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#174D49]">
                                    <FiCheckCircle className="h-4 w-4 shrink-0" />
                                    Thank you for choosing MediConnect.
                                </div>

                                <p className="mt-2 text-xs leading-5 text-gray-800">
                                    This invoice reflects the charges provided
                                    by your healthcare provider.
                                </p>
                            </div>
                        </section>
                    </main>

                    <aside className="flex flex-col gap-5">
                        <section className="invoice-print-summary rounded-2xl border border-[#DCE9E6] bg-white p-5 shadow-sm md:p-6">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                                    <FiFileText className="h-5 w-5" />
                                </div>

                                <div>
                                    <h3 className="font-bold text-[#174D49]">
                                        Payment Summary
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-800">
                                        Your appointment charges
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 rounded-xl bg-[#F5F8F7] p-4">
                                <p className="text-sm font-medium text-gray-800">
                                    Total Invoice Amount
                                </p>
                                <p className="mt-2 text-2xl font-bold text-[#174D49]">
                                    {formatCurrency(invoiceTotal)}
                                </p>
                            </div>

                            <div className="mt-5 space-y-4">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-sm text-gray-800">
                                        Amount Paid
                                    </span>
                                    <strong className="text-sm font-bold text-emerald-700">
                                        {formatCurrency(paidAmount)}
                                    </strong>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-sm text-gray-800">
                                        Remaining Balance
                                    </span>
                                    <strong className="text-sm font-bold text-amber-700">
                                        {formatCurrency(remainingAmount)}
                                    </strong>
                                </div>
                            </div>

                            <div className="mt-6 border-t border-[#DCE9E6] pt-5">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-sm font-medium text-gray-900">
                                        Payment Progress
                                    </span>
                                    <strong className="text-sm font-bold text-[#174D49]">
                                        {paymentProgress}%
                                    </strong>
                                </div>

                                <div
                                    className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#E8F3EF]"
                                    role="progressbar"
                                    aria-valuenow={paymentProgress}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-label="Payment progress"
                                >
                                    <div
                                        className="h-full rounded-full bg-[#1A6A56] transition-all duration-500"
                                        style={{
                                            width: `${paymentProgress}%`
                                        }}
                                    />
                                </div>
                            </div>

                            {!isFullyPaid && unpaidItems.length > 0 && (
                                <button
                                    type="button"
                                    onClick={handlePayAllRemaining}
                                    className="no-print mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#174D49] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56]"
                                >
                                    <FiCreditCard className="h-4 w-4" />
                                    <span>Pay All Remaining</span>
                                    <FiArrowUpRight className="ml-auto h-4 w-4" />
                                </button>
                            )}

                            {isFullyPaid && (
                                <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                                    <FiCheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />

                                    <div>
                                        <p className="text-sm font-bold text-emerald-800">
                                            All caught up!
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-emerald-700">
                                            All invoice charges have been paid.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </section>

                        <section className="no-print flex items-start gap-3 rounded-2xl border border-[#DCE9E6] bg-white p-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                                <FiActivity className="h-5 w-5" />
                            </div>

                            <div>
                                <h4 className="text-sm font-bold text-[#174D49]">
                                    Need help with your bill?
                                </h4>

                                <p className="mt-2 text-sm leading-6 text-gray-800">
                                    Contact {invoiceData.hospitalName || 'your hospital'}{' '}
                                    if you have questions about these charges.
                                </p>
                            </div>
                        </section>

                        <button
                            type="button"
                            onClick={handleDownloadInvoice}
                            className="no-print inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DCE9E6] bg-white px-4 py-3 text-sm font-semibold text-[#174D49] transition hover:bg-[#E8F3EF]"
                        >
                            <FiDownload className="h-4 w-4" />
                            Download Invoice
                        </button>
                    </aside>
                </div>
            </div>
        </div>
    );
}

export default InvoiceDetails;