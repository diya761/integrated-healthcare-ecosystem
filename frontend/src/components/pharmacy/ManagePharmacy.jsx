import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useGetMyPharmaciesQuery } from '../../services/pharmacyApi';
import PermissionGuard from '../auth/PermissionGuard';

import {
    BsArrowRight,
    BsBuilding,
    BsGeoAlt,
    BsTelephone,
    BsEnvelope,
    BsClock,
    BsTruck,
    BsAward,
    BsShieldCheck,
    BsFileEarmarkText,
    BsExclamationCircle,
    BsShop,
} from 'react-icons/bs';

import { AiFillMedicineBox } from 'react-icons/ai';
import { FaCheckCircle, FaHospital } from 'react-icons/fa';
import { FaCircleMinus } from 'react-icons/fa6';
import { TbChecklist, TbUsers } from "react-icons/tb";
import StatCard from '../ui/StatCard';
import ViewPharmacyStaffDetails from './ViewPharmacyStaffDetails';

const PharmacySkeleton = () => (
    <div className="w-full animate-pulse space-y-6">
        <div className="space-y-2">
            <div className="h-8 w-52 rounded-lg bg-slate-200" />
            <div className="h-4 w-72 max-w-full rounded bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((item) => (
                <div
                    key={item}
                    className="h-28 rounded-2xl border border-slate-100 bg-white"
                />
            ))}
        </div>

        {[1, 2].map((item) => (
            <div
                key={item}
                className="h-80 rounded-2xl border border-slate-100 bg-white"
            />
        ))}
    </div>
);

function ManagePharmacy() {
    const { user } = useSelector((state) => state.auth);
    const [currentTab, setTab] = useState(1);
    const [viewStaffDetails, setViewStaffDetails] = useState(false);
    const [selectedPharmacy, setSelectedPharmacy] = useState(null);

    const {
        data: myPharmacies,
        isLoading,
        isError,
        error,
        refetch,
    } = useGetMyPharmaciesQuery(user?.userId, {
        skip: !user?.userId,
    });

    const handleStaffDetails = (pharmacy) => {
        setViewStaffDetails(true);
        setSelectedPharmacy(pharmacy);
    }
    // Loading state
    if (isLoading) {
        return (
            <div className="w-full min-h-[50vh] flex justify-center py-4">
                <div className="w-full max-w-8xl mx-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8 md:p-12">
                    <PharmacySkeleton />
                </div>
            </div>
        );
    }

    // Error state
    if (isError) {
        return (
            <div className="w-full min-h-[50vh] flex items-center justify-center px-4 py-8">
                <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                        <BsExclamationCircle size={28} />
                    </div>

                    <h2 className="mt-4 text-xl font-bold text-slate-900">
                        Unable to load pharmacies
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                        {error?.data?.message ||
                            error?.message ||
                            'Something went wrong while fetching your pharmacy details.'}
                    </p>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#174d49] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123e3b] focus:outline-none focus:ring-2 focus:ring-[#174d49] focus:ring-offset-2"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    const pharmacies = Array.isArray(myPharmacies)
        ? myPharmacies
        : [];

    const activeCount = pharmacies.filter(
        (pharmacy) => pharmacy.active === true
    ).length;

    const inactiveCount = pharmacies.length - activeCount;

    const statCards = [
        {
            title: 'Total Pharmacies',
            value: pharmacies.length,
            icon: AiFillMedicineBox,
            color: 'border-slate-200 bg-slate-50 text-slate-700',
            cardStyle: 'bg-white border-slate-200 hover:border-slate-300',
            tab: 1
        },
        {
            title: 'Active Pharmacies',
            value: activeCount,
            icon: FaCheckCircle,
            color: 'border-emerald-200 bg-emerald-50 text-emerald-700',
            cardStyle: 'bg-white border-slate-200 hover:border-emerald-300',
            tab: 2
        },
        {
            title: 'Inactive Pharmacies',
            value: inactiveCount,
            icon: FaCircleMinus,
            color: 'border-rose-200 bg-rose-50 text-rose-700',
            cardStyle: 'bg-white border-slate-200 hover:border-rose-300',
            tab: 3
        },
    ];

    return (
        <div className="w-full min-h-[50vh] flex items-top justify-center py-4">
            <div className="mx-4 w-full max-w-8xl rounded-2xl border border-slate-100 bg-white p-3 shadow-sm sm:p-5 md:p-8">

                {/* Header */}
                <div className="flex flex-col items-top gap-4 border-b border-slate-100 pb-3 md:flex-row md:items-center md:justify-between">
                    <div>
                        <div className="flex items-center gap-2">

                            <h1 className="text-xl font-bold text-black md:text-3xl">
                                My Pharmacies
                            </h1>
                        </div>

                        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#36615b] md:text-base">
                            View your linked pharmacies, verify their
                            operational details, and access inventory
                            management.
                        </p>
                    </div>

                    <div className="flex w-fit items-center gap-2 rounded-lg border border-[#dce9e6] bg-[#f4f8f6] px-4 py-2">
                        <span className="text-md font-medium text-[#031c1b]">
                            Linked pharmacies
                        </span>

                        <span className="rounded-xl bg-white px-2.5 py-0.5 text-md font-bold text-[#031c1b] shadow-sm">
                            {pharmacies.length}
                        </span>
                    </div>
                </div>

                {/* Summary cards */}
                <div className="my-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {statCards.map((card) => (
                        <StatCard
                            key={card.title}
                            title={card.title}
                            value={card.value}
                            icon={card.icon}
                            color={card.color}
                            tab={card.tab}
                            setTab={setTab}
                            cardStyle={card.cardStyle}
                        />
                    ))}
                </div>

                {/* Empty state */}
                {pharmacies.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#cbdcd8] bg-[#f8fbfa] px-5 py-14 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e8f1ef] text-[#174d49]">
                            <BsShop size={30} />
                        </div>

                        <h3 className="mt-5 text-lg font-bold text-slate-900">
                            No pharmacies linked yet
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                            Your linked pharmacies will appear here once
                            they are associated with your profile.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {pharmacies.filter(ph => (currentTab === 2) ? ph.active : (currentTab === 3 ? !ph.active : ph))
                            .map((pharmacy) => {
                                const isActive = pharmacy.active === true;
                                const details = pharmacy.additionalDetails || {};
                                const address = pharmacy.address || {};

                                return (
                                    <article
                                        key={pharmacy.pharmacyId}
                                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-[#def0ec] hover:shadow-md"
                                    >
                                        {/* Card header */}
                                        <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-[#f3f8f6] to-white p-5 sm:p-6 md:flex-row md:items-start md:justify-between">
                                            <div className="flex min-w-0 items-start gap-4">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#dce9e6] bg-white text-[#174d49] shadow-sm">
                                                    <FaHospital size={22} />
                                                </div>

                                                <div className="min-w-0">
                                                    <h3 className="break-words text-xl font-bold text-slate-900 md:text-2xl">
                                                        {pharmacy.pharmacyName ||
                                                            'Unnamed Pharmacy'}
                                                    </h3>

                                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-semibold ${isActive
                                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                                : 'border-rose-200 bg-rose-50 text-rose-700'
                                                                }`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${isActive
                                                                    ? 'bg-emerald-500'
                                                                    : 'bg-rose-500'
                                                                    }`}
                                                            />
                                                            {isActive
                                                                ? 'Active'
                                                                : 'Inactive'}
                                                        </span>

                                                        {details.is24by7 && (
                                                            <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-sm font-semibold text-blue-900">
                                                                Open 24/7
                                                            </span>
                                                        )}

                                                        {details.accreditations && (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-sm font-medium text-amber-800">
                                                                <BsAward size={13} />
                                                                {details.accreditations}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {pharmacy.hospitalName && (
                                                        <p className="mt-3 flex items-start gap-2 text-md text-slate-600">
                                                            <BsBuilding
                                                                className="mt-0.5 shrink-0 text-[#0c2b26]"
                                                                size={15}
                                                            />

                                                            <span>
                                                                Affiliated with{' '}
                                                                <span className="font-semibold text-[#174d49]">
                                                                    {pharmacy.hospitalName}
                                                                </span>
                                                            </span>
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Card details */}
                                        <div className="grid grid-cols-1 gap-10 sm:p-6 md:grid-cols-2 xl:grid-cols-3">

                                            {/* Location */}
                                            <section className="min-w-0">
                                                <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-600">
                                                    Location
                                                </h4>

                                                <div className="flex items-start gap-3">
                                                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-[#0c2b26]">
                                                        <BsGeoAlt size={17} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="break-words text-sm font-medium leading-6 text-slate-900">
                                                            {address.addressLine ||
                                                                'Address not provided'}
                                                        </p>

                                                        <p className="mt-1 text-sm leading-5 text-slate-600">
                                                            {[
                                                                address.city,
                                                                address.state,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(', ') ||
                                                                'City and state not provided'}
                                                        </p>

                                                        {(address.pinCode ||
                                                            address.country) && (
                                                                <p className="mt-1 text-sm text-slate-600">
                                                                    {[
                                                                        address.pinCode &&
                                                                        `PIN ${address.pinCode}`,
                                                                        address.country,
                                                                    ]
                                                                        .filter(Boolean)
                                                                        .join(' · ')}
                                                                </p>
                                                            )}
                                                    </div>
                                                </div>

                                                {details.services && (
                                                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#dce9e6] bg-[#f5f9f8] p-3 text-sm text-[#0c2b26] mx-2">
                                                        <BsTruck className="mt-0.5 shrink-0 text-[#0c2b26]" size={16} />

                                                        <span className="break-words">
                                                            <span className="font-semibold">
                                                                Services:{' '}
                                                            </span>
                                                            {details.services}
                                                        </span>
                                                    </div>
                                                )}
                                            </section>

                                            {/* Licensing */}
                                            <section className="min-w-0 md:col-span-2 xl:col-span-1">
                                                <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-600">
                                                    Licensing & Compliance
                                                </h4>

                                                <div className="">
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                                            <BsShieldCheck size={17} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="text-sm text-slate-600">
                                                                Licence number
                                                            </p>

                                                            <p className="mt-1 break-all text-sm font-semibold text-slate-800">
                                                                {pharmacy.licenceNumber ||
                                                                    'Not provided'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="my-4 border-t border-slate-200" />

                                                    <div className="flex items-start gap-3">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                                            <BsFileEarmarkText size={16} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="text-sm text-slate-600">
                                                                Licence expiry date
                                                            </p>

                                                            <p className="mt-1 text-sm font-semibold text-slate-800">
                                                                {details.licenceExpiryDate ||
                                                                    'Not provided'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {details.accreditations && (
                                                        <>
                                                            <div className="my-4 border-t border-slate-200" />

                                                            <div className="flex items-start gap-3">
                                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">

                                                                    <BsAward
                                                                        className="mt-0.5"
                                                                        size={17}
                                                                    />
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <p className="text-sm text-slate-600">
                                                                        Accreditations
                                                                    </p>

                                                                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                                                                        {details.accreditations}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            </section>

                                            {/* Contact & hours */}
                                            <section className="min-w-0">
                                                <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-600">
                                                    Contact & Operations
                                                </h4>

                                                <div className="space-y-4">
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-[#0c2b26]">
                                                            <BsClock size={17} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="text-sm text-slate-600">
                                                                Operating hours
                                                            </p>

                                                            <p className="mt-1 break-words text-sm font-medium text-slate-800">
                                                                {details.is24by7
                                                                    ? 'Open 24 hours'
                                                                    : pharmacy.operatingHours ||
                                                                    'Not specified'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-start gap-3">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-[#0c2b26]">
                                                            <BsTelephone size={16} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="text-sm text-slate-600">
                                                                Phone number
                                                            </p>

                                                            {pharmacy.phoneNumber ? (
                                                                <a
                                                                    href={`tel:${pharmacy.phoneNumber}`}
                                                                    className="mt-1 block break-all text-sm font-medium text-slate-700 transition-colors hover:text-[#174d49] hover:underline"
                                                                >
                                                                    {pharmacy.phoneNumber}
                                                                </a>
                                                            ) : (
                                                                <p className="mt-1 text-sm text-slate-600">
                                                                    Not provided
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex items-start gap-3">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-[#0c2b26]">
                                                            <BsEnvelope size={16} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="text-sm text-slate-600">
                                                                Email address
                                                            </p>

                                                            {pharmacy.email ? (
                                                                <a
                                                                    href={`mailto:${pharmacy.email}`}
                                                                    className="mt-1 block break-all text-sm font-medium text-slate-700 transition-colors hover:text-[#174d49] hover:underline"
                                                                >
                                                                    {pharmacy.email}
                                                                </a>
                                                            ) : (
                                                                <p className="mt-1 text-sm text-slate-600">
                                                                    Not provided
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </section>
                                        </div>

                                        {/* Card footer */}
                                        <div className="flex flex-col gap-4 border-t border-slate-100 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                            <div>
                                                {!isActive && (
                                                    <p className="text-sm font-medium leading-5 text-amber-600 flex items-center gap-1.5">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                                                        This pharmacy is currently inactive.
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                                                {/* Staff Details (Secondary Action) */}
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
                                                            className={isActive ? 'text-slate-500 transition-colors group-hover:text-[#123e3b]' : 'text-slate-400'}
                                                        />
                                                        <span>Staff Details</span>
                                                    </button>
                                                </PermissionGuard>

                                                {/* Manage Inventory (Primary Action) */}
                                                <PermissionGuard permission="MANAGE_PHARMACY_INVENTORY">
                                                    <Link
                                                        to={isActive ? `/pharmacy-inventory/${pharmacy.pharmacyId}` : '#'}
                                                        aria-disabled={!isActive}
                                                        tabIndex={isActive ? 0 : -1}
                                                        onClick={(e) => !isActive && e.preventDefault()}
                                                        className={`group inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 sm:w-auto ${isActive
                                                                ? 'bg-[#174d49] text-white shadow-sm hover:bg-[#123e3b] hover:shadow active:scale-[0.98] focus:ring-[#174d49]'
                                                                : 'pointer-events-none cursor-not-allowed border border-slate-200/80 bg-slate-100 text-slate-400'
                                                            }`}
                                                    >
                                                        <TbChecklist
                                                            size={18}
                                                            className={isActive ? 'text-white/90 transition-transform group-hover:scale-105' : 'text-slate-400'}
                                                        />
                                                        <span>Manage Inventory</span>
                                                    </Link>
                                                </PermissionGuard>

                                                {/* Manage Orders (Contextual Primary/Accent Action) */}
                                                {isActive && (
                                                    <Link
                                                        to={`/pharmacy/orders/${pharmacy.pharmacyId}`}
                                                        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#174d49]/20 bg-[#174d49]/5 px-4 py-2.5 text-sm font-semibold text-[#123e3b] transition-all duration-200 hover:border-[#174d49]/30 hover:bg-[#174d49]/10 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#174d49] focus:ring-offset-2 sm:w-auto"
                                                    >
                                                        <span>Manage Orders</span>
                                                        <BsArrowRight
                                                            size={15}
                                                            className="text-[#123e3b] transition-transform duration-200 group-hover:translate-x-1"
                                                        />
                                                    </Link>
                                                )}
                                            </div>

                                        </div>

                                    </article>
                                );
                            })}
                    </div>
                )}
            </div>
            {viewStaffDetails && selectedPharmacy && <ViewPharmacyStaffDetails pharmacy={selectedPharmacy} onClose={() => setViewStaffDetails(false)} />}

        </div>
    );
}

export default ManagePharmacy;