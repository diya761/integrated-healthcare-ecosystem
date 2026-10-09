import React from 'react'
import AuthCard from '../ui/AuthCard'

import InputBox from '../ui/InputBox';
import { useForm } from 'react-hook-form';
import Button from '../ui/Button';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { registerHospitalSchema } from '../../schemas/authSchema';
import PublicHeader from './PublicHeader';

function HospitalRegisterCard({ OnNext, hospitalData }) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(registerHospitalSchema),
        defaultValues: hospitalData || {
            hospitalName: "",
            registrationNo: "",
            hospitalPhone: "",
            hospitalEmail: "",
            address: {
                addressLine: "",
                city: "",
                state: "",
                country: "",
                pinCode: ""
            }
        }
    });

    const navigate = useNavigate();

    const onSubmit = (data) => {
        OnNext(data);
    }

    return (
        <>
            <div className="min-h-screen bg-white mx-5 pb-2">

                <PublicHeader type="register-hospital" />

                <div className='grid place-content-center gap-y-1 text-left'>
                    <AuthCard description={"Partner with MediConnect to scale your healthcare delivery and provide a modern, patient-first experience. Seamlessly manage your appointment schedules, coordinate staff, and track clinical data all in one secure platform."}>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="mb-5">
                                <h2 className="text-3xl font-bold text-[#174d49]">
                                    Register your Hospital
                                </h2>

                                <p className="mt-2 text-sm leading-6 text-[#7a9692]">
                                    Enter your hospital details to join us.
                                </p>
                            </div>
                            <p className='text-lg my-2 text-bg-primary font-semibold'>Hospital Details:</p>

                            <div className="grid md:grid-cols-2 gap-x-3 mt-0 border-t-1 border-gray-300 pt-4">

                                <InputBox
                                    label='Name'
                                    placeholder='Enter hospital name'
                                    error={errors.hospitalName?.message}
                                    {...register("hospitalName")}
                                />

                                <InputBox
                                    label='Registration Number'
                                    placeholder="Enter hospital's registration number"
                                    error={errors.registrationNo?.message}
                                    {...register("registrationNo")}
                                />
                                <InputBox
                                    label='Contact'
                                    placeholder="Enter hospital's phone number"
                                    error={errors.hospitalPhone?.message}
                                    {...register("hospitalPhone")}
                                />
                                <InputBox
                                    label='Email'
                                    placeholder="Enter hospital's email"
                                    type='email'
                                    error={errors.hospitalEmail?.message}
                                    {...register("hospitalEmail")}
                                />
                            </div>
                            <p className='text-lg my-2 text-bg-primary font-semibold'>Address Details:</p>

                            <div className='w-full border-t-1 border-gray-300 pt-4'>
                                <InputBox
                                    label='Address Line'
                                    placeholder="Enter hospital's address line"
                                    error={errors.address?.addressLine?.message}
                                    {...register("address.addressLine")}
                                />
                                <div className="grid md:grid-cols-2 gap-x-3 mt-0">

                                    <InputBox
                                        label='City'
                                        placeholder="Enter city name"
                                        error={errors.address?.city?.message}
                                        {...register("address.city")}
                                    />
                                    <InputBox
                                        label='State'
                                        placeholder="Enter state name"
                                        error={errors.address?.state?.message}
                                        {...register("address.state")}
                                    />
                                    <InputBox
                                        label='Country'
                                        placeholder="Enter country name"
                                        error={errors.address?.country?.message}
                                        {...register("address.country")}
                                    />
                                    <InputBox
                                        label='Pin Code'
                                        placeholder="Enter pin code"
                                        error={errors.address?.pinCode?.message}
                                        {...register("address.pinCode")}
                                    />
                                </div>
                                <Button
                                    type='submit'
                                    loading={isSubmitting}
                                    className="rounded-xl my-5"

                                >
                                    Next
                                </Button>
                            </div>

                        </form>

                    </AuthCard>
                </div>
            </div >
        </>
    )
}

export default HospitalRegisterCard