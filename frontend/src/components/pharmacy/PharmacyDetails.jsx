import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { IoClose } from 'react-icons/io5';
import { useSelector } from 'react-redux';
import { createPharmacySchema } from '../../schemas/requestSchema';
import Button from '../ui/Button';
import InputBox from '../ui/InputBox';
import { useAddPharmacyMutation, useEditPharmacyMutation } from '../../services/pharmacyApi';
import { ImCross } from 'react-icons/im';

function PharmacyDetails({ showAddForm, pharmacy, editMode, onClose }) {
    const { user } = useSelector((state) => state.auth);
    const [inViewMode, setInViewMode] = useState((!showAddForm && !editMode) || false);

    const ifHospitalAdmin = user?.hospitalRoles
        ? Object.values(user.hospitalRoles).flat().includes('ROLE_HOSPITAL_ADMIN')
        : false;

    const hospitalId =
        ifHospitalAdmin &&
        Object.keys(user.hospitalRoles).find((key) =>
            user.hospitalRoles[key].includes('ROLE_HOSPITAL_ADMIN')
        );

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(createPharmacySchema),
        defaultValues: pharmacy || {
            name: '',
            hospitalId: hospitalId || '',
            licenceNumber: '',
            phoneNumber: '',
            email: '',
            address: {
                addressLine: '',
                city: '',
                state: '',
                country: '',
                pinCode: '',
            },
            operatingHours: '',
            additionalDetails: {
                is24by7: false,
                services: '',
                licenceExpiryDate: '',
                accreditations: '',
            },
        },
    });

    console.log(pharmacy);

    const [addPharmacy, { isLoading: addingPharmacy, isError: isAddError, error: addPharmacyError }] = useAddPharmacyMutation();
    const [editPharmacy, { isLoading: editingPharmacy, isError: isEditError, error: editPharmacyError }] = useEditPharmacyMutation();
    const [closeAlert, setCloseAlert] = useState(false);

    const error = addPharmacyError || editPharmacyError;
    const isError = isAddError || isEditError;

    const contentRef = useRef(null);
    const isFirstRender = useRef(true);

    useEffect(() => {
        // skip the scroll on the initial load
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        // timeout to ensure React has fully rendered the new tab component
        const timer = setTimeout(() => {
            if (contentRef.current) {
                contentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 100);

        return () => clearTimeout(timer);

    }, [error]);

    const onSubmit = async (data) => {

        const payload = {
            hospitalId: hospitalId,
            ...data
        };

        try {
            if (showAddForm) {
                console.log('Add Form Payload:', payload);

                const response = await addPharmacy(payload).unwrap();
                console.log("Add Pharmacy Response:", response)
                onClose();
            } else {
                const editPayload = {
                    id: pharmacy.pharmacyId,
                    ...payload
                }
                console.log('Edit Form Payload:', editPayload);

                const response = await editPharmacy(editPayload).unwrap();
                console.log("Add Pharmacy Response:", response)
                onClose();
            }
        } catch (error) {
            console.log("Add Pharmacy Error:", error)
        }
    };

    const onInvalid = (error) => {
        console.error('Validation Errors:', error);
    };

    return (
        <>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm"
                onClick={onClose}
            >
                <div
                    className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl bg-white px-8 pb-8 shadow-2xl overflow-y-auto scroll-auto animate-in fade-in zoom-in-95 duration-200"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white py-4 mt-2">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">
                                {showAddForm ? 'Create New Pharmacy' : `${pharmacy?.name || 'Pharmacy'} Details`}
                            </h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="cursor-pointer rounded-xl p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors"
                            aria-label="Close"
                        >
                            <IoClose size={24} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-0 pt-6">

                        <div>
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-4">
                                General Information
                            </h3>
                            <div className="grid md:grid-cols-2 gap-x-3">
                                <InputBox
                                    label="Pharmacy Name"
                                    placeholder="Enter pharmacy name"
                                    readOnly={inViewMode}
                                    error={errors.name?.message}
                                    {...register('name')}
                                />
                                <InputBox
                                    label="Email Address"
                                    placeholder="name@pharmacy.com"
                                    type="email"
                                    readOnly={inViewMode}
                                    error={errors.email?.message}
                                    {...register('email')}
                                />
                                <InputBox
                                    label="Phone Number"
                                    placeholder="Enter contact number"
                                    readOnly={inViewMode}
                                    error={errors.phoneNumber?.message}
                                    {...register('phoneNumber')}
                                />
                                <InputBox
                                    label="Operating Hours"
                                    placeholder="e.g., 9:00 AM - 9:00 PM"
                                    readOnly={inViewMode}
                                    error={errors.operatingHours?.message}
                                    {...register('operatingHours')}
                                />
                            </div>
                        </div>

                        <div className="border-t border-slate-100 pt-6">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-4">
                                Operations & Licensing
                            </h3>
                            <div className="grid md:grid-cols-2 gap-x-3">
                                <InputBox
                                    label="Licence Number"
                                    placeholder="Enter licence number"
                                    readOnly={!showAddForm}
                                    error={errors.licenceNumber?.message}
                                    {...register('licenceNumber')}
                                />
                                <InputBox
                                    label="Licence Expiry Date"
                                    type="date"
                                    readOnly={inViewMode}
                                    error={errors.additionalDetails?.licenceExpiryDate?.message}
                                    {...register('additionalDetails.licenceExpiryDate')}
                                />
                                <div className="md:col-span-2">

                                    <InputBox
                                        label="Accreditations"
                                        placeholder="Enter accreditations"
                                        type="text"
                                        readOnly={inViewMode}
                                        error={errors.additionalDetails?.accreditations?.message}
                                        {...register('additionalDetails.accreditations')}
                                    />
                                    <InputBox
                                        label="Services Offered"
                                        placeholder="e.g., Home Delivery, Vaccinations"
                                        readOnly={inViewMode}
                                        error={errors.additionalDetails?.services?.message}
                                        {...register('additionalDetails.services')}
                                    />
                                </div>

                                <div className="md:col-span-2 flex items-center gap-x-2 py-2">
                                    <input
                                        id="is24by7"
                                        type="checkbox"
                                        disabled={inViewMode}
                                        className="h-4 w-4 rounded border-slate-300 accent-bg-primary cursor-pointer disabled:opacity-60"
                                        {...register('additionalDetails.is24by7')}
                                    />
                                    <label htmlFor="is24by7" className="text-md font-semibold text-slate-700 cursor-pointer">
                                        Pharmacy is Open 24/7
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-slate-100 pt-6">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-4">
                                Address Details
                            </h3>
                            <div className="space-y-4">
                                <InputBox
                                    label="Address Line"
                                    placeholder="Enter pharmacy street address"
                                    readOnly={inViewMode}
                                    error={errors.address?.addressLine?.message}
                                    {...register('address.addressLine')}
                                />
                                <div className="grid md:grid-cols-2 gap-x-3">
                                    <InputBox
                                        label="City"
                                        placeholder="Enter city"
                                        readOnly={inViewMode}
                                        error={errors.address?.city?.message}
                                        {...register('address.city')}
                                    />
                                    <InputBox
                                        label="State / Province"
                                        placeholder="Enter state"
                                        readOnly={inViewMode}
                                        error={errors.address?.state?.message}
                                        {...register('address.state')}
                                    />
                                    <InputBox
                                        label="Country"
                                        placeholder="Enter country"
                                        readOnly={inViewMode}
                                        error={errors.address?.country?.message}
                                        {...register('address.country')}
                                    />
                                    <InputBox
                                        label="Postal / Pin Code"
                                        placeholder="Enter pin code"
                                        readOnly={inViewMode}
                                        error={errors.address?.pinCode?.message}
                                        {...register('address.pinCode')}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 flex justify-end gap-3 border-t border-slate-100 pt-6">
                            {inViewMode ? (
                                <Button
                                    type="button"
                                    className="rounded-xl px-6"
                                    onClick={() => setInViewMode(false)}
                                >
                                    Update Details
                                </Button>
                            ) : (
                                <>
                                    {!showAddForm && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="rounded-xl px-6 border border-slate-300 text-slate-700 hover:bg-slate-50"
                                            onClick={() => setInViewMode(true)}
                                        >
                                            Cancel
                                        </Button>
                                    )}
                                    <Button
                                        type="submit"
                                        loading={isSubmitting}
                                        className="rounded-xl px-6"
                                    >
                                        {showAddForm ? 'Submit Details' : 'Save Changes'}
                                    </Button>
                                </>
                            )}
                        </div>
                    </form>
                    <div ref={contentRef} style={{ scrollMarginTop: '60px' }}>

                        {isError && !closeAlert && (
                            <div className="flex justify-between items-center gap-2 p-2.5 px-3 mt-8 max-w-full bg-red-50 border border-red-200 text-red-900 rounded-md shadow-sm text-sm" role="alert">
                                <div className="flex-1">
                                    <span className="font-semibold">Error: </span>
                                    <span>{error?.data?.message || error?.data || "An error occurred while sending your request."}</span>
                                </div>
                                <button type="button" onClick={() => setCloseAlert(true)} className="p-1 rounded-md hover:bg-red-100 transition-colors" aria-label="Close alert">
                                    <ImCross className="w-3 h-3 text-red-800" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

        </>
    )
}

export default PharmacyDetails
