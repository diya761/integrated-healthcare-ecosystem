import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
    FiUser,
    FiMail,
    FiPhone,
    FiCalendar,
    FiDroplet,
    FiMapPin,
    FiEdit2,
    FiCheck,
    FiX,
    FiLoader,
    FiCheckCircle,
    FiAlertCircle,
    FiHeart,
    FiShield,
    FiRefreshCw,
    FiBriefcase,
} from 'react-icons/fi';
import {
    useViewProfileQuery,
    useUpdateProfileMutation,
} from '../../services/userApi';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const EMPTY_ADDRESS = {
    addressLine: '',
    city: '',
    state: '',
    country: 'India',
    pinCode: '',
};

// Standard medical & emergency fields available for all users
const MEDICAL_METADATA_FIELDS = [
    {
        key: 'emergencyContactName',
        label: 'Emergency Contact Name',
        placeholder: 'e.g. Rajesh Sharma',
        type: 'text',
    },
    {
        key: 'emergencyContactPhone',
        label: 'Emergency Contact Phone',
        placeholder: 'e.g. +91 98765 43210',
        type: 'tel',
    },
    {
        key: 'allergies',
        label: 'Known Allergies',
        placeholder: 'e.g. Penicillin, Peanuts, Dust',
        type: 'text',
    },
    {
        key: 'chronicConditions',
        label: 'Chronic Conditions',
        placeholder: 'e.g. Hypertension, Type 2 Diabetes',
        type: 'text',
    },
    {
        key: 'currentMedications',
        label: 'Current Medications',
        placeholder: 'e.g. Metformin 500mg',
        type: 'text',
    },
    {
        key: 'insuranceProvider',
        label: 'Health Insurance Provider',
        placeholder: 'e.g. Star Health / Policy No.',
        type: 'text',
    },
];

const MEDICAL_KEY_SET = new Set(MEDICAL_METADATA_FIELDS.map((f) => f.key));

// Preferred display order for role-assigned metadata keys
const ROLE_FIELD_CONFIG = {
    Expertise: { order: 1, placeholder: 'e.g. Gastrology', inputType: 'text' },
    Qualifications: { order: 2, placeholder: 'e.g. MBBS, MD / M. Pharm', inputType: 'text' },
    'Years Of Experience': { order: 3, placeholder: 'e.g. 10', inputType: 'number' },
    'Morning Shift': { order: 4, placeholder: 'e.g. 9:00 AM to 1:00 PM', inputType: 'text' },
    'Evening Shift': { order: 5, placeholder: 'e.g. 8:00 PM to 11:00 PM', inputType: 'text' },
};

function calculateAgeFromDob(dobString) {
    if (!dobString) return null;
    const dob = new Date(dobString);
    if (Number.isNaN(dob.getTime())) return null;

    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();

    if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < dob.getDate())
    ) {
        age -= 1;
    }

    return age >= 0 ? age : null;
}

function normalizeAddress(rawAddress) {
    if (!rawAddress || typeof rawAddress !== 'object') {
        return { ...EMPTY_ADDRESS };
    }

    return {
        addressLine: rawAddress.addressLine ?? '',
        city: rawAddress.city ?? '',
        state: rawAddress.state ?? '',
        country: rawAddress.country ?? 'India',
        pinCode: rawAddress.pinCode ?? '',
    };
}

function extractMedicalMetadata(rawMetadata) {
    const source =
        rawMetadata && typeof rawMetadata === 'object' && !Array.isArray(rawMetadata)
            ? rawMetadata
            : {};

    const result = {};
    MEDICAL_METADATA_FIELDS.forEach(({ key }) => {
        result[key] = source[key] != null ? String(source[key]) : '';
    });
    return result;
}

// Extracts role/professional keys (Expertise, Qualifications, Shifts, Experience) only if present on the profile
function extractRoleMetadataEntries(rawMetadata) {
    if (!rawMetadata || typeof rawMetadata !== 'object' || Array.isArray(rawMetadata)) {
        return [];
    }

    return Object.entries(rawMetadata)
        .filter(([key, val]) => !MEDICAL_KEY_SET.has(key) && val != null && String(val).trim() !== '')
        .sort(([keyA], [keyB]) => {
            const orderA = ROLE_FIELD_CONFIG[keyA]?.order ?? 99;
            const orderB = ROLE_FIELD_CONFIG[keyB]?.order ?? 99;
            if (orderA !== orderB) return orderA - orderB;
            return keyA.localeCompare(keyB);
        })
        .map(([key, val]) => ({
            key,
            label: key,
            value: String(val),
            originalType: typeof val,
            inputType:
                ROLE_FIELD_CONFIG[key]?.inputType ??
                (typeof val === 'number' ? 'number' : 'text'),
            placeholder: ROLE_FIELD_CONFIG[key]?.placeholder ?? `Enter ${key}`,
        }));
}

function UserProfile() {
    const { user } = useSelector((state) => state.auth);
    const userId = user?.userId ?? user?.id;

    const {
        data: profileResponse,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useViewProfileQuery(userId, {
        skip: !userId,
    });

    const [updateProfile, { isLoading: isUpdating }] =
        useUpdateProfileMutation();

    const profile = profileResponse?.data ?? profileResponse;

    const [isEditing, setIsEditing] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [validationError, setValidationError] = useState('');

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        dateOfBirth: '',
        bloodGroup: '',
        address: { ...EMPTY_ADDRESS },
        medicalMetadata: extractMedicalMetadata(null),
        roleMetadataEntries: [],
    });

    const hydrateForm = (sourceProfile) => {
        if (!sourceProfile) return;

        setFormData({
            firstName: sourceProfile.firstName ?? '',
            lastName: sourceProfile.lastName ?? '',
            phone: sourceProfile.phone ?? '',
            dateOfBirth: sourceProfile.dateOfBirth
                ? String(sourceProfile.dateOfBirth).slice(0, 10)
                : '',
            bloodGroup: sourceProfile.bloodGroup ?? '',
            address: normalizeAddress(sourceProfile.address),
            medicalMetadata: extractMedicalMetadata(sourceProfile.metadata),
            roleMetadataEntries: extractRoleMetadataEntries(sourceProfile.metadata),
        });
    };

    useEffect(() => {
        if (profile && !isEditing) {
            hydrateForm(profile);
        }
    }, [profile, isEditing]);

    const displayAge = useMemo(() => {
        if (isEditing && formData.dateOfBirth) {
            return calculateAgeFromDob(formData.dateOfBirth);
        }
        return profile?.age ?? calculateAgeFromDob(profile?.dateOfBirth);
    }, [isEditing, formData.dateOfBirth, profile]);

    const roleMetadataViewList = useMemo(
        () => extractRoleMetadataEntries(profile?.metadata),
        [profile]
    );

    const populatedMedicalFields = useMemo(() => {
        const rawMeta =
            profile?.metadata &&
            typeof profile.metadata === 'object' &&
            !Array.isArray(profile.metadata)
                ? profile.metadata
                : {};

        return MEDICAL_METADATA_FIELDS.filter(({ key }) => {
            const val = rawMeta[key];
            return val != null && String(val).trim() !== '';
        }).map((field) => ({
            ...field,
            value: String(rawMeta[field.key]).trim(),
        }));
    }, [profile]);

    const getErrorMessage = (err, fallback) =>
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        fallback;

    const handleEnterEditMode = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setFeedback(null);
        setValidationError('');
        hydrateForm(profile);
        setIsEditing(true);
    };

    const handleCancelEdit = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setValidationError('');
        setFeedback(null);
        hydrateForm(profile);
        setIsEditing(false);
    };

    const handleFieldChange = (field, value) => {
        setValidationError('');
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleAddressChange = (field, value) => {
        setValidationError('');
        setFormData((prev) => ({
            ...prev,
            address: {
                ...prev.address,
                [field]: value,
            },
        }));
    };

    const handleMedicalMetadataChange = (key, value) => {
        setValidationError('');
        setFormData((prev) => ({
            ...prev,
            medicalMetadata: {
                ...prev.medicalMetadata,
                [key]: value,
            },
        }));
    };

    const handleRoleMetadataChange = (key, value) => {
        setValidationError('');
        setFormData((prev) => ({
            ...prev,
            roleMetadataEntries: prev.roleMetadataEntries.map((entry) =>
                entry.key === key ? { ...entry, value } : entry
            ),
        }));
    };

    const validateForm = () => {
        if (!formData.firstName.trim()) {
            setValidationError('First name is required.');
            return false;
        }

        if (!formData.lastName.trim()) {
            setValidationError('Last name is required.');
            return false;
        }

        if (formData.dateOfBirth) {
            const selectedDate = new Date(formData.dateOfBirth);
            if (selectedDate > new Date()) {
                setValidationError('Date of birth cannot be in the future.');
                return false;
            }
        }

        if (
            formData.address.pinCode.trim() &&
            !/^\d{6}$/.test(formData.address.pinCode.trim())
        ) {
            setValidationError('PIN code must be a valid 6-digit number.');
            return false;
        }

        for (const entry of formData.roleMetadataEntries) {
            if (!String(entry.value).trim()) {
                setValidationError(`${entry.label} cannot be empty.`);
                return false;
            }
            if (entry.inputType === 'number' && Number(entry.value) < 0) {
                setValidationError(`${entry.label} cannot be negative.`);
                return false;
            }
        }

        return true;
    };

    const handleSaveChanges = async (event) => {
        event.preventDefault();
        if (!isEditing || isUpdating) return;

        setFeedback(null);
        if (!validateForm()) return;

        const finalMetadata = {};

        // save role-specific metadata (e.g., Expertise, Qualifications, Years Of Experience, Shifts)
        formData.roleMetadataEntries.forEach((entry) => {
            const trimmed = String(entry.value ?? '').trim();
            if (trimmed !== '') {
                if (entry.originalType === 'number' && !Number.isNaN(Number(trimmed))) {
                    finalMetadata[entry.key] = Number(trimmed);
                } else {
                    finalMetadata[entry.key] = trimmed;
                }
            }
        });

        // Append standard medical/emergency fields only when user provides a value
        MEDICAL_METADATA_FIELDS.forEach(({ key }) => {
            const trimmedVal = (formData.medicalMetadata[key] ?? '').trim();
            if (trimmedVal !== '') {
                finalMetadata[key] = trimmedVal;
            }
        });

        const payload = {
            userId,
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            phone: formData.phone.trim() || null,
            dateOfBirth: formData.dateOfBirth || null,
            bloodGroup: formData.bloodGroup || null,
            address: {
                addressLine: formData.address.addressLine.trim() || null,
                city: formData.address.city.trim() || null,
                state: formData.address.state.trim() || null,
                country: formData.address.country.trim() || null,
                pinCode: formData.address.pinCode.trim() || null,
            },
            metadata: finalMetadata,
        };

        try {
            const response = await updateProfile(payload).unwrap();
            const successMessage =
                typeof response === 'string'
                    ? response
                    : response?.message || 'User Profile Updated Successfully';

            await refetch();
            setIsEditing(false);
            setFeedback({
                type: 'success',
                message: successMessage,
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                message: getErrorMessage(err, 'Unable to update your profile.'),
            });
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'Not provided';
        const parsed = new Date(dateStr);
        if (Number.isNaN(parsed.getTime())) return 'Not provided';

        return parsed.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatAddressDisplay = (addr) => {
        if (!addr || typeof addr !== 'object') return 'Not provided';

        const line1 = addr.addressLine;
        const cityStatePin = [
            addr.city,
            addr.state,
            addr.pinCode ? `- ${addr.pinCode}` : '',
        ]
            .filter(Boolean)
            .join(' ');
        const country = addr.country;

        const formatted = [line1, cityStatePin, country]
            .filter(Boolean)
            .join(', ');

        return formatted || 'Not provided';
    };

    const initials = `${(
        profile?.firstName?.[0] ||
        user?.firstName?.[0] ||
        ''
    ).toUpperCase()}${(
        profile?.lastName?.[0] ||
        user?.lastName?.[0] ||
        ''
    ).toUpperCase()}`;

    const hasRoleMetadata = isEditing
        ? formData.roleMetadataEntries.length > 0
        : roleMetadataViewList.length > 0;

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-[#174D49]">
                <FiLoader className="animate-spin text-3xl text-[#1A6A56]" />
                <p className="text-sm font-medium">Loading your profile...</p>
            </div>
        );
    }

    if (isError || !profile) {
        return (
            <div className="mx-auto max-w-4xl p-4 sm:p-6">
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700 shadow-xs">
                    <div className="flex items-start gap-3">
                        <FiAlertCircle className="mt-0.5 shrink-0 text-xl" />
                        <div className="flex-1">
                            <h3 className="font-semibold">
                                Unable to load profile
                            </h3>
                            <p className="mt-1 text-sm">
                                {getErrorMessage(
                                    error,
                                    'Profile details could not be retrieved.'
                                )}
                            </p>
                            <button
                                type="button"
                                onClick={refetch}
                                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                            >
                                <FiRefreshCw />
                                Try Again
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
            {/* Feedback Banner */}
            {feedback && (
                <div
                    role="status"
                    className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-sm shadow-xs ${
                        feedback.type === 'success'
                            ? 'border-green-200 bg-green-50 text-green-800'
                            : 'border-red-200 bg-red-50 text-red-700'
                    }`}
                >
                    <div className="flex items-start gap-2.5">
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
                        className="shrink-0 rounded-lg p-0.5 hover:bg-black/5"
                    >
                        <FiX />
                    </button>
                </div>
            )}

            {/* Validation Banner */}
            {validationError && (
                <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 shadow-xs"
                >
                    <FiAlertCircle className="mt-0.5 shrink-0" />
                    <span>{validationError}</span>
                </div>
            )}

            {/* Profile Header Card */}
            <section
                className="overflow-hidden rounded-2xl border border-[#DCE9E6] bg-white shadow-sm transition-shadow duration-300 hover:shadow-md"
            >
                <div className="relative mb-3 h-28 bg-gradient-to-r from-[#174D49] via-[#1A6A56] to-[#238169] sm:h-24">
                    <div
                        className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_60%)]"
                    />
                    <div
                        className="absolute inset-0 opacity-10 [background-image:radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"
                    />
                </div>

                <div className="pb-6 pl-6 pr-5 sm:pl-8">
                    <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
                        {/* Avatar Box */}
                        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-[#E8F3EF] to-[#D2E7E0] text-3xl font-bold tracking-tight text-[#174D49] shadow-md ring-1 ring-black/5 sm:text-4xl">
                            {initials || <FiUser className="h-10 w-10 text-[#1A6A56]" />}

                            {isEditing && (
                                <span
                                    title="Editing Profile"
                                    className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 ring-2 ring-white"
                                >
                                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                                </span>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2.5 pb-1">
                            {!isEditing ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={refetch}
                                        disabled={isFetching}
                                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DCE9E6] bg-white px-3.5 py-2 text-sm font-medium text-[#174D49] shadow-2xs transition-all hover:border-[#BFD7D1] hover:bg-[#F5F8F7] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                                    >
                                        <FiRefreshCw
                                            className={`h-4 w-4 text-[#1A6A56] ${isFetching ? 'animate-spin' : ''}`}
                                        />
                                        <span>Refresh</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleEnterEditMode}
                                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#174D49] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1A6A56] hover:shadow active:scale-[0.98]"
                                    >
                                        <FiEdit2 className="h-4 w-4" />
                                        <span>Edit Profile</span>
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleCancelEdit}
                                        disabled={isUpdating}
                                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DCE9E6] bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-2xs transition-all hover:bg-slate-50 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                                    >
                                        <FiX className="h-4 w-4" />
                                        <span>Cancel</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSaveChanges}
                                        disabled={isUpdating}
                                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#174D49] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1A6A56] hover:shadow active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                                    >
                                        {isUpdating ? (
                                            <>
                                                <FiLoader className="h-4 w-4 animate-spin" />
                                                <span>Saving...</span>
                                            </>
                                        ) : (
                                            <>
                                                <FiCheck className="h-4 w-4" />
                                                <span>Save Changes</span>
                                            </>
                                        )}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Name & Metadata Badges */}
                    <div className="mt-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                {profile.firstName} {profile.lastName}
                            </h1>
                            {isEditing && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                    Editing Mode
                                </span>
                            )}
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200/80">
                                <FiMail className="h-3.5 w-3.5 text-[#1A6A56]" />
                                {profile.email || 'No email provided'}
                            </span>

                            {profile.bloodGroup && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-red-200/80 bg-red-50/90 px-2.5 py-1 text-xs font-semibold text-red-700">
                                    <FiDroplet className="h-3 w-3 fill-red-500/20 text-red-600" />
                                    {profile.bloodGroup}
                                </span>
                            )}

                            {displayAge != null && (
                                <span className="inline-flex items-center rounded-full border border-[#DCE9E6] bg-[#E8F3EF]/80 px-2.5 py-1 text-xs font-semibold text-[#174D49]">
                                    {displayAge} {displayAge === 1 ? 'year old' : 'years old'}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Professional / Role-Specific Details (Shown & Editable ONLY when present on profile) */}
            {hasRoleMetadata && (
                <section className="rounded-2xl border border-[#DCE9E6] bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EEEB] pb-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                                <FiBriefcase size={19} />
                            </div>
                            <div>
                                <h2 className="font-semibold text-[#174D49]">
                                    Professional & Role Details
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Qualifications, experience, specialization, and shift schedule.
                                </p>
                            </div>
                        </div>

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE9E6] bg-[#E8F3EF]/60 px-3 py-1 text-xs font-semibold text-[#174D49]">
                            Staff / Clinical Profile
                        </span>
                    </div>

                    {isEditing ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {formData.roleMetadataEntries.map((entry) => (
                                <div key={entry.key}>
                                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        {entry.label} <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type={entry.inputType}
                                        min={entry.inputType === 'number' ? 0 : undefined}
                                        value={entry.value}
                                        onChange={(e) =>
                                            handleRoleMetadataChange(entry.key, e.target.value)
                                        }
                                        placeholder={entry.placeholder}
                                        className="w-full rounded-xl border border-[#DCE9E6] px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {roleMetadataViewList.map((entry) => (
                                <div
                                    key={entry.key}
                                    className="rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] p-4 transition hover:border-[#B8D8CF]"
                                >
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        {entry.label}
                                    </p>
                                    <p className="mt-1.5 text-sm font-semibold text-[#174D49]">
                                        {entry.key === 'Years Of Experience'
                                            ? `${entry.value} ${Number(entry.value) === 1 ? 'year' : 'years'}`
                                            : entry.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* Main Details Grid */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Personal & Medical Details */}
                <section className="rounded-2xl border border-[#DCE9E6] bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex items-center gap-3 border-b border-[#E5EEEB] pb-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                            <FiUser size={19} />
                        </div>
                        <div>
                            <h2 className="font-semibold text-[#174D49]">
                                Personal Information
                            </h2>
                            <p className="text-xs text-gray-500">
                                Identity, contact number, and blood group.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {/* First Name */}
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                First Name{' '}
                                {isEditing && <span className="text-red-500">*</span>}
                            </label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={formData.firstName}
                                    onChange={(e) =>
                                        handleFieldChange('firstName', e.target.value)
                                    }
                                    placeholder="Enter first name"
                                    className="w-full rounded-xl border border-[#DCE9E6] px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                />
                            ) : (
                                <p className="rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] px-3.5 py-2.5 text-sm font-medium text-[#174D49]">
                                    {profile.firstName || 'Not provided'}
                                </p>
                            )}
                        </div>

                        {/* Last Name */}
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Last Name{' '}
                                {isEditing && <span className="text-red-500">*</span>}
                            </label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={formData.lastName}
                                    onChange={(e) =>
                                        handleFieldChange('lastName', e.target.value)
                                    }
                                    placeholder="Enter last name"
                                    className="w-full rounded-xl border border-[#DCE9E6] px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                />
                            ) : (
                                <p className="rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] px-3.5 py-2.5 text-sm font-medium text-[#174D49]">
                                    {profile.lastName || 'Not provided'}
                                </p>
                            )}
                        </div>

                        {/* Email (Read-only) */}
                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Email Address
                            </label>
                            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] px-3.5 py-2.5 text-sm text-gray-600">
                                <span className="flex items-center gap-2.5 truncate">
                                    <FiMail className="shrink-0 text-gray-400" />
                                    <span className="truncate">
                                        {profile.email || '—'}
                                    </span>
                                </span>
                                <span className="shrink-0 rounded-md bg-gray-200/70 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                                    Verified
                                </span>
                            </div>
                        </div>

                        {/* Phone */}
                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Phone Number
                            </label>
                            {isEditing ? (
                                <div className="relative">
                                    <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) =>
                                            handleFieldChange('phone', e.target.value)
                                        }
                                        placeholder="+91 98765 43210"
                                        className="w-full rounded-xl border border-[#DCE9E6] py-2.5 pl-10 pr-3.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                    />
                                </div>
                            ) : (
                                <div className="flex items-center gap-2.5 rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] px-3.5 py-2.5 text-sm font-medium text-[#174D49]">
                                    <FiPhone className="shrink-0 text-[#1A6A56]" />
                                    <span>{profile.phone || 'Not provided'}</span>
                                </div>
                            )}
                        </div>

                        {/* Date of Birth */}
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Date of Birth
                            </label>
                            {isEditing ? (
                                <div className="relative">
                                    <FiCalendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="date"
                                        value={formData.dateOfBirth}
                                        max={new Date().toISOString().slice(0, 10)}
                                        onChange={(e) =>
                                            handleFieldChange(
                                                'dateOfBirth',
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-xl border border-[#DCE9E6] py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                    />
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] px-3.5 py-2.5 text-sm font-medium text-[#174D49]">
                                    <FiCalendar className="shrink-0 text-[#1A6A56]" />
                                    <span>{formatDate(profile.dateOfBirth)}</span>
                                </div>
                            )}
                        </div>

                        {/* Blood Group */}
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Blood Group
                            </label>
                            {isEditing ? (
                                <div className="relative">
                                    <FiDroplet className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-400" />
                                    <select
                                        value={formData.bloodGroup}
                                        onChange={(e) =>
                                            handleFieldChange(
                                                'bloodGroup',
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-xl border border-[#DCE9E6] bg-white py-2.5 pl-10 pr-3.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                    >
                                        <option value="">Select group</option>
                                        {BLOOD_GROUPS.map((bg) => (
                                            <option key={bg} value={bg}>
                                                {bg}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] px-3.5 py-2.5 text-sm font-medium text-[#174D49]">
                                    <FiDroplet className="shrink-0 text-red-500" />
                                    <span>{profile.bloodGroup || 'Not provided'}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Address Section */}
                <section className="rounded-2xl border border-[#DCE9E6] bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex items-center gap-3 border-b border-[#E5EEEB] pb-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                            <FiMapPin size={19} />
                        </div>
                        <div>
                            <h2 className="font-semibold text-[#174D49]">
                                Residential Address
                            </h2>
                            <p className="text-xs text-gray-500">
                                Current address for clinical and billing records.
                            </p>
                        </div>
                    </div>

                    {isEditing ? (
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    Address Line
                                </label>
                                <input
                                    type="text"
                                    value={formData.address.addressLine}
                                    onChange={(e) =>
                                        handleAddressChange(
                                            'addressLine',
                                            e.target.value
                                        )
                                    }
                                    placeholder="Flat / House No., Building, Street, Area"
                                    className="w-full rounded-xl border border-[#DCE9E6] px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    City
                                </label>
                                <input
                                    type="text"
                                    value={formData.address.city}
                                    onChange={(e) =>
                                        handleAddressChange('city', e.target.value)
                                    }
                                    placeholder="e.g. Gandhinagar"
                                    className="w-full rounded-xl border border-[#DCE9E6] px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    State
                                </label>
                                <input
                                    type="text"
                                    value={formData.address.state}
                                    onChange={(e) =>
                                        handleAddressChange('state', e.target.value)
                                    }
                                    placeholder="e.g. Gujarat"
                                    className="w-full rounded-xl border border-[#DCE9E6] px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    PIN Code
                                </label>
                                <input
                                    type="text"
                                    maxLength={6}
                                    value={formData.address.pinCode}
                                    onChange={(e) =>
                                        handleAddressChange('pinCode', e.target.value)
                                    }
                                    placeholder="e.g. 382010"
                                    className="w-full rounded-xl border border-[#DCE9E6] px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    Country
                                </label>
                                <input
                                    type="text"
                                    value={formData.address.country}
                                    onChange={(e) =>
                                        handleAddressChange('country', e.target.value)
                                    }
                                    placeholder="e.g. India"
                                    className="w-full rounded-xl border border-[#DCE9E6] px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="flex items-start gap-3 rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] p-4 text-sm font-medium text-[#174D49]">
                                <FiMapPin className="mt-0.5 shrink-0 text-[#1A6A56]" />
                                <span className="leading-relaxed">
                                    {formatAddressDisplay(profile.address)}
                                </span>
                            </div>

                            {profile.address && (
                                <div className="grid grid-cols-2 gap-3 pt-1">
                                    <div className="rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] px-3.5 py-2.5">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                            City & State
                                        </p>
                                        <p className="mt-0.5 text-sm font-medium text-[#174D49]">
                                            {[
                                                profile.address.city,
                                                profile.address.state,
                                            ]
                                                .filter(Boolean)
                                                .join(', ') || '—'}
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] px-3.5 py-2.5">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                            PIN Code & Country
                                        </p>
                                        <p className="mt-0.5 text-sm font-medium text-[#174D49]">
                                            {[
                                                profile.address.pinCode,
                                                profile.address.country,
                                            ]
                                                .filter(Boolean)
                                                .join(', ') || '—'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            </div>

            {/* Additional Medical & Emergency Details */}
            <section className="rounded-2xl border border-[#DCE9E6] bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EEEB] pb-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3EF] text-[#174D49]">
                            <FiHeart size={19} />
                        </div>
                        <div>
                            <h2 className="font-semibold text-[#174D49]">
                                Additional Medical & Emergency Details
                            </h2>
                            <p className="text-xs text-gray-500">
                                Optional clinical notes and emergency contact info. Only filled fields are saved.
                            </p>
                        </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE9E6] bg-[#F5F8F7] px-3 py-1 text-xs font-medium text-[#174D49]">
                        <FiShield size={13} className="text-[#1A6A56]" />
                        {isEditing
                            ? 'Leave blank to omit'
                            : `${populatedMedicalFields.length} of ${MEDICAL_METADATA_FIELDS.length} provided`}
                    </span>
                </div>

                {isEditing ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {MEDICAL_METADATA_FIELDS.map((field) => (
                            <div key={field.key}>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    {field.label}
                                </label>
                                <input
                                    type={field.type}
                                    value={formData.medicalMetadata[field.key] ?? ''}
                                    onChange={(e) =>
                                        handleMedicalMetadataChange(
                                            field.key,
                                            e.target.value
                                        )
                                    }
                                    placeholder={field.placeholder}
                                    className="w-full rounded-xl border border-[#DCE9E6] px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#1A6A56] focus:ring-2 focus:ring-[#1A6A56]/10"
                                />
                            </div>
                        ))}
                    </div>
                ) : populatedMedicalFields.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#DCE9E6] bg-[#F8FBFA] py-8 text-center">
                        <p className="text-sm font-medium text-gray-600">
                            No additional medical or emergency details provided yet.
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                            Click <span className="font-semibold text-[#174D49]">Edit Profile</span> to add allergies, conditions, or emergency contacts.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {populatedMedicalFields.map((field) => (
                            <div
                                key={field.key}
                                className="rounded-xl border border-[#E5EEEB] bg-[#F8FBFA] p-4 transition hover:border-[#B8D8CF]"
                            >
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    {field.label}
                                </p>
                                <p className="mt-1.5 text-sm font-semibold text-[#174D49]">
                                    {field.value}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default UserProfile;