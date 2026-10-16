import React, { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { updateHospitalSchema } from '../../schemas/authSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSelector } from 'react-redux';
import { useUpdateHospitalByAdminMutation, useUpdateHospitalMutation } from '../../services/hospitalApi';
import { IoClose } from 'react-icons/io5'; // Fix 1: Added missing import
import InputBox from "../../components/ui/InputBox";
import Button from '../ui/Button';

function HospitalDetails({ details, inViewMode, setInViewMode, onClose }) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(updateHospitalSchema),
        defaultValues: details || {
            hospitalName: "",
            registrationNo: "",
            hospitalPhone: "",
            hospitalEmail: "",
            adminEmail: "",
            address: {
                addressLine: "",
                city: "",
                state: "",
                country: "",
                pinCode: ""
            }
        }
    });

    const { user } = useSelector(state => state.auth);
    const isSuperAdmin = user?.hospitalRoles ? Object.values(user.hospitalRoles).flat().includes("SUPER_ADMIN") : false;

    console.log(isSuperAdmin)
    const [updateByAdmin, { isLoading: adminLoading, isError, error }] = useUpdateHospitalByAdminMutation();
    const [updateHospital, { isLoading }] = useUpdateHospitalMutation();

    const onSubmit = async (data) => {
        try {
            if (isSuperAdmin) {
                const payload = {
                    ...data,
                    id: details.id,
                }
                const response = await updateByAdmin(payload).unwrap();

                onClose(true);

            } else {
                const payload = {
                    ...data,
                    id: details.id,
                }

                const response = await updateHospital(payload).unwrap();
                onClose(true);
            }
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>

                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Hospital Details</h2>
                    </div>
                    <button onClick={onClose} className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors" aria-label="Close">
                        <IoClose size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6">
                    <div className="grid md:grid-cols-2 gap-x-3 mt-0">
                        <InputBox label='Hospital Name' placeholder='Enter hospital name' readOnly={!isSuperAdmin || inViewMode} error={errors.hospitalName?.message} {...register("hospitalName")} />
                        <InputBox label='Registration Number' placeholder="Enter hospital's registration number" readOnly error={errors.registrationNo?.message} {...register("registrationNo")} />
                        <InputBox label='Hospital Contact' placeholder="Enter hospital's phone number" readOnly={isSuperAdmin || inViewMode} error={errors.hospitalPhone?.message} {...register("hospitalPhone")} />
                        <InputBox label='Hospital Email' placeholder="Enter hospital's email" type='email' readOnly={!isSuperAdmin || inViewMode} error={errors.hospitalEmail?.message} {...register("hospitalEmail")} />
                    </div>
                    <InputBox label='Admin Email' placeholder="Enter admin's email" type='email' readOnly error={errors.adminEmail?.message} {...register("adminEmail")} />

                    <p className='text-lg my-2 text-bg-primary font-semibold'>Address details:</p>
                    <div className='w-full border-t border-gray-300 pt-4'>
                        <InputBox label='Address Line' placeholder="Enter hospital's address line" readOnly={inViewMode || isSuperAdmin} error={errors.address?.addressLine?.message} {...register("address.addressLine")} />

                        <div className="grid md:grid-cols-2 gap-x-3 mt-0">
                            <InputBox label='City' placeholder="Enter city name" readOnly={inViewMode || isSuperAdmin} error={errors.address?.city?.message} {...register("address.city")} />
                            <InputBox label='State' placeholder="Enter state name" readOnly={inViewMode || isSuperAdmin} error={errors.address?.state?.message} {...register("address.state")} />
                            <InputBox label='Country' placeholder="Enter country name" readOnly={inViewMode || isSuperAdmin} error={errors.address?.country?.message} {...register("address.country")} />
                            <InputBox label='Pin Code' placeholder="Enter pinCode name" readOnly={inViewMode || isSuperAdmin} error={errors.address?.pinCode?.message} {...register("address.pinCode")} />
                        </div>

                        {!inViewMode && (
                            <Button type='submit' loading={isLoading || adminLoading} className="rounded-xl my-5">
                                Submit Details
                            </Button>
                        )}
                    </div>
                </form>
                <div className='px-6 mb-6'>
                    {inViewMode && (
                        <Button type='button' className="rounded-xl" onClick={() => setInViewMode(false)}>
                            Update Details
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default HospitalDetails;
