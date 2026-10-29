import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
    FiActivity,
    FiArrowRight,
    FiCalendar,
    FiCheckCircle,
    FiClock,
    FiFileText,
    FiMapPin,
    FiRotateCcw,
    FiSearch,
    FiUser,
    FiXCircle
} from 'react-icons/fi';
import { useViewPatientInvoiceQuery } from '../../services/invoiceApi';
import { LuClipboardList } from 'react-icons/lu';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);

const parseDate = (value) => {
    if (!value) return null;
    const date = Array.isArray(value)
        ? new Date(
            value[0],
            (value[1] || 1) - 1,
            value[2] || 1,
            value[3] || 0,
            value[4] || 0,
            value[5] || 0
        )
        : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
    const date = parseDate(value);
    return date
        ? date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        : '—';
};

const getStatus = (invoice) => {
    if (invoice?.status === 'PAID') return 'PAID';
    if (invoice?.status === 'CANCELLED') return 'CANCELLED';
    return invoice?.status || 'PAYMENT_PENDING';
};

const statusClasses = (status) => {
    if (status === 'PAID') {
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (status === 'CANCELLED') {
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
    return 'bg-amber-50 text-amber-700 border-amber-200';
};

function PatientInvoices() {
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const { data, isLoading, isError, refetch } = useViewPatientInvoiceQuery(user?.userId, {
        skip: !user?.userId
    });

    const invoices = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
            ? data.content
            : Array.isArray(data?.invoices)
                ? data.invoices
                : [];

    // Metrics Calculations
    const totalAmount = invoices.reduce((sum, invoice) => sum + (Number(invoice?.invoiceTotal) || 0), 0);

    const pendingCount = invoices.filter((invoice) => {
        const status = getStatus(invoice);
        return status !== 'PAID' && status !== 'CANCELLED';
    }).length;

    const paidCount = invoices.filter((invoice) => getStatus(invoice) === 'PAID').length;
    const cancelledCount = invoices.filter((invoice) => getStatus(invoice) === 'CANCELLED').length;

    const filteredInvoices = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();
        return invoices
            .filter((invoice) => {
                const status = getStatus(invoice);
                const matchesStatus = statusFilter === 'ALL' || status === statusFilter;

                const matchesSearch =
                    !normalizedSearch ||
                    String(invoice?.hospitalName || '').toLowerCase().includes(normalizedSearch) ||
                    String(invoice?.patientEmail || '').toLowerCase().includes(normalizedSearch) ||
                    String(invoice?.invoiceId || invoice?.id || '').toLowerCase().includes(normalizedSearch) ||
                    String(invoice?.appointmentId || '').toLowerCase().includes(normalizedSearch);

                return matchesStatus && matchesSearch;
            })
            .sort((a, b) => {
                const dateA = parseDate(a?.generatedAt)?.getTime() || 0;
                const dateB = parseDate(b?.generatedAt)?.getTime() || 0;
                return dateB - dateA;
            });
    }, [invoices, search, statusFilter]);

    const openInvoice = (invoice) => {
        const invoiceId = invoice?.invoiceId || invoice?.id;
        if (!invoiceId) return;
        navigate(`/invoice/${encodeURIComponent(invoiceId)}`);
    };

    if (isLoading) {
        return (
            <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 bg-[#F5F8F7] px-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DCE9E6] border-t-[#1A6A56]" />
                <p className="text-sm font-medium text-[#174D49]">Loading your invoices...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center bg-[#F5F8F7] px-4 py-8">
                <div className="w-full max-w-md rounded-2xl border border-[#DCE9E6] bg-white p-7 text-center shadow-sm">
                    <FiFileText className="mx-auto h-10 w-10 text-[#1A6A56]" />
                    <h2 className="mt-4 text-lg font-bold text-[#174D49]">Unable to load invoices</h2>
                    <p className="mt-2 text-sm text-gray-700">Please try again in a moment.</p>
                    <button
                        type="button"
                        onClick={refetch}
                        className="mt-5 rounded-xl bg-[#174D49] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56]"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F5F8F7] px-3 py-5 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-full">
                <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#174D49] text-white">
                            <FiActivity className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#174D49]">My Invoices</h1>
                            <p className="mt-1 text-md text-gray-700 font-normal">
                                Filter invoices by clicking any metric below.
                            </p>
                        </div>
                    </div>
                    <div className="rounded-xl bg-white border border-[#DCE9E6] px-5 py-3 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                        <span className="text-base font-bold text-[#174D49]">
                            Total Outstanding Valuation: {formatCurrency(totalAmount)}
                        </span>
                    </div>
                </header>

                {/* Status Cards Grid */}
                <section className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <button
                        type="button"
                        onClick={() => setStatusFilter('ALL')}
                        className={`group text-left rounded-2xl border px-5 py-3 shadow-sm transition-all duration-200 outline-none hover:translate-y-[-2px] hover:shadow-md ${statusFilter === 'ALL'
                            ? 'border-[#174D49] bg-[#E8F3EF]/30 ring-2 ring-[#174D49]/10'
                            : 'border-[#DCE9E6] bg-white hover:border-[#174D49]/50'
                            }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-md font-semibold text-gray-700 group-hover:text-[#174D49] transition-colors">Total Invoices</span>
                            <FiFileText className={`h-6 w-6 ${statusFilter === 'ALL' ? 'text-[#174D49]' : 'text-gray-600'}`} />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-[#174D49]">{invoices.length}</p>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusFilter('PAYMENT_PENDING')}
                        className={`group text-left rounded-2xl border px-5 py-3 shadow-sm transition-all duration-200 outline-none hover:translate-y-[-2px] hover:shadow-md ${statusFilter === 'PAYMENT_PENDING'
                            ? 'border-amber-500 bg-amber-50/30 ring-2 ring-amber-500/10'
                            : 'border-[#DCE9E6] bg-white hover:border-amber-500/50'
                            }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-md font-semibold text-gray-700 group-hover:text-amber-700 transition-colors">Pending Payments</span>
                            <FiClock className={`h-6 w-6 ${statusFilter === 'PAYMENT_PENDING' ? 'text-amber-500' : 'text-gray-600'}`} />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-amber-600">{pendingCount}</p>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusFilter('PAID')}
                        className={`group text-left rounded-2xl border px-5 py-3 shadow-sm transition-all duration-200 outline-none hover:translate-y-[-2px] hover:shadow-md ${statusFilter === 'PAID'
                            ? 'border-emerald-600 bg-emerald-50/30 ring-2 ring-emerald-600/10'
                            : 'border-[#DCE9E6] bg-white hover:border-emerald-600/50'
                            }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-md font-semibold text-gray-700 group-hover:text-emerald-700 transition-colors">Paid Invoices</span>
                            <FiCheckCircle className={`h-6 w-6 ${statusFilter === 'PAID' ? 'text-emerald-600' : 'text-gray-600'}`} />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-emerald-600">{paidCount}</p>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusFilter('CANCELLED')}
                        className={`group text-left rounded-2xl border px-5 py-3 shadow-sm transition-all duration-200 outline-none hover:translate-y-[-2px] hover:shadow-md ${statusFilter === 'CANCELLED'
                            ? 'border-rose-500 bg-rose-50/30 ring-2 ring-rose-500/10'
                            : 'border-[#DCE9E6] bg-white hover:border-rose-500/50'
                            }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-md font-semibold text-gray-700 group-hover:text-rose-700 transition-colors">Cancelled</span>
                            <FiXCircle className={`h-6 w-6 ${statusFilter === 'CANCELLED' ? 'text-rose-500' : 'text-gray-600'}`} />
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-rose-600">{cancelledCount}</p>
                    </button>
                </section>

                {/* History Section Layout */}
                <section className="overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-gray-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                        {/* Left Section: Typography & Badge */}
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="space-y-0.5">
                                <h2 className="text-xl font-bold tracking-tight text-[#174D49]">
                                    Invoice History
                                </h2>
                                <p className="flex items-center gap-1.5 text-[14px] font-medium text-gray-600">
                                    <span>Showing {invoices.length} {invoices.length <= 1 ? "invoice" : "invoices"}</span>
                                </p>
                            </div>


                        </div>
                        {/* Right Section: Modern Search Bar */}
                        <div className="w-full sm:w-auto flex items-center gap-2">
                            <div className="relative w-full sm:w-64">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                                    <FiSearch className="h-4 w-4 text-gray-700 transition-colors duration-200 peer-focus:text-[#1A6A56]" />
                                </div>
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search provider, email, ID..."
                                    className="peer w-full rounded-xl border border-gray-200 bg-gray-50/50 py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all duration-200 hover:border-gray-300 focus:border-[#1A6A56] focus:bg-white focus:ring-4 focus:ring-[#1A6A56]/10"
                                />
                            </div>

                            {/* Reset Button */}
                            {(statusFilter !== 'ALL' || search !== "") && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStatusFilter('ALL');
                                        setSearch("");
                                    }}
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#E8F3EF] px-3 py-2.5 text-sm font-medium text-[#174D49] transition-all duration-200 hover:bg-[#d5eae2] focus:outline-none focus:ring-4 focus:ring-[#1A6A56]/10 active:scale-95 whitespace-nowrap"
                                >
                                    <FiRotateCcw className="h-3.5 w-3.5" /> {/* Import { FiRotateCcw } from 'react-icons/fi' */}
                                    Reset
                                </button>
                            )}
                        </div>


                    </div>

                    {filteredInvoices.length === 0 ? (
                        <div className="flex flex-col items-center px-5 py-14 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F3EF] text-[#174D49]">
                                <FiFileText className="h-7 w-7" />
                            </div>
                            <h3 className="mt-4 font-semibold text-[#174D49]">
                                {invoices.length ? 'No matching invoices' : 'No invoices yet'}
                            </h3>
                            <p className="mt-1 max-w-sm text-sm text-gray-600">
                                {invoices.length
                                    ? 'Try changing your search keywords or choosing an alternate filter card.'
                                    : 'Invoices generated for your healthcare visits will appear here.'}
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-[#E8EFED]">
                            {filteredInvoices.map((invoice, index) => {
                                const invoiceId = invoice?.invoiceId || invoice?.id;
                                const status = getStatus(invoice);
                                const itemCount = Array.isArray(invoice?.items) ? invoice.items.length : null;
                                const isWalkIn = !invoice?.appointmentId;

                                return (
                                    <article
                                        key={invoiceId || `${invoice?.generatedAt || 'invoice'}-${index}`}
                                        className="flex flex-col gap-4 p-4 transition hover:bg-[#FAFCFB] sm:flex-row sm:items-center sm:justify-between sm:p-5"
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                                                <FiFileText className="h-5 w-5" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="font-semibold text-[#174D49]">
                                                        {invoice?.hospitalName || 'Healthcare Provider'}
                                                    </h3>
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClasses(
                                                            status
                                                        )}`}
                                                    >
                                                        {status === 'PAID' ? <FiCheckCircle /> : <FiClock />}
                                                        {status
                                                            .replace(/_/g, ' ')
                                                            .toLowerCase()
                                                            .replace(/\b\w/g, (char) => char.toUpperCase())}
                                                    </span>
                                                </div>
                                                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-gray-700">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <FiCalendar className="h-3.5 w-3.5" />
                                                        {formatDate(invoice?.generatedAt)}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <FiMapPin className="h-3.5 w-3.5" />
                                                        {isWalkIn ? 'Direct invoice' : 'Appointment Invoice'}
                                                    </span>
                                                    {itemCount !== null && (
                                                        <span className="inline-flex items-center gap-1">
                                                            <LuClipboardList className="h-3.5 w-3.5" />
                                                            {itemCount} {itemCount === 1 ? 'charge' : 'charges'}
                                                        </span>
                                                    )}
                                                </div>
                                                {invoice?.patientEmail && (
                                                    <p className="mt-2 flex items-center gap-1.5 break-all text-sm text-gray-700">
                                                        <FiUser className="h-3.5 w-3.5 shrink-0" />
                                                        {invoice.patientEmail}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between gap-4 border-t border-dashed border-[#DCE9E6] pt-3 sm:border-0 sm:pt-0">
                                            <div className="sm:text-right">
                                                <p className="text-sm text-gray-700">Invoice total</p>
                                                <p className="mt-0.5 text-lg font-bold text-[#174D49]">
                                                    {formatCurrency(invoice?.invoiceTotal)}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => openInvoice(invoice)}
                                                disabled={!invoiceId}
                                                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#174D49] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A6A56] disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                View Details
                                                <FiArrowRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default PatientInvoices;

